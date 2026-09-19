const connection = require('../../Connection');

/**
 * Normalizes phone numbers to standard 10-digit format for grouping
 */
function normalizePhone(rawPhone) {
    if (!rawPhone) return '';
    const digits = String(rawPhone).replace(/\D/g, '');
    return digits.length >= 10 ? digits.slice(-10) : digits;
}

/**
 * Normalizes user display name
 */
function normalizeName(name) {
    if (!name) return 'Guest Traveler';
    return String(name).trim();
}

/**
 * Core aggregator that joins and normalizes data across:
 * 1. crm_invoices (Invoices & Billing)
 * 2. crm_invoice_payments (Recorded payment audit logs)
 * 3. bookings (Website package reservations)
 * 4. crm_lead_followups (Converted CRM leads)
 */
async function buildAggregatedBookingUsers() {
    // 1. Fetch Invoices
    const invoicesQuery = `
        SELECT 
            i.*,
            DATE_FORMAT(i.invoice_date, '%Y-%m-%d') AS formatted_invoice_date,
            DATE_FORMAT(i.created_at, '%Y-%m-%d %H:%i:%s') AS formatted_created_at,
            CONCAT(u.first_name, ' ', COALESCE(u.last_name, '')) AS created_by_name,
            CONCAT(v.first_name, ' ', COALESCE(v.last_name, '')) AS verified_by_name
        FROM crm_invoices i
        LEFT JOIN user_master u ON u.id = i.created_by
        LEFT JOIN user_master v ON v.id = i.payment_verified_by
        ORDER BY i.id DESC
    `;
    const invoices = await new Promise((res, rej) => {
        connection.query(invoicesQuery, (err, rows) => err ? rej(err) : res(rows || []));
    });

    // 2. Fetch Invoice Payment Logs (crm_invoice_payments)
    const invoicePaymentsQuery = `
        SELECT 
            p.*,
            DATE_FORMAT(p.created_at, '%Y-%m-%d %H:%i:%s') AS formatted_created_at,
            CONCAT(u.first_name, ' ', COALESCE(u.last_name, '')) AS recorded_by_name
        FROM crm_invoice_payments p
        LEFT JOIN user_master u ON u.id = p.recorded_by
        ORDER BY p.id ASC
    `;
    const allInvoicePayments = await new Promise((res, rej) => {
        connection.query(invoicePaymentsQuery, (err, rows) => err ? rej(err) : res(rows || []));
    });

    // 3. Fetch Reservations / Bookings
    const bookingsQuery = `
        SELECT 
            b.*,
            p.title AS package_title,
            p.slug AS package_slug,
            DATE_FORMAT(b.departure_date, '%Y-%m-%d') AS formatted_departure_date,
            DATE_FORMAT(b.created_at, '%Y-%m-%d %H:%i:%s') AS formatted_created_at
        FROM bookings b
        LEFT JOIN packages_master p ON p.id = b.package_id
        ORDER BY b.id DESC
    `;
    const bookings = await new Promise((res, rej) => {
        connection.query(bookingsQuery, (err, rows) => err ? rej(err) : res(rows || []));
    });

    // 4. Fetch Converted Leads
    const leadsQuery = `
        SELECT 
            l.*,
            DATE_FORMAT(l.travel_date, '%Y-%m-%d') AS formatted_travel_date,
            DATE_FORMAT(l.converted_at, '%Y-%m-%d %H:%i:%s') AS formatted_converted_at,
            CONCAT(u.first_name, ' ', COALESCE(u.last_name, '')) AS assigned_agent_name
        FROM crm_lead_followups l
        LEFT JOIN user_master u ON u.id = l.converted_by
        WHERE l.is_converted = 1
        ORDER BY l.id DESC
    `;
    const convertedLeads = await new Promise((res, rej) => {
        connection.query(leadsQuery, (err, rows) => err ? rej(err) : res(rows || []));
    });

    // 5. Group by normalized customer identifier (phone or email)
    const userMap = new Map();

    const getUserRecord = (rawPhone, rawEmail, rawName, address = '') => {
        const normPhone = normalizePhone(rawPhone);
        const normEmail = (rawEmail || '').toLowerCase().trim();
        const key = normPhone || normEmail || `guest-${Date.now()}-${Math.random()}`;

        if (!userMap.has(key)) {
            userMap.set(key, {
                key,
                customer_name: normalizeName(rawName),
                customer_phone: rawPhone || '',
                normalized_phone: normPhone,
                customer_email: rawEmail || '',
                customer_address: address || 'West Bengal',
                total_bookings: 0,
                total_spent: 0,
                total_paid: 0,
                total_due: 0,
                packages: new Set(),
                last_booking_date: null,
                next_travel_date: null,
                booking_history: []
            });
        }

        const rec = userMap.get(key);
        if ((!rec.customer_name || rec.customer_name === 'Guest Traveler') && rawName) {
            rec.customer_name = normalizeName(rawName);
        }
        if (!rec.customer_email && rawEmail) {
            rec.customer_email = rawEmail;
        }
        if ((!rec.customer_address || rec.customer_address === 'West Bengal') && address && address !== 'West Bengal') {
            rec.customer_address = address;
        }
        return rec;
    };

    // Process Invoices
    invoices.forEach(inv => {
        const user = getUserRecord(inv.customer_phone, inv.customer_email, inv.customer_name, inv.customer_address);
        user.total_bookings += 1;

        const billed = (parseFloat(inv.subtotal) || 0) + (parseFloat(inv.gst_amount) || 0) - (parseFloat(inv.discount_amount) || 0);
        const advance = parseFloat(inv.advance_received) || 0;
        const due = parseFloat(inv.total_due_amount) || 0;

        user.total_spent += billed;
        user.total_paid += advance;
        user.total_due += due;

        const pkgName = inv.package_name || (inv.items_json ? (typeof inv.items_json === 'string' ? JSON.parse(inv.items_json)[0]?.description : inv.items_json[0]?.description) : null) || 'Sundarban Tour Package';
        if (pkgName) user.packages.add(pkgName);

        const invDate = inv.formatted_invoice_date || inv.formatted_created_at?.slice(0, 10);
        if (invDate && (!user.last_booking_date || invDate > user.last_booking_date)) {
            user.last_booking_date = invDate;
        }

        let parsedItems = [];
        try {
            parsedItems = typeof inv.items_json === 'string' ? JSON.parse(inv.items_json) : inv.items_json;
        } catch (e) {
            parsedItems = [];
        }

        // Build payments for this specific invoice
        const invPayments = allInvoicePayments.filter(p => Number(p.invoice_id) === Number(inv.id));
        const bookingPayments = [];

        // Check if previously paid amount exists
        if (parseFloat(inv.previously_paid_amount) > 0) {
            bookingPayments.push({
                id: `prev-${inv.id}`,
                payment_type: 'Previous Payment',
                payment_status: 'paid',
                payment_method: 'Previous Payment',
                amount: parseFloat(inv.previously_paid_amount),
                payment_note: inv.previous_payments_note || 'Amount settled prior to this invoice generation',
                proof_file: null,
                recorded_by: null,
                created_at: inv.formatted_invoice_date || inv.formatted_created_at
            });
        }

        // Add payments from crm_invoice_payments log
        if (invPayments.length > 0) {
            invPayments.forEach(p => {
                bookingPayments.push({
                    id: `pay-${p.id}`,
                    payment_type: 'Payment Record',
                    payment_status: p.payment_status || 'paid',
                    payment_method: p.payment_method || 'Razorpay / Manual',
                    amount: parseFloat(p.amount) || 0,
                    payment_note: p.payment_note || '',
                    proof_file: p.proof_file || null,
                    recorded_by: p.recorded_by_name || null,
                    created_at: p.formatted_created_at
                });
            });
        } else if (advance > 0 || inv.payment_status === 'paid' || inv.payment_status === 'partial') {
            // Initial Advance / Direct payment registered with invoice
            bookingPayments.push({
                id: `adv-${inv.id}`,
                payment_type: 'Advance / Initial Payment',
                payment_status: inv.payment_status || 'partial',
                payment_method: inv.payment_method || (inv.razorpay_payment_link_id ? 'Razorpay Link' : 'Online / Advance'),
                amount: advance,
                payment_note: inv.advance_note || inv.payment_note || 'Advance payment recorded during invoice generation',
                proof_file: inv.payment_proof_file || null,
                recorded_by: inv.created_by_name || null,
                verified_by: inv.verified_by_name || null,
                verified_at: inv.payment_verified_at || null,
                razorpay_payment_link_id: inv.razorpay_payment_link_id || null,
                razorpay_payment_url: inv.razorpay_payment_url || null,
                created_at: inv.formatted_created_at || inv.formatted_invoice_date
            });
        }

        user.booking_history.push({
            id: `inv-${inv.id}`,
            source: 'INVOICE',
            source_label: 'Invoice',
            source_badge: 'primary',
            reference_no: inv.invoice_no,
            invoice_id: inv.id,
            package_name: pkgName,
            travel_date: inv.departure_date_text || 'As scheduled',
            pax: inv.number_of_pax || 1,
            rooms: inv.room_required || '1 AC',
            food_preference: inv.food_preference || 'Non Veg',
            pickup_drop: inv.pickup_drop || 'Canning',
            total_amount: billed,
            paid_amount: advance,
            due_amount: due,
            payment_status: inv.payment_status || 'pending',
            payment_method: inv.payment_method || 'Razorpay / Manual',
            payment_note: inv.payment_note || '',
            payment_proof_file: inv.payment_proof_file || null,
            verified_by: inv.verified_by_name || null,
            verified_at: inv.payment_verified_at || null,
            razorpay_payment_link_id: inv.razorpay_payment_link_id || null,
            razorpay_payment_url: inv.razorpay_payment_url || null,
            created_at: inv.formatted_created_at || inv.formatted_invoice_date,
            invoice_data: {
                ...inv,
                items: parsedItems
            },
            payments: bookingPayments
        });
    });

    // Process Website Reservations / Bookings
    bookings.forEach(b => {
        const user = getUserRecord(b.customer_phone, b.customer_email, b.customer_name);
        
        // Avoid duplicate count if invoice was already generated for this booking
        const alreadyHasInvoice = b.invoice_number && user.booking_history.some(h => h.reference_no === b.invoice_number);
        if (!alreadyHasInvoice) {
            user.total_bookings += 1;
            const cost = parseFloat(b.total_cost) || 0;
            const isPaid = Number(b.payment_status) === 1 || String(b.payment_status).toUpperCase() === 'PAID';
            
            user.total_spent += cost;
            if (isPaid) {
                user.total_paid += cost;
            } else {
                user.total_due += cost;
            }

            const pkgName = b.package_title || 'Sundarban Package Reservation';
            if (pkgName) user.packages.add(pkgName);

            const bkDate = b.formatted_created_at?.slice(0, 10);
            if (bkDate && (!user.last_booking_date || bkDate > user.last_booking_date)) {
                user.last_booking_date = bkDate;
            }

            const resPayments = [];
            if (isPaid || cost > 0) {
                resPayments.push({
                    id: `res-pay-${b.id}`,
                    payment_type: isPaid ? 'Online Payment' : 'Pending Payment',
                    payment_status: isPaid ? 'paid' : 'pending',
                    payment_method: b.payment_method || (b.razorpay_payment_id ? 'Razorpay' : 'Online Gateway'),
                    amount: isPaid ? cost : 0,
                    due_amount: isPaid ? 0 : cost,
                    transaction_id: b.razorpay_payment_id || null,
                    order_id: b.razorpay_order_id || null,
                    payment_note: b.admin_notes || b.customer_comment || (isPaid ? 'Payment settled online' : 'Booking recorded, awaiting payment'),
                    proof_file: null,
                    recorded_by: 'Website Gateway',
                    created_at: b.formatted_created_at
                });
            }

            user.booking_history.push({
                id: `res-${b.id}`,
                source: 'RESERVATION',
                source_label: 'Web Reservation',
                source_badge: 'info',
                reference_no: `DS-WEB-${b.id}`,
                package_name: pkgName,
                travel_date: b.formatted_departure_date || 'Upcoming',
                pax: b.total_travelers || 1,
                rooms: 'Standard',
                food_preference: 'Standard Menu',
                pickup_drop: 'Standard Point',
                total_amount: cost,
                paid_amount: isPaid ? cost : 0,
                due_amount: isPaid ? 0 : cost,
                payment_status: isPaid ? 'paid' : 'pending',
                payment_method: b.payment_method || (b.razorpay_payment_id ? 'Razorpay' : 'Offline / Cash'),
                payment_note: b.admin_notes || '',
                payment_proof_file: null,
                created_at: b.formatted_created_at,
                payments: resPayments
            });
        }
    });

    // Process Converted Leads
    convertedLeads.forEach(lead => {
        const user = getUserRecord(lead.phone, lead.email, lead.lead_name);
        
        // Check if this lead already generated an invoice
        const alreadyInvoiced = invoices.some(i => i.contact_id === lead.contact_id || i.customer_phone === lead.phone);
        if (!alreadyInvoiced) {
            user.total_bookings += 1;
            const convertedAmount = parseFloat(lead.converted_amount) || 0;
            user.total_spent += convertedAmount;
            user.total_paid += convertedAmount;

            const pkgName = lead.package_name || 'Sundarban Tour Package';
            if (pkgName) user.packages.add(pkgName);

            const convDate = lead.formatted_converted_at?.slice(0, 10);
            if (convDate && (!user.last_booking_date || convDate > user.last_booking_date)) {
                user.last_booking_date = convDate;
            }

            const leadPayments = [];
            if (convertedAmount > 0) {
                leadPayments.push({
                    id: `lead-pay-${lead.id}`,
                    payment_type: 'Lead Conversion Settlement',
                    payment_status: 'paid',
                    payment_method: 'Direct / Agent',
                    amount: convertedAmount,
                    payment_note: lead.conversion_note || 'Lead successfully converted and paid',
                    proof_file: null,
                    recorded_by: lead.assigned_agent_name || null,
                    created_at: lead.formatted_converted_at
                });
            }

            user.booking_history.push({
                id: `lead-${lead.id}`,
                source: 'CONVERTED_LEAD',
                source_label: 'Converted Lead',
                source_badge: 'success',
                reference_no: `LEAD-${lead.contact_id || lead.id}`,
                package_name: pkgName,
                travel_date: lead.formatted_travel_date || 'Confirmed',
                pax: lead.number_of_persons || 1,
                rooms: lead.room_details || '1 AC',
                food_preference: 'Non Veg',
                pickup_drop: 'Canning',
                total_amount: convertedAmount,
                paid_amount: convertedAmount,
                due_amount: 0,
                payment_status: 'paid',
                payment_method: 'Direct / Agent',
                payment_note: lead.conversion_note || '',
                payment_proof_file: null,
                created_at: lead.formatted_converted_at,
                payments: leadPayments
            });
        }
    });

    // Convert map to array and sort history inside each user
    const userList = Array.from(userMap.values()).map(u => {
        // Sort booking history by created_at desc
        u.booking_history.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
        return {
            ...u,
            packages: Array.from(u.packages)
        };
    });

    // Overall system stats
    const overallStats = {
        total_users: userList.length,
        total_bookings: userList.reduce((acc, u) => acc + u.total_bookings, 0),
        total_spent: userList.reduce((acc, u) => acc + u.total_spent, 0),
        total_paid: userList.reduce((acc, u) => acc + u.total_paid, 0),
        total_due: userList.reduce((acc, u) => acc + u.total_due, 0),
        fully_paid_users: userList.filter(u => u.total_due <= 0 && u.total_spent > 0).length,
        users_with_due: userList.filter(u => u.total_due > 0).length
    };

    return { userList, overallStats };
}

/**
 * Fetch and aggregate all booking users with filters & pagination
 */
async function getBookingUsersListModel({
    page = 1,
    limit = 20,
    search = '',
    payment_status = 'all' // 'all', 'paid', 'due', 'pending'
} = {}) {
    try {
        const { userList: rawList, overallStats } = await buildAggregatedBookingUsers();
        let userList = [...rawList];

        // Filtering
        if (payment_status && payment_status !== 'all') {
            if (payment_status === 'paid') {
                userList = userList.filter(u => u.total_due <= 0 && u.total_spent > 0);
            } else if (payment_status === 'due') {
                userList = userList.filter(u => u.total_due > 0);
            } else if (payment_status === 'pending') {
                userList = userList.filter(u => u.booking_history.some(h => h.payment_status === 'pending'));
            }
        }

        if (search && search.trim() !== '') {
            const term = search.toLowerCase().trim();
            userList = userList.filter(u => 
                u.customer_name.toLowerCase().includes(term) ||
                u.customer_phone.includes(term) ||
                u.customer_email.toLowerCase().includes(term) ||
                u.customer_address.toLowerCase().includes(term) ||
                u.packages.some(p => p.toLowerCase().includes(term))
            );
        }

        // Sorting: Most recent booking date first
        userList.sort((a, b) => (b.last_booking_date || '').localeCompare(a.last_booking_date || ''));

        // Pagination
        const total = userList.length;
        const totalPages = Math.ceil(total / Number(limit)) || 1;
        const startIndex = (Number(page) - 1) * Number(limit);
        const paginatedUsers = userList.slice(startIndex, startIndex + Number(limit));

        return {
            users: paginatedUsers,
            stats: overallStats,
            total,
            totalPages,
            page: Number(page),
            limit: Number(limit)
        };
    } catch (error) {
        console.error('[getBookingUsersListModel Error]:', error);
        throw error;
    }
}

/**
 * Fetch a single booking user by key, phone, or email with all bookings and payments
 */
async function getBookingUserDetailsModel({ key = '', phone = '', email = '' } = {}) {
    try {
        const { userList } = await buildAggregatedBookingUsers();
        const normSearchPhone = normalizePhone(phone);
        const cleanEmail = (email || '').toLowerCase().trim();

        const user = userList.find(u => {
            if (key && u.key === key) return true;
            if (normSearchPhone && u.normalized_phone === normSearchPhone) return true;
            if (phone && u.customer_phone && u.customer_phone.includes(phone)) return true;
            if (cleanEmail && u.customer_email && u.customer_email.toLowerCase() === cleanEmail) return true;
            return false;
        });

        return user || null;
    } catch (error) {
        console.error('[getBookingUserDetailsModel Error]:', error);
        throw error;
    }
}

module.exports = {
    getBookingUsersListModel,
    getBookingUserDetailsModel
};

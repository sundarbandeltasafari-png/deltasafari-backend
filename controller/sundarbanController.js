const asyncHandler = require('express-async-handler');
const connection = require('../Connection');
const { 
    createPackageRazorpayOrder, 
    verifyPackageRazorpayPayment, 
    createBookings 
} = require('./service/packageControler');
const { 
    getAllPackageItinerariesModel, 
    getAllPackagePoliciesModel, 
    getParticularPackageModel 
} = require('../model/service/packageModel');
const { getAllPackageAssetsModel } = require('../model/admin/package/adminPackageModel');
const { getPackageReferenceHotelsModel } = require('../model/admin/service/adminHotelModel');

/**
 * 1. Get Sundarban DeltaSafari Website Settings (Public)
 */
const getSundarbanSettings = asyncHandler(async (req, res) => {
    try {
        connection.query("SELECT * FROM sundarban_settings ORDER BY id ASC LIMIT 1", (err, rows) => {
            if (err) {
                console.error("Error fetching sundarban_settings:", err.message);
                return res.status(500).json({ status: false, msg: "Failed to fetch settings." });
            }
            const settings = rows && rows.length > 0 ? rows[0] : null;
            return res.status(200).json({ status: true, settings });
        });
    } catch (error) {
        console.error("getSundarbanSettings Error:", error);
        return res.status(500).json({ status: false, msg: error.message || "Internal server error" });
    }
});

/**
 * 2. Update Sundarban DeltaSafari Website Settings (Admin)
 */
const updateSundarbanSettings = asyncHandler(async (req, res) => {
    try {
        const data = req.body;
        // Verify if record exists
        connection.query("SELECT id FROM sundarban_settings ORDER BY id ASC LIMIT 1", (err, rows) => {
            if (err) {
                return res.status(500).json({ status: false, msg: err.message });
            }

            const allowedCols = [
                'site_title', 'tagline', 'phone_1', 'phone_2', 'whatsapp_number', 'email', 'address',
                'hero_badge', 'hero_title', 'hero_subtitle', 'about_title', 'about_description',
                'about_experience_years', 'about_happy_travelers', 'facebook_url', 'instagram_url',
                'youtube_url', 'tripadvisor_url', 'google_business_profile_url', 'meta_title', 'meta_description', 'meta_keywords',
                'about_mission', 'about_vision', 'about_pillars', 'kolkata_office_address',
                'godkhali_office_address', 'support_hours', 'emergency_contact', 'map_embed_url',
                'guide_data', 'seo_price_ranges', 'header_logo', 'footer_logo', 'mobile_logo', 'favicon', 'apple_touch_icon',
                'google_client_id', 'google_client_secret', 'enable_google_login'
            ];

            const payload = {};
            allowedCols.forEach(col => {
                if (data[col] !== undefined) {
                    if (col === 'seo_price_ranges' && data[col] !== null && typeof data[col] === 'object') {
                        payload[col] = JSON.stringify(data[col]);
                    } else {
                        payload[col] = data[col];
                    }
                }
            });

            if (rows && rows.length > 0) {
                const targetId = rows[0].id;
                connection.query("UPDATE sundarban_settings SET ? WHERE id = ?", [payload, targetId], (uErr) => {
                    if (uErr) {
                        return res.status(500).json({ status: false, msg: uErr.message });
                    }
                    return res.status(200).json({ status: true, msg: "Sundarban website settings updated successfully!" });
                });
            } else {
                connection.query("INSERT INTO sundarban_settings SET ?", [payload], (iErr) => {
                    if (iErr) {
                        return res.status(500).json({ status: false, msg: iErr.message });
                    }
                    return res.status(200).json({ status: true, msg: "Sundarban website settings created successfully!" });
                });
            }
        });
    } catch (error) {
        console.error("updateSundarbanSettings Error:", error);
        return res.status(500).json({ status: false, msg: error.message || "Internal server error" });
    }
});

/**
 * 3. Get Sundarban Tour Packages (Public)
 * Returns packages where platform is 'both' or 'sundarban', or destination is Sundarban
 */
const getSundarbanPackages = asyncHandler(async (req, res) => {
    try {
        const sql = `
            SELECT packages_master.*, 
                   package_assets.path, 
                   package_assets.type as asset_type,
                   package_types.name as package_type_name,
                   to_destination_zone.name as to_destination_name,
                   from_destination_zone.name as from_destination_name
            FROM packages_master
            LEFT JOIN package_assets ON packages_master.id = package_assets.package_id AND (package_assets.type = 1 OR package_assets.type IS NULL)
            LEFT JOIN package_types ON packages_master.package_type = package_types.id
            LEFT JOIN zone AS to_destination_zone ON packages_master.to_destination = to_destination_zone.id
            LEFT JOIN zone AS from_destination_zone ON packages_master.from_destination = from_destination_zone.id
            WHERE packages_master.status = 1 
              AND (
                  packages_master.platform IN ('both', 'sundarban')
                  OR (
                      (packages_master.platform IS NULL OR packages_master.platform = '')
                      AND (packages_master.title LIKE '%sundarban%' OR to_destination_zone.name LIKE '%sundarban%')
                  )
              )
            GROUP BY packages_master.id
            ORDER BY CASE WHEN packages_master.sort_order IS NULL OR packages_master.sort_order <= 0 THEN 999999 ELSE packages_master.sort_order END ASC, packages_master.id DESC
        `;

        connection.query(sql, (err, rows) => {
            if (err) {
                console.error("getSundarbanPackages DB Error:", err.message);
                return res.status(500).json({ status: false, msg: "Failed to fetch Sundarban packages." });
            }
            return res.status(200).json({
                status: true,
                msg: "Sundarban tour packages retrieved.",
                packages: rows || []
            });
        });
    } catch (error) {
        console.error("getSundarbanPackages Error:", error);
        return res.status(500).json({ status: false, msg: error.message || "Internal server error" });
    }
});

/**
 * 4. Get Sundarban Particular Package Details (Public)
 */
const getSundarbanParticularPackage = asyncHandler(async (req, res, next) => {
    try {
        const slug = req.query?.slug || req.params?.slug;
        const packageId = req.query?.id || req.params?.id;

        let condition = {};
        if (slug) {
            condition = { "packages_master.slug": slug };
        } else if (packageId) {
            condition = { "packages_master.id": packageId };
        } else {
            return res.status(400).json({ status: false, msg: "Package slug or id is required." });
        }

        const packageData = await getParticularPackageModel(condition);
        const pkg = packageData && packageData.length > 0 ? packageData[0] : null;

        if (!pkg) {
            return res.status(404).json({ status: false, msg: "Sundarban package not found." });
        }

        pkg.itineraries = await getAllPackageItinerariesModel({ package_id: pkg.id });
        pkg.assets = await getAllPackageAssetsModel({ package_id: pkg.id });
        pkg.policies = await getAllPackagePoliciesModel({ package_id: pkg.id });

        // Reference hotels / resorts
        const rawRefHotels = await getPackageReferenceHotelsModel(pkg.id);
        pkg.reference_hotels = (rawRefHotels || []).map(hotel => {
            let amenities = [];
            try {
                amenities = typeof hotel.amenities === 'string' ? JSON.parse(hotel.amenities) : (hotel.amenities || []);
            } catch (e) {
                amenities = hotel.amenities ? String(hotel.amenities).split(',').map(s => s.trim()) : [];
            }
            let images = [];
            try {
                images = typeof hotel.images === 'string' ? JSON.parse(hotel.images) : (hotel.images || []);
            } catch (e) {
                images = [];
            }
            return {
                ...hotel,
                main_image: hotel.main_image ? hotel.main_image.replace(/\\/g, '/') : null,
                images: images,
                amenities: amenities
            };
        });

        return res.status(200).json({ status: true, package: pkg });
    } catch (error) {
        console.error("getSundarbanParticularPackage Error:", error);
        return res.status(500).json({ status: false, msg: error.message || "Internal server error" });
    }
});

/**
 * 5. Create Customized Tour Lead (Public)
 * Submits customized tour request to holiday_enquiries with platform: 'sundarban-deltasafari'
 */
const createSundarbanCustomTourLead = asyncHandler(async (req, res) => {
    try {
        const body = req.body || {};
        const fullName = body.full_name || body.name || body.fullName || body.customer_name;
        const phone = body.phone || body.mobile || body.whatsapp;
        const email = body.email || null;

        if (!fullName || !phone) {
            return res.status(400).json({ status: false, msg: "Please provide your name and phone/WhatsApp number." });
        }

        const bookingRef = ('SUN-' + Date.now().toString().slice(-8) + Math.floor(10 + Math.random() * 90)).slice(0, 20);

        const candidateData = {
            booking_ref: bookingRef,
            full_name: fullName,
            name: fullName,
            phone: phone,
            email: email,
            destination: body.destination || 'Sundarban Custom Safari',
            departure_city: body.departure_city || body.pickup_location || 'Kolkata',
            travel_date: body.travel_date || body.departure_date || null,
            duration_days: Number(body.duration_days) || 2,
            duration_nights: Number(body.duration_nights) || (Number(body.duration_days) > 1 ? Number(body.duration_days) - 1 : 1),
            adults_count: Number(body.adults_count) || Number(body.adults) || 2,
            adults: String(body.adults_count || body.adults || 2),
            children_count: Number(body.children_count) || Number(body.children) || 0,
            children: String(body.children_count || body.children || 0),
            hotel_category: body.hotel_category || body.accommodation_type || 'Eco Resort / Luxury Boat',
            meal_plan: body.meal_plan || 'All Meals Included (Bengali Traditional Cuisine)',
            cab_type: body.cab_type || body.transport_type || 'AC Car / Launch Boat',
            budget: body.budget || body.budget_range || null,
            message: body.message || body.special_notes || body.notes || 'Custom Sundarban Tour inquiry.',
            status: body.status || 'Pending',
            platform: 'sundarban-deltasafari'
        };

        const sql = 'INSERT INTO holiday_enquiries SET ?';
        connection.query(sql, candidateData, (err, result) => {
            if (err) {
                console.error("createSundarbanCustomTourLead DB Error:", err);
                return res.status(500).json({ status: false, msg: "Failed to record inquiry." });
            }

            const refCode = `SUN-LEAD-${result.insertId}`;
            return res.status(200).json({
                status: true,
                msg: "Custom Sundarban safari tour lead created successfully!",
                lead_id: result.insertId,
                ref_code: refCode,
                lead: {
                    id: result.insertId,
                    ...candidateData
                }
            });
        });
    } catch (error) {
        console.error("createSundarbanCustomTourLead Error:", error);
        return res.status(500).json({ status: false, msg: error.message || "Internal server error" });
    }
});

/**
 * 6. Get Sundarban Leads (Admin)
 */
const getSundarbanLeads = asyncHandler(async (req, res) => {
    try {
        const sql = `
            SELECT * FROM holiday_enquiries 
            WHERE platform = 'sundarban-deltasafari' 
               OR destination LIKE '%sundarban%'
            ORDER BY id DESC
        `;
        connection.query(sql, (err, rows) => {
            if (err) {
                return res.status(500).json({ status: false, msg: err.message });
            }
            return res.status(200).json({ status: true, leads: rows || [] });
        });
    } catch (error) {
        return res.status(500).json({ status: false, msg: error.message });
    }
});

/**
 * 7. Get Sundarban Bookings (Admin)
 */
const getSundarbanBookings = asyncHandler(async (req, res) => {
    try {
        const sql = `
            SELECT bookings.*, bookings.id as bookings_id, 
                   packages_master.title, packages_master.slug, packages_master.duration_days, packages_master.duration_nights,
                   package_assets.path, package_assets.type as asset_type
            FROM bookings 
            LEFT JOIN packages_master ON packages_master.id = bookings.package_id 
            LEFT JOIN package_assets ON packages_master.id = package_assets.package_id AND (package_assets.type = 1 OR package_assets.type IS NULL)
            WHERE bookings.platform = 'sundarban-deltasafari'
               OR packages_master.title LIKE '%sundarban%'
            GROUP BY bookings.id 
            ORDER BY bookings.id DESC
        `;
        connection.query(sql, (err, rows) => {
            if (err) {
                return res.status(500).json({ status: false, msg: err.message });
            }
            return res.status(200).json({ status: true, bookings: rows || [] });
        });
    } catch (error) {
        return res.status(500).json({ status: false, msg: error.message });
    }
});

/**
 * 8. Get Sundarban Stats (Admin)
 */
const getSundarbanStats = asyncHandler(async (req, res) => {
    try {
        const counts = await new Promise((resolve) => {
            const stats = {
                totalBookings: 0,
                confirmedBookings: 0,
                totalRevenue: 0,
                totalLeads: 0,
                activePackages: 0
            };

            connection.query(`
                SELECT 
                    COUNT(*) as total_bookings,
                    SUM(CASE WHEN booking_status = 2 OR payment_status = 'PAID' THEN 1 ELSE 0 END) as confirmed_bookings,
                    SUM(CASE WHEN payment_status = 'PAID' THEN total_cost ELSE 0 END) as total_revenue
                FROM bookings 
                WHERE platform = 'sundarban-deltasafari'
            `, (bErr, bRows) => {
                if (!bErr && bRows && bRows.length > 0) {
                    stats.totalBookings = bRows[0].total_bookings || 0;
                    stats.confirmedBookings = bRows[0].confirmed_bookings || 0;
                    stats.totalRevenue = Number(bRows[0].total_revenue) || 0;
                }

                connection.query(`
                    SELECT COUNT(*) as total_leads 
                    FROM holiday_enquiries 
                    WHERE platform = 'sundarban-deltasafari'
                `, (lErr, lRows) => {
                    if (!lErr && lRows && lRows.length > 0) {
                        stats.totalLeads = lRows[0].total_leads || 0;
                    }

                    connection.query(`
                        SELECT COUNT(*) as active_packages 
                        FROM packages_master 
                        WHERE status = 1 AND (platform IN ('both', 'sundarban') OR platform IS NULL)
                    `, (pErr, pRows) => {
                        if (!pErr && pRows && pRows.length > 0) {
                            stats.activePackages = pRows[0].active_packages || 0;
                        }
                        resolve(stats);
                    });
                });
            });
        });

        return res.status(200).json({ status: true, stats: counts });
    } catch (error) {
        return res.status(500).json({ status: false, msg: error.message });
    }
});

/**
 * 9. Wrap Payment & Booking creation with platform: 'sundarban-deltasafari'
 */
const createSundarbanRazorpayOrder = asyncHandler(async (req, res, next) => {
    req.body.platform = 'sundarban-deltasafari';
    return createPackageRazorpayOrder(req, res, next);
});

const verifySundarbanRazorpayPayment = asyncHandler(async (req, res, next) => {
    return verifyPackageRazorpayPayment(req, res, next);
});

const createSundarbanBooking = asyncHandler(async (req, res, next) => {
    req.body.platform = 'sundarban-deltasafari';
    return createBookings(req, res, next);
});

/**
 * Send official invoice email and/or WhatsApp CRM template for a booking
 */
const sendSundarbanBookingNotification = asyncHandler(async (req, res) => {
    const bookingId = req.body?.booking_id || req.query?.booking_id;
    if (!bookingId) {
        return res.status(400).json({ status: false, msg: 'Booking ID is required.' });
    }

    try {
        const { getBookingByIdModel, updateBookingModel } = require('../model/service/packageModel');
        const { sendPaidBookingInvoiceDualEmail, sendQueryBookingDualEmail } = require('../helper/serviceHelper');
        const { sendWhatsAppBookingConfirmation } = require('../helper/whatsappHelper');
        const { getInvoiceConfigModel } = require('../model/admin/invoiceModel');

        const booking = await getBookingByIdModel(bookingId);
        if (!booking) {
            return res.status(404).json({ status: false, msg: 'Booking not found.' });
        }

        if (req.body?.domain) booking.domain = req.body.domain;
        if (req.body?.site_url) booking.site_url = req.body.site_url;
        if (req.body?.platform) booking.platform = req.body.platform;

        // Idempotent backup sync: only enquiry / non-Razorpay bookings should appear in Lead Follow-up as Hot lead
        try {
            const bType = String(booking.booking_type || '').toUpperCase();
            const pMethod = String(booking.payment_method || '').toUpperCase();
            const isRazorpay = bType === 'DIRECT_RAZORPAY' || pMethod === 'RAZORPAY' || Boolean(booking.razorpay_order_id) || Boolean(booking.razorpay_payment_id);
            if (!isRazorpay) {
                const { syncBookingToHotLeadFollowupModel } = require('../model/admin/crmFollowupModel');
                await syncBookingToHotLeadFollowupModel({
                    ...booking,
                    booking_id: booking.bookings_id || booking.id,
                    platform: booking.platform || 'sundarban-deltasafari',
                    stage: 'created'
                });
            }
        } catch (syncErr) {
            console.error('[sendSundarbanBookingNotification Hot Lead Sync Error]:', syncErr);
        }

        const config = await getInvoiceConfigModel();

        // 1. Ensure crm_invoices record exists
        const invCandidate = booking.invoice_number || `INV-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(booking.id).padStart(6, '0')}`;
        
        await new Promise((resolve) => {
            connection.query(`SELECT id FROM crm_invoices WHERE invoice_no = ? LIMIT 1`, [invCandidate], (err, rows) => {
                if (!err && rows && rows.length > 0) {
                    return resolve(rows[0]);
                }

                const packageName = booking.package_title || booking.title || booking.package_name || 'Sundarban Tour Package';
                const totalAmount = Number(booking.total_cost || 0);
                const pax = Number(booking.total_travelers || 1);
                const unitPrice = Number(booking.actual_price || (totalAmount / Math.max(1, pax)));
                const isPaid = (booking.payment_status === 'PAID' || booking.payment_status == 1);

                const itemsJson = JSON.stringify([{
                    sn: 1,
                    description: `${packageName} (${pax} Guests)`,
                    rate: unitPrice,
                    person: pax,
                    amount: totalAmount
                }]);

                const bankText = config?.account_number
                    ? `${config.bank_name || 'STATE BANK OF INDIA'} ; A/C Holder : ${config.account_holder || 'SANDIP HALDER'}\nA/C NO : ${config.account_number} ; IFSC : ${config.ifsc_code}${config.upi_id ? ` ; UPI : ${config.upi_id}` : ''}`
                    : 'STATE BANK OF INDIA ; A/C Holder : SANDIP HALDER\nA/C NO : 34193984830 ; IFSC : SBIN0011367';

                const termsText = config?.terms_conditions || `1/ The itinerary is subject to change, modification, or rescheduling due to any disasters, emergencies, restrictions or any other unforeseen circumstances beyond our control.
2/ Rest of the due amount should be paid to the assigned tour manager on day one.
3/ Cancellations made within 30 days of the travel date are non-refundable.
4/ Any action taken by the Forest Department for rule violations will be your responsibility.
5/ Please carry a valid ID card for jungle permit verification and security checks.`;

                const insertSql = `
                    INSERT INTO crm_invoices (
                        invoice_no, invoice_date, customer_name, customer_address, customer_phone,
                        customer_email, pickup_drop, package_name, number_of_pax, room_required,
                        food_preference, departure_date_text, items_json, subtotal, gst_percent,
                        gst_amount, discount_amount, advance_note, advance_received, total_due_amount,
                        payment_status, payment_method, payment_note, payment_verified_at,
                        bank_details_text, terms_text, created_by, created_at
                    ) VALUES (?, NOW(), ?, 'West Bengal', ?, ?, ?, ?, ?, '1 AC Room', 'Standard Menu', ?, ?, ?, 0, 0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NOW())
                `;

                connection.query(insertSql, [
                    invCandidate,
                    booking.customer_name || 'Valued Guest',
                    booking.customer_phone || '',
                    booking.customer_email || null,
                    booking.customer_comment || 'Godkhali / Canning',
                    packageName,
                    pax,
                    booking.departure_date ? new Date(booking.departure_date).toLocaleDateString('en-IN') : 'Scheduled',
                    itemsJson,
                    totalAmount,
                    isPaid ? 'Razorpay Online Settlement' : 'Booking Advance',
                    isPaid ? totalAmount : 0,
                    isPaid ? 0 : totalAmount,
                    isPaid ? 'paid' : 'unpaid',
                    booking.payment_method || 'RAZORPAY',
                    booking.razorpay_payment_id ? `Razorpay Txn: ${booking.razorpay_payment_id}` : null,
                    isPaid ? new Date() : null,
                    bankText,
                    termsText
                ], (insErr, insRes) => {
                    if (!insErr && insRes?.insertId) {
                        connection.query(`UPDATE bookings SET invoice_number = ? WHERE id = ?`, [invCandidate, booking.id]);
                        booking.invoice_number = invCandidate;
                    }
                    resolve();
                });
            });
        });

        // 2. Fetch User to determine login channel (Email vs WhatsApp)
        let userChannel = '';
        if (booking.user_id) {
            const userRows = await new Promise((res) => {
                connection.query(`SELECT notification_channel, email, phone FROM user_master WHERE id = ? LIMIT 1`, [booking.user_id], (err, rows) => {
                    res(!err && rows ? rows : []);
                });
            });
            if (userRows.length > 0 && userRows[0].notification_channel) {
                userChannel = String(userRows[0].notification_channel).toLowerCase();
            }
        }

        const customerEmail = booking.customer_email || booking.user_account_email;
        const customerPhone = booking.customer_phone || booking.phone;
        const customerName = booking.customer_name || 'Valued Traveler';

        let emailSent = false;
        let whatsappSent = false;

        const isPaid = (booking.payment_status === 'PAID' || Number(booking.payment_status) === 1);

        // If user logged in through Email (or email provided):
        if (userChannel === 'email' || (!userChannel && customerEmail)) {
            if (customerEmail) {
                if (isPaid) {
                    sendPaidBookingInvoiceDualEmail(customerEmail, customerName, booking);
                } else {
                    sendQueryBookingDualEmail(customerEmail, customerName, booking);
                }
                emailSent = true;
            }
        }

        // If user logged in through WhatsApp (or phone provided):
        if (userChannel === 'whatsapp' || (!userChannel && customerPhone)) {
            if (customerPhone) {
                await sendWhatsAppBookingConfirmation(customerPhone, customerName, booking);
                whatsappSent = true;
            }
        }

        // If neither was matched specifically (e.g. user had both or channel wasn't set), notify both available channels
        if (!emailSent && customerEmail) {
            if (isPaid) {
                sendPaidBookingInvoiceDualEmail(customerEmail, customerName, booking);
            } else {
                sendQueryBookingDualEmail(customerEmail, customerName, booking);
            }
            emailSent = true;
        }
        if (!whatsappSent && customerPhone) {
            await sendWhatsAppBookingConfirmation(customerPhone, customerName, booking);
            whatsappSent = true;
        }

        await updateBookingModel({ email_sent_to_user: 1 }, booking.id || bookingId);

        return res.status(200).json({
            status: true,
            msg: 'Booking notifications processed successfully.',
            invoice_no: booking.invoice_number || invCandidate,
            email_sent: emailSent,
            whatsapp_sent: whatsappSent,
            channel: userChannel || 'omnichannel'
        });
    } catch (error) {
        console.error('[sendSundarbanBookingNotification Error]:', error);
        return res.status(500).json({ status: false, msg: error.message });
    }
});

/**
 * 10. Safari Guide Controllers
 */
const getSundarbanGuide = asyncHandler(async (req, res) => {
    connection.query("SELECT guide_data, hero_badge, hero_title, hero_subtitle FROM sundarban_settings LIMIT 1", (err, rows) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        let guideData = {};
        if (rows && rows.length > 0 && rows[0].guide_data) {
            try {
                guideData = typeof rows[0].guide_data === 'string' ? JSON.parse(rows[0].guide_data) : rows[0].guide_data;
            } catch (e) {
                guideData = {};
            }
        }
        return res.status(200).json({ status: true, guide: guideData, meta: rows && rows.length > 0 ? rows[0] : {} });
    });
});

const updateSundarbanGuide = asyncHandler(async (req, res) => {
    const { guide, hero_badge, hero_title, hero_subtitle } = req.body;
    const guideJson = typeof guide === 'object' ? JSON.stringify(guide) : (guide || '{}');
    const payload = { guide_data: guideJson };
    if (hero_badge !== undefined) payload.hero_badge = hero_badge;
    if (hero_title !== undefined) payload.hero_title = hero_title;
    if (hero_subtitle !== undefined) payload.hero_subtitle = hero_subtitle;

    connection.query("UPDATE sundarban_settings SET ? WHERE id = (SELECT id FROM (SELECT id FROM sundarban_settings LIMIT 1) as t)", [payload], (err) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, msg: "Sundarban safari guide updated successfully!" });
    });
});

/**
 * 11. Gallery Controllers
 */
const getSundarbanGallery = asyncHandler(async (req, res) => {
    const includeInactive = req.query.all === 'true' || (req.baseUrl && req.baseUrl.includes('/admin'));
    const sql = includeInactive 
        ? "SELECT * FROM sundarban_gallery ORDER BY sort_order ASC, id DESC"
        : "SELECT * FROM sundarban_gallery WHERE is_active = 1 ORDER BY sort_order ASC, id DESC";
    connection.query(sql, (err, rows) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, gallery: rows || [] });
    });
});

const createSundarbanGalleryItem = asyncHandler(async (req, res) => {
    const { title, caption, category, image_url, sort_order, is_active } = req.body;
    const uploadedFile = req.file ? `uploads/sundarban/${req.file.filename}` : null;
    const finalImage = uploadedFile || image_url;
    if (!title || !finalImage) {
        return res.status(400).json({ status: false, msg: "Title and Image are required." });
    }
    const item = {
        title,
        caption: caption || '',
        category: category || 'Wildlife',
        image_url: finalImage,
        sort_order: Number(sort_order) || 0,
        is_active: is_active !== undefined ? Number(is_active) : 1
    };
    connection.query("INSERT INTO sundarban_gallery SET ?", [item], (err, result) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, msg: "Gallery image added successfully!", id: result.insertId });
    });
});

const updateSundarbanGalleryItem = asyncHandler(async (req, res) => {
    const id = req.params.id || req.body.id;
    if (!id) return res.status(400).json({ status: false, msg: "Item ID is required." });
    const { title, caption, category, image_url, sort_order, is_active } = req.body;
    const payload = {};
    if (title !== undefined) payload.title = title;
    if (caption !== undefined) payload.caption = caption;
    if (category !== undefined) payload.category = category;
    if (req.file) {
        payload.image_url = `uploads/sundarban/${req.file.filename}`;
    } else if (image_url !== undefined && image_url !== '') {
        payload.image_url = image_url;
    }
    if (sort_order !== undefined) payload.sort_order = Number(sort_order);
    if (is_active !== undefined) payload.is_active = Number(is_active);

    connection.query("UPDATE sundarban_gallery SET ? WHERE id = ?", [payload, id], (err) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, msg: "Gallery item updated successfully!" });
    });
});

const deleteSundarbanGalleryItem = asyncHandler(async (req, res) => {
    const id = req.params.id;
    if (!id) return res.status(400).json({ status: false, msg: "Item ID is required." });
    connection.query("DELETE FROM sundarban_gallery WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, msg: "Gallery item deleted successfully!" });
    });
});

/**
 * 12. About Us Controllers
 */
const getSundarbanAbout = asyncHandler(async (req, res) => {
    connection.query("SELECT about_title, about_description, about_experience_years, about_happy_travelers, about_mission, about_vision, about_pillars FROM sundarban_settings LIMIT 1", (err, rows) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        const row = rows && rows.length > 0 ? rows[0] : {};
        return res.status(200).json({ status: true, about: row });
    });
});

const updateSundarbanAbout = asyncHandler(async (req, res) => {
    const allowed = ['about_title', 'about_description', 'about_experience_years', 'about_happy_travelers', 'about_mission', 'about_vision', 'about_pillars'];
    const payload = {};
    allowed.forEach(k => {
        if (req.body[k] !== undefined) payload[k] = req.body[k];
    });
    connection.query("UPDATE sundarban_settings SET ? WHERE id = (SELECT id FROM (SELECT id FROM sundarban_settings LIMIT 1) as t)", [payload], (err) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, msg: "Sundarban About Us details saved successfully!" });
    });
});

/**
 * 13. FAQs Controllers
 */
const getSundarbanFaqs = asyncHandler(async (req, res) => {
    const includeInactive = req.query.all === 'true' || (req.baseUrl && req.baseUrl.includes('/admin'));
    const sql = includeInactive 
        ? "SELECT * FROM sundarban_faqs ORDER BY sort_order ASC, id ASC"
        : "SELECT * FROM sundarban_faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC";
    connection.query(sql, (err, rows) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, faqs: rows || [] });
    });
});

const createSundarbanFaq = asyncHandler(async (req, res) => {
    const { question, answer, category, sort_order, is_active } = req.body;
    if (!question || !answer) {
        return res.status(400).json({ status: false, msg: "Question and Answer are required." });
    }
    const item = {
        question,
        answer,
        category: category || 'General',
        sort_order: Number(sort_order) || 0,
        is_active: is_active !== undefined ? Number(is_active) : 1
    };
    connection.query("INSERT INTO sundarban_faqs SET ?", [item], (err, result) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, msg: "FAQ added successfully!", id: result.insertId });
    });
});

const updateSundarbanFaq = asyncHandler(async (req, res) => {
    const id = req.params.id || req.body.id;
    if (!id) return res.status(400).json({ status: false, msg: "FAQ ID is required." });
    const { question, answer, category, sort_order, is_active } = req.body;
    const payload = {};
    if (question !== undefined) payload.question = question;
    if (answer !== undefined) payload.answer = answer;
    if (category !== undefined) payload.category = category;
    if (sort_order !== undefined) payload.sort_order = Number(sort_order);
    if (is_active !== undefined) payload.is_active = Number(is_active);

    connection.query("UPDATE sundarban_faqs SET ? WHERE id = ?", [payload, id], (err) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, msg: "FAQ updated successfully!" });
    });
});

const deleteSundarbanFaq = asyncHandler(async (req, res) => {
    const id = req.params.id;
    if (!id) return res.status(400).json({ status: false, msg: "FAQ ID is required." });
    connection.query("DELETE FROM sundarban_faqs WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, msg: "FAQ deleted successfully!" });
    });
});

/**
 * 14. Contact Controllers
 */
const getSundarbanContact = asyncHandler(async (req, res) => {
    connection.query("SELECT phone_1, phone_2, whatsapp_number, email, address, kolkata_office_address, godkhali_office_address, support_hours, emergency_contact, map_embed_url, facebook_url, instagram_url, youtube_url, tripadvisor_url, google_business_profile_url FROM sundarban_settings ORDER BY id ASC LIMIT 1", (err, rows) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, contact: rows && rows.length > 0 ? rows[0] : {} });
    });
});

const updateSundarbanContact = asyncHandler(async (req, res) => {
    const allowed = ['phone_1', 'phone_2', 'whatsapp_number', 'email', 'address', 'kolkata_office_address', 'godkhali_office_address', 'support_hours', 'emergency_contact', 'map_embed_url', 'facebook_url', 'instagram_url', 'youtube_url', 'tripadvisor_url', 'google_business_profile_url'];
    const payload = {};
    allowed.forEach(k => {
        if (req.body[k] !== undefined) {
            payload[k] = typeof req.body[k] === 'string' ? req.body[k].trim() : req.body[k];
        }
    });
    connection.query("SELECT id FROM sundarban_settings ORDER BY id ASC LIMIT 1", (sErr, rows) => {
        if (sErr) return res.status(500).json({ status: false, msg: sErr.message });
        if (rows && rows.length > 0) {
            connection.query("UPDATE sundarban_settings SET ? WHERE id = ?", [payload, rows[0].id], (err) => {
                if (err) return res.status(500).json({ status: false, msg: err.message });
                return res.status(200).json({ status: true, msg: "Sundarban contact information updated successfully!" });
            });
        } else {
            connection.query("INSERT INTO sundarban_settings SET ?", [payload], (err) => {
                if (err) return res.status(500).json({ status: false, msg: err.message });
                return res.status(200).json({ status: true, msg: "Sundarban contact information saved successfully!" });
            });
        }
    });
});

/**
 * 15. User Reviews Controllers
 */
const getSundarbanReviews = asyncHandler(async (req, res) => {
    const includeInactive = req.query.all === 'true' || (req.baseUrl && req.baseUrl.includes('/admin'));
    const sql = includeInactive 
        ? "SELECT * FROM sundarban_reviews ORDER BY sort_order ASC, id DESC"
        : "SELECT * FROM sundarban_reviews WHERE is_active = 1 ORDER BY sort_order ASC, id DESC";
    connection.query(sql, (err, rows) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, reviews: rows || [] });
    });
});

const createSundarbanReview = asyncHandler(async (req, res) => {
    const { author_name, author_role, author_image, rating, review_date, title, review_text, google_review_url, is_featured, is_active, sort_order } = req.body;
    const uploadedFile = req.file ? `uploads/sundarban/${req.file.filename}` : null;
    const finalImage = uploadedFile || author_image;
    if (!author_name || !review_text) {
        return res.status(400).json({ status: false, msg: "Author Name and Review description are required." });
    }
    const item = {
        author_name,
        author_role: author_role || 'Google Reviewer',
        author_image: finalImage || null,
        rating: Number(rating) || 5,
        review_date: review_date || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        title: title || '',
        review_text,
        google_review_url: google_review_url || '',
        is_featured: is_featured !== undefined ? Number(is_featured) : 1,
        is_active: is_active !== undefined ? Number(is_active) : 1,
        sort_order: Number(sort_order) || 0
    };
    connection.query("INSERT INTO sundarban_reviews SET ?", [item], (err, result) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, msg: "Review created successfully!", id: result.insertId });
    });
});

const updateSundarbanReview = asyncHandler(async (req, res) => {
    const id = req.params.id || req.body.id;
    if (!id) return res.status(400).json({ status: false, msg: "Review ID is required." });
    const { author_name, author_role, author_image, rating, review_date, title, review_text, google_review_url, is_featured, is_active, sort_order } = req.body;
    const payload = {};
    if (author_name !== undefined) payload.author_name = author_name;
    if (author_role !== undefined) payload.author_role = author_role;
    if (req.file) {
        payload.author_image = `uploads/sundarban/${req.file.filename}`;
    } else if (author_image !== undefined && author_image !== '') {
        payload.author_image = author_image;
    }
    if (rating !== undefined) payload.rating = Number(rating);
    if (review_date !== undefined) payload.review_date = review_date;
    if (title !== undefined) payload.title = title;
    if (review_text !== undefined) payload.review_text = review_text;
    if (google_review_url !== undefined) payload.google_review_url = google_review_url;
    if (is_featured !== undefined) payload.is_featured = Number(is_featured);
    if (is_active !== undefined) payload.is_active = Number(is_active);
    if (sort_order !== undefined) payload.sort_order = Number(sort_order);

    connection.query("UPDATE sundarban_reviews SET ? WHERE id = ?", [payload, id], (err) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, msg: "Review updated successfully!" });
    });
});

const deleteSundarbanReview = asyncHandler(async (req, res) => {
    const id = req.params.id;
    if (!id) return res.status(400).json({ status: false, msg: "Review ID is required." });
    connection.query("DELETE FROM sundarban_reviews WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, msg: "Review deleted successfully!" });
    });
});

/**
 * 16. Manage All Page SEO Details Controllers
 */
const getSundarbanPageSeoList = asyncHandler(async (req, res) => {
    connection.query("SELECT * FROM sundarban_page_seo ORDER BY id ASC", (err, rows) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        return res.status(200).json({ status: true, pages: rows || [] });
    });
});

const getSundarbanPageSeoParticular = asyncHandler(async (req, res) => {
    const pageKey = req.params.page_key || req.query.page_key;
    if (!pageKey) return res.status(400).json({ status: false, msg: "Page key is required." });
    connection.query("SELECT * FROM sundarban_page_seo WHERE page_key = ? LIMIT 1", [pageKey], (err, rows) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        const pageSeo = rows && rows.length > 0 ? rows[0] : null;
        if (!pageSeo) return res.status(404).json({ status: false, msg: "Page SEO entry not found." });
        return res.status(200).json({ status: true, page: pageSeo });
    });
});

const updateSundarbanPageSeo = asyncHandler(async (req, res) => {
    const pageKey = req.params.page_key || req.body.page_key;
    if (!pageKey) return res.status(400).json({ status: false, msg: "Page key is required." });
    const allowed = ['page_name', 'page_url', 'meta_title', 'meta_description', 'meta_keywords', 'og_title', 'og_description', 'og_image', 'canonical_url', 'robots'];
    const payload = {};
    allowed.forEach(k => {
        if (req.body[k] !== undefined) payload[k] = req.body[k];
    });
    if (req.file) {
        payload.og_image = `uploads/sundarban/${req.file.filename}`;
    }

    connection.query("SELECT id FROM sundarban_page_seo WHERE page_key = ?", [pageKey], (err, rows) => {
        if (err) return res.status(500).json({ status: false, msg: err.message });
        if (rows && rows.length > 0) {
            if (Object.keys(payload).length === 0) {
                return res.status(200).json({ status: true, msg: "Page SEO details updated successfully!" });
            }
            connection.query("UPDATE sundarban_page_seo SET ? WHERE page_key = ?", [payload, pageKey], (uErr) => {
                if (uErr) return res.status(500).json({ status: false, msg: uErr.message });
                return res.status(200).json({ status: true, msg: "Page SEO details updated successfully!" });
            });
        } else {
            payload.page_key = pageKey;
            payload.page_name = req.body.page_name || pageKey;
            payload.page_url = req.body.page_url || `/${pageKey}`;
            connection.query("INSERT INTO sundarban_page_seo SET ?", [payload], (iErr) => {
                if (iErr) return res.status(500).json({ status: false, msg: iErr.message });
                return res.status(200).json({ status: true, msg: "Page SEO details created successfully!" });
            });
        }
    });
});

/**
 * 17. Image Upload Controller
 */
const uploadSundarbanImage = asyncHandler(async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ status: false, msg: "No image file uploaded." });
    }
    const imagePath = `uploads/sundarban/${req.file.filename}`;
    return res.status(200).json({
        status: true,
        msg: "Image uploaded successfully!",
        url: imagePath,
        path: imagePath,
        full_url: `${req.protocol}://${req.get('host')}/${imagePath}`
    });
});

/**
 * Manage Website Branding: Logo, Favicon, Mobile Logo, Footer Logo
 */
const getSundarbanBranding = asyncHandler(async (req, res) => {
    try {
        connection.query("SELECT id, site_title, tagline, header_logo, footer_logo, mobile_logo, favicon, apple_touch_icon FROM sundarban_settings ORDER BY id ASC LIMIT 1", (err, rows) => {
            if (err) return res.status(500).json({ status: false, msg: err.message });
            return res.status(200).json({ status: true, branding: rows && rows.length > 0 ? rows[0] : {} });
        });
    } catch (error) {
        return res.status(500).json({ status: false, msg: error.message });
    }
});

const updateSundarbanBranding = asyncHandler(async (req, res) => {
    try {
        const { site_title, tagline, header_logo, footer_logo, mobile_logo, favicon, apple_touch_icon } = req.body;
        const payload = {};
        if (site_title !== undefined) payload.site_title = site_title;
        if (tagline !== undefined) payload.tagline = tagline;
        if (header_logo !== undefined) payload.header_logo = header_logo;
        if (footer_logo !== undefined) payload.footer_logo = footer_logo;
        if (mobile_logo !== undefined) payload.mobile_logo = mobile_logo;
        if (favicon !== undefined) payload.favicon = favicon;
        if (apple_touch_icon !== undefined) payload.apple_touch_icon = apple_touch_icon;
        payload.updated_at = new Date();

        connection.query("SELECT id FROM sundarban_settings ORDER BY id ASC LIMIT 1", (err, rows) => {
            if (err) return res.status(500).json({ status: false, msg: err.message });
            if (rows && rows.length > 0) {
                connection.query("UPDATE sundarban_settings SET ? WHERE id = ?", [payload, rows[0].id], (uErr) => {
                    if (uErr) return res.status(500).json({ status: false, msg: uErr.message });
                    return res.status(200).json({ status: true, msg: "Website logo & favicon branding updated successfully!" });
                });
            } else {
                connection.query("INSERT INTO sundarban_settings SET ?", [payload], (iErr) => {
                    if (iErr) return res.status(500).json({ status: false, msg: iErr.message });
                    return res.status(200).json({ status: true, msg: "Website logo & favicon branding created successfully!" });
                });
            }
        });
    } catch (error) {
        return res.status(500).json({ status: false, msg: error.message });
    }
});

module.exports = {
    getSundarbanSettings,
    updateSundarbanSettings,
    getSundarbanBranding,
    updateSundarbanBranding,
    getSundarbanPackages,
    getSundarbanParticularPackage,
    createSundarbanCustomTourLead,
    getSundarbanLeads,
    getSundarbanBookings,
    getSundarbanStats,
    createSundarbanRazorpayOrder,
    verifySundarbanRazorpayPayment,
    createSundarbanBooking,
    sendSundarbanBookingNotification,
    getSundarbanGuide,
    updateSundarbanGuide,
    getSundarbanGallery,
    createSundarbanGalleryItem,
    updateSundarbanGalleryItem,
    deleteSundarbanGalleryItem,
    getSundarbanAbout,
    updateSundarbanAbout,
    getSundarbanFaqs,
    createSundarbanFaq,
    updateSundarbanFaq,
    deleteSundarbanFaq,
    getSundarbanContact,
    updateSundarbanContact,
    getSundarbanReviews,
    createSundarbanReview,
    updateSundarbanReview,
    deleteSundarbanReview,
    getSundarbanPageSeoList,
    getSundarbanPageSeoParticular,
    updateSundarbanPageSeo,
    uploadSundarbanImage
};

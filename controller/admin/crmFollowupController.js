const asyncHandler = require('express-async-handler');
const {
    saveLeadFollowupModel,
    markLeadConvertedModel,
    unmarkLeadConvertedModel,
    getFollowupsListModel,
    getFollowupStatsModel,
    getFollowupLogsHistoryModel,
    getSingleLeadFollowupModel
} = require('../../model/admin/crmFollowupModel');
const connection = require('../../Connection');
const { sendWhatsAppCloudMessage, normalizePhoneNumber } = require('../../helper/whatsappHelper');
const { 
    getNextInvoiceNumberModel, 
    getWhatsAppTemplatesModel, 
    renderWhatsAppTemplate, 
    createInvoiceModel 
} = require('../../model/admin/invoiceModel');
const { saveWhatsAppOutgoingMessage } = require('../../model/admin/whatsappModel');

/**
 * Save / Update Lead Follow-up
 * POST /admin/crm/followups/save
 */
const saveLeadFollowup = asyncHandler(async (req, res, next) => {
    try {
        const {
            contact_id,
            lead_name,
            phone,
            email,
            lead_type,
            travel_date,
            booking_days,
            travel_destination,
            adults,
            children,
            infants,
            number_of_persons,
            total_rooms,
            rooms,
            room_details,
            package_name,
            package_rate,
            extra_note,
            next_followup_date,
            is_quiet,
            is_converted
        } = req.body;

        if (!contact_id) {
            return res.status(400).json({ status: false, msg: 'Contact ID is required.' });
        }

        const isSuperAdmin = req.user?.admin === 1;
        const currentUserId = req.user?.id;

        // Verify assignment for regular staff admins
        if (!isSuperAdmin) {
            const contact = await new Promise((resolve) => {
                connection.query(`SELECT id, assigned_to FROM whatsapp_contacts WHERE id = ? LIMIT 1`, [contact_id], (err, rows) => {
                    resolve(rows && rows.length > 0 ? rows[0] : null);
                });
            });

            if (!contact) {
                return res.status(404).json({ status: false, msg: 'Contact not found.' });
            }

            if (contact.assigned_to && contact.assigned_to !== currentUserId) {
                return res.status(403).json({ status: false, msg: 'Unauthorized: You can only manage follow-ups for leads assigned to you.' });
            }
        }

        const result = await saveLeadFollowupModel({
            contact_id: Number(contact_id),
            lead_name,
            phone,
            email,
            lead_type,
            travel_date,
            booking_days,
            travel_destination,
            adults,
            children,
            infants,
            number_of_persons,
            total_rooms,
            rooms: rooms || room_details,
            room_details: rooms || room_details,
            package_name,
            package_rate,
            extra_note,
            next_followup_date,
            is_quiet,
            is_converted,
            admin_user_id: currentUserId
        });

        return res.status(200).json({
            status: true,
            msg: 'Follow-up saved successfully and audit log updated.',
            data: result
        });
    } catch (error) {
        next(error);
    }
});

/**
 * Mark Lead as Converted (Won Deal)
 * POST /admin/crm/followups/convert
 */
const markLeadConverted = asyncHandler(async (req, res, next) => {
    try {
        const {
            contact_id,
            converted_amount,
            extra_discount,
            package_name,
            conversion_note,
            travel_date,
            booking_days,
            adults,
            children,
            infants,
            number_of_persons,
            total_rooms,
            rooms,
            room_details,
            // Confirm Booking fields:
            confirm_booking,
            advance_amount,
            due_amount,
            food_type,
            pickup_drop,
            template_id,
            invoice_no
        } = req.body;

        if (!contact_id) {
            return res.status(400).json({ status: false, msg: 'Contact ID is required.' });
        }

        const isSuperAdmin = req.user?.admin === 1;
        const currentUserId = req.user?.id;

        // Fetch contact details
        const contact = await new Promise((resolve) => {
            connection.query(`SELECT id, wa_id, name, assigned_to FROM whatsapp_contacts WHERE id = ? LIMIT 1`, [contact_id], (err, rows) => {
                resolve(rows && rows.length > 0 ? rows[0] : null);
            });
        });

        if (!contact) {
            return res.status(404).json({ status: false, msg: 'Contact not found.' });
        }

        // Verify assignment for regular staff admins
        if (!isSuperAdmin && contact.assigned_to !== currentUserId) {
            return res.status(403).json({ status: false, msg: 'Unauthorized: You can only manage leads assigned to you.' });
        }

        const result = await markLeadConvertedModel({
            contact_id: Number(contact_id),
            converted_amount,
            extra_discount,
            package_name,
            conversion_note,
            travel_date,
            booking_days,
            adults,
            children,
            infants,
            number_of_persons,
            total_rooms,
            rooms: rooms || room_details,
            room_details: rooms || room_details,
            admin_user_id: currentUserId
        });

        let invoiceCreated = null;
        let whatsappSent = false;
        let renderedMessage = '';

        if (confirm_booking) {
            try {
                // Determine or generate official Invoice / Booking Reference Number
                let finalInvoiceNo = (invoice_no || '').trim();
                if (!finalInvoiceNo) {
                    try {
                        const nextData = await getNextInvoiceNumberModel();
                        finalInvoiceNo = nextData?.invoice_no || `DS-${Date.now().toString().slice(-5)}`;
                    } catch (errInv) {
                        finalInvoiceNo = `DS-${Date.now().toString().slice(-5)}`;
                    }
                }

                // Format Rooms Description
                const roomsArr = Array.isArray(rooms || room_details) ? (rooms || room_details) : [];
                const roomsSummary = roomsArr.length > 0
                    ? `${roomsArr.length} Room(s) (${roomsArr.map((r, i) => `Room #${i+1}: ${r.type === 'ac' ? 'AC' : 'Non-AC'}`).join(', ')})`
                    : `${total_rooms || 1} Room(s)`;

                // Format Pax Description
                const parsedAdults = parseInt(adults || 0, 10);
                const parsedChildren = parseInt(children || 0, 10);
                const parsedInfants = parseInt(infants || 0, 10);
                const calcTotalPax = number_of_persons || (parsedAdults + parsedChildren + parsedInfants) || 1;
                const paxSummary = `${calcTotalPax} Persons (${parsedAdults} Adults${parsedChildren > 0 ? `, ${parsedChildren} Children` : ''}${parsedInfants > 0 ? `, ${parsedInfants} Infants` : ''})`;

                const totalAmount = parseFloat(converted_amount) || 0;
                const discountVal = parseFloat(extra_discount) || 0;
                const advanceVal = parseFloat(advance_amount) || 0;
                const dueVal = due_amount !== undefined && due_amount !== null && due_amount !== ''
                    ? parseFloat(due_amount)
                    : Math.max(0, totalAmount - advanceVal);

                const todayFormatted = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
                const travelDateText = travel_date ? new Date(travel_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'As scheduled';

                // 1. Create invoice in crm_invoices
                try {
                    invoiceCreated = await createInvoiceModel({
                        invoice_no: finalInvoiceNo,
                        invoice_date: todayFormatted,
                        contact_id: contact.id,
                        customer_name: contact.name || 'Valued Guest',
                        customer_phone: contact.wa_id,
                        pickup_drop: pickup_drop || 'Canning',
                        package_name: package_name || 'Sundarban Safari Tour',
                        number_of_pax: calcTotalPax,
                        room_required: roomsSummary,
                        food_preference: food_type || 'Standard Veg & Non-Veg Menu',
                        departure_date_text: travelDateText,
                        subtotal: totalAmount,
                        discount_amount: discountVal,
                        advance_received: advanceVal,
                        total_due_amount: dueVal,
                        payment_status: dueVal <= 0 ? 'paid' : (advanceVal > 0 ? 'partial' : 'unpaid'),
                        send_whatsapp: false
                    }, currentUserId);
                } catch (invErr) {
                    console.error('[Convert Lead Auto-Invoice Error]:', invErr.message || invErr);
                }

                // 2. Fetch Confirm Booking WhatsApp Template
                const allTemplates = await getWhatsAppTemplatesModel({ category: 'invoice' });
                let confirmTemplate = null;
                if (template_id) {
                    confirmTemplate = allTemplates.find(t => t.id === Number(template_id));
                }
                if (!confirmTemplate) {
                    confirmTemplate = allTemplates.find(t => t.name === 'confirm_booking' || t.name === 'Confirm Booking' || t.title?.toLowerCase().includes('confirm')) || allTemplates[0];
                }

                if (confirmTemplate?.template_text) {
                    renderedMessage = renderWhatsAppTemplate(confirmTemplate.template_text, {
                        customer_name: contact.name,
                        lead_name: contact.name,
                        invoice_no: finalInvoiceNo,
                        invoice_date: todayFormatted,
                        booking_date: todayFormatted,
                        package_name: package_name || 'Sundarban Safari Tour',
                        travel_date: travelDateText,
                        departure_date_text: travelDateText,
                        number_of_pax: calcTotalPax,
                        members: paxSummary,
                        pax: paxSummary,
                        room_required: roomsSummary,
                        rooms: roomsSummary,
                        food_preference: food_type || 'Standard Veg & Non-Veg Menu',
                        food_type: food_type || 'Standard Veg & Non-Veg Menu',
                        food: food_type || 'Standard Veg & Non-Veg Menu',
                        pickup_drop: pickup_drop || 'Canning',
                        pickup: pickup_drop || 'Canning',
                        total_amount: totalAmount,
                        subtotal: totalAmount,
                        discount_amount: discountVal,
                        discount: discountVal,
                        extra_discount: discountVal,
                        advance_received: advanceVal,
                        advance_amount: advanceVal,
                        advance: advanceVal,
                        total_due_amount: dueVal,
                        due_amount: dueVal,
                        due: dueVal
                    });

                    const cleanPhone = normalizePhoneNumber(contact.wa_id);
                    const cloudRes = await sendWhatsAppCloudMessage(cleanPhone, renderedMessage);
                    whatsappSent = cloudRes?.success || false;

                    // Log in CRM Outgoing Message History
                    await saveWhatsAppOutgoingMessage({
                        contactId: contact.id,
                        messageId: cloudRes?.messageId || null,
                        messageText: renderedMessage
                    });
                }
            } catch (errConfirm) {
                console.error('[Confirm Booking WhatsApp Dispatch Error]:', errConfirm.message || errConfirm);
            }
        }

        return res.status(200).json({
            status: true,
            msg: confirm_booking 
                ? (whatsappSent 
                    ? `🎉 Booking CONFIRMED! Official WhatsApp confirmation delivered to ${contact.name}!` 
                    : `🎉 Booking CONFIRMED! Follow-up moved to Converted and confirmation logged in chat.`)
                : '🎉 Lead marked as Converted successfully! Follow-up moved to Converted section.',
            data: {
                ...result,
                invoice: invoiceCreated,
                whatsapp_sent: whatsappSent,
                rendered_message: renderedMessage
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * Reopen Lead (Unmark Converted back to active pipeline)
 * POST /admin/crm/followups/reopen
 */
const unmarkLeadConverted = asyncHandler(async (req, res, next) => {
    try {
        const { contact_id } = req.body;

        if (!contact_id) {
            return res.status(400).json({ status: false, msg: 'Contact ID is required.' });
        }

        const isSuperAdmin = req.user?.admin === 1;
        const currentUserId = req.user?.id;

        if (!isSuperAdmin) {
            const contact = await new Promise((resolve) => {
                connection.query(`SELECT id, assigned_to FROM whatsapp_contacts WHERE id = ? LIMIT 1`, [contact_id], (err, rows) => {
                    resolve(rows && rows.length > 0 ? rows[0] : null);
                });
            });

            if (!contact || contact.assigned_to !== currentUserId) {
                return res.status(403).json({ status: false, msg: 'Unauthorized to reopen this lead.' });
            }
        }

        const result = await unmarkLeadConvertedModel({
            contact_id: Number(contact_id),
            admin_user_id: currentUserId
        });

        return res.status(200).json({
            status: true,
            msg: 'Lead re-opened and returned to active follow-up pipeline.',
            data: result
        });
    } catch (error) {
        next(error);
    }
});

/**
 * Get Paginated Follow-up Leads with Filters
 * GET /admin/crm/followups
 */
const getFollowupsList = asyncHandler(async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 25;
        const contact_id = req.query.contact_id || '';
        const search = req.query.search || '';
        const lead_type = req.query.lead_type || '';
        const is_today_only = req.query.is_today_only === 'true' || req.query.today === 'true';
        const is_converted = req.query.is_converted || req.query.converted || '';
        const is_quiet = req.query.is_quiet || '';
        const from_date = req.query.from_date || '';
        const to_date = req.query.to_date || '';
        const date_filter_type = req.query.date_filter_type || 'next_followup';
        const assigned_to = req.query.assigned_to || '';
        const sort_by = req.query.sort_by || req.query.sort || '';
        const sort_order = req.query.sort_order || req.query.order || '';

        const result = await getFollowupsListModel({
            page,
            limit,
            contact_id,
            search,
            lead_type,
            is_today_only,
            is_converted,
            is_quiet,
            from_date,
            to_date,
            date_filter_type,
            assigned_to,
            sort_by,
            sort_order,
            requestingUser: req.user
        });

        return res.status(200).json({
            status: true,
            msg: 'Follow-up leads retrieved successfully.',
            ...result,
            is_super_admin: req.user?.admin === 1
        });
    } catch (error) {
        next(error);
    }
});

/**
 * Get Follow-up Summary Statistics
 * GET /admin/crm/followups/stats
 */
const getFollowupStats = asyncHandler(async (req, res, next) => {
    try {
        const stats = await getFollowupStatsModel(req.user);
        return res.status(200).json({
            status: true,
            msg: 'Follow-up statistics loaded.',
            stats,
            is_super_admin: req.user?.admin === 1
        });
    } catch (error) {
        next(error);
    }
});

/**
 * Get Single Lead Follow-up Details & History
 * GET /admin/crm/followups/contact/:contactId
 */
const getSingleLeadFollowup = asyncHandler(async (req, res, next) => {
    try {
        const contactId = Number(req.params.contactId);
        if (!contactId) {
            return res.status(400).json({ status: false, msg: 'Invalid Contact ID.' });
        }

        const data = await getSingleLeadFollowupModel(contactId, req.user);
        if (!data) {
            return res.status(404).json({ status: false, msg: 'Lead follow-up not found.' });
        }
        if (data.unauthorized) {
            return res.status(403).json({ status: false, msg: 'Unauthorized to view this lead.' });
        }

        return res.status(200).json({
            status: true,
            msg: 'Lead follow-up details loaded.',
            data
        });
    } catch (error) {
        next(error);
    }
});

/**
 * Get Audit Logs History for a Lead
 * GET /admin/crm/followups/logs/:contactId
 */
const getFollowupLogs = asyncHandler(async (req, res, next) => {
    try {
        const contactId = Number(req.params.contactId);
        if (!contactId) {
            return res.status(400).json({ status: false, msg: 'Invalid Contact ID.' });
        }

        const data = await getFollowupLogsHistoryModel(contactId, req.user);
        if (!data) {
            return res.status(404).json({ status: false, msg: 'Lead not found.' });
        }
        if (data.unauthorized) {
            return res.status(403).json({ status: false, msg: 'Unauthorized: You can only view logs for leads assigned to you.' });
        }

        return res.status(200).json({
            status: true,
            msg: 'Follow-up history logs retrieved.',
            contact: data.contact,
            logs: data.logs
        });
    } catch (error) {
        next(error);
    }
});

module.exports = {
    saveLeadFollowup,
    markLeadConverted,
    unmarkLeadConverted,
    getFollowupsList,
    getFollowupStats,
    getSingleLeadFollowup,
    getFollowupLogs
};

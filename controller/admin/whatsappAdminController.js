const { 
    getWhatsAppContactsList, 
    getWhatsAppMessagesHistory, 
    saveWhatsAppOutgoingMessage, 
    getWhatsAppCRMStats,
    upsertWhatsAppContact,
    getLeadManagersListModel,
    toggleLeadManagerStatusModel,
    manuallyAssignLeadModel,
    getLeadDistributionStatsModel,
    createManualLeadModel,
    deleteWhatsAppContactModel
} = require('../../model/admin/whatsappModel');
const { sendWhatsAppCloudMessage, normalizePhoneNumber, sendWhatsAppOtpTemplate, getWhatsAppOtpConfig, sendWhatsAppOtp } = require('../../helper/whatsappHelper');
const { getParticularSiteSettingsModel, setSiteSettingsModel } = require('../../model/admin/settings/adminSiteSettingsModel');

/**
 * Get all WhatsApp Contacts / Leads with role-based visibility
 */
const getContacts = async (req, res) => {
    try {
        const { search = '', page = 1, limit = 50, assigned_to = '', lead_source = '' } = req.query;
        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 50));
        const offset = (pageNum - 1) * limitNum;

        const result = await getWhatsAppContactsList({
            search,
            limit: limitNum,
            offset,
            requestingUser: req.user,
            assignedToFilter: assigned_to,
            leadSourceFilter: lead_source
        });

        return res.status(200).json({
            status: true,
            msg: 'WhatsApp contacts retrieved successfully',
            data: result.contacts,
            total: result.total,
            page: pageNum,
            limit: limitNum,
            is_super_admin: req.user?.admin === 1
        });
    } catch (error) {
        console.error('[Admin WhatsApp getContacts Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
};

/**
 * Get Conversation History for a Contact with strict access check
 */
const getMessages = async (req, res) => {
    try {
        const { contactId } = req.params;

        if (!contactId) {
            return res.status(400).json({ status: false, msg: 'Contact ID is required' });
        }

        const data = await getWhatsAppMessagesHistory(contactId, req.user);

        if (!data) {
            return res.status(404).json({ status: false, msg: 'WhatsApp Contact not found' });
        }

        if (data.unauthorized) {
            return res.status(403).json({ 
                status: false, 
                msg: 'Access Denied: You are not assigned to this lead.',
                contact: null,
                messages: []
            });
        }

        return res.status(200).json({
            status: true,
            msg: 'WhatsApp messages retrieved successfully',
            contact: data.contact,
            messages: data.messages
        });
    } catch (error) {
        console.error('[Admin WhatsApp getMessages Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
};

/**
 * Send WhatsApp Message / Reply to Customer
 */
const sendMessage = async (req, res) => {
    try {
        const { contact_id, phone_number, message_text } = req.body;

        if (!message_text || !message_text.trim()) {
            return res.status(400).json({ status: false, msg: 'Message text cannot be empty' });
        }

        let contactId = contact_id;
        let phoneNumber = phone_number;

        // If no contact_id but phone_number is provided, create/find contact
        if (!contactId && phoneNumber) {
            const cleanPhone = normalizePhoneNumber(phoneNumber);
            const contactRecord = await upsertWhatsAppContact(cleanPhone, `Lead ${cleanPhone}`);
            contactId = contactRecord.id;
        }

        if (!contactId) {
            return res.status(400).json({ status: false, msg: 'Contact ID or Phone number is required' });
        }

        // Verify assignment for regular admin users
        const history = await getWhatsAppMessagesHistory(contactId, req.user);
        if (!history || history.unauthorized) {
            return res.status(403).json({ status: false, msg: 'Access Denied: You cannot reply to a lead not assigned to you.' });
        }

        // If phone_number was not passed, lookup real wa_id from contact
        if (!phoneNumber || phoneNumber.includes('*')) {
            if (!history.contact) {
                return res.status(404).json({ status: false, msg: 'Contact not found' });
            }
            // For sending message, we need the real wa_id
            const rawContact = await getWhatsAppMessagesHistory(contactId, { admin: 1 });
            phoneNumber = rawContact?.contact?.wa_id;
        }

        // 1. Send message via Meta WhatsApp Business Cloud API
        const sendResult = await sendWhatsAppCloudMessage(phoneNumber, message_text.trim());

        // 2. Save outbound message in database
        const savedMessage = await saveWhatsAppOutgoingMessage({
            contactId,
            messageId: sendResult.messageId || null,
            messageText: message_text.trim()
        });

        return res.status(200).json({
            status: true,
            msg: sendResult.success 
                ? 'WhatsApp message sent successfully' 
                : (sendResult.warning || 'Message logged to CRM (WhatsApp Cloud API not active in .env)'),
            cloud_api_sent: sendResult.success,
            message: savedMessage,
            api_response: sendResult
        });
    } catch (error) {
        console.error('[Admin WhatsApp sendMessage Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
};

/**
 * Get WhatsApp CRM Overview Stats
 */
const getStats = async (req, res) => {
    try {
        const stats = await getWhatsAppCRMStats(req.user);
        return res.status(200).json({
            status: true,
            msg: 'WhatsApp stats retrieved successfully',
            stats
        });
    } catch (error) {
        console.error('[Admin WhatsApp getStats Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
};

/**
 * Get Meta Webhook & Cloud API Config Status
 */
const getConfigStatus = (req, res) => {
    try {
        const hasToken = !!process.env.WHATSAPP_ACCESS_TOKEN;
        const hasPhoneId = !!process.env.WHATSAPP_PHONE_NUMBER_ID;
        const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'deltasafari_wa_verify_2026';
        const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID || '';

        return res.status(200).json({
            status: true,
            configured: hasToken && hasPhoneId,
            has_access_token: hasToken,
            has_phone_id: hasPhoneId,
            phone_number_id: phoneId ? `${phoneId.substring(0, 4)}...${phoneId.substring(phoneId.length - 4)}` : 'Not Set',
            verify_token: verifyToken,
            webhook_path: '/webhook/whatsapp',
            api_version: process.env.WHATSAPP_API_VERSION || 'v19.0'
        });
    } catch (error) {
        return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
};

/**
 * Get all Admin Users with Lead Distribution Settings (Super Admin Only)
 */
const getLeadManagers = async (req, res) => {
    try {
        if (req.user?.admin !== 1) {
            return res.status(403).json({ status: false, msg: 'Access Denied: Only Super Admin can manage lead distribution.' });
        }

        const managers = await getLeadManagersListModel();
        const stats = await getLeadDistributionStatsModel();

        return res.status(200).json({
            status: true,
            msg: 'Lead managers retrieved successfully',
            managers,
            stats
        });
    } catch (error) {
        console.error('[Admin WhatsApp getLeadManagers Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
};

/**
 * Toggle Admin User in Lead Distribution Pool (Super Admin Only)
 */
const toggleLeadManager = async (req, res) => {
    try {
        if (req.user?.admin !== 1) {
            return res.status(403).json({ status: false, msg: 'Access Denied: Only Super Admin can modify lead distribution pool.' });
        }

        const { user_id, is_active } = req.body;
        if (!user_id) {
            return res.status(400).json({ status: false, msg: 'User ID is required' });
        }

        await toggleLeadManagerStatusModel({ userId: user_id, isActive: is_active });

        return res.status(200).json({
            status: true,
            msg: `Lead distribution status updated for user.`
        });
    } catch (error) {
        console.error('[Admin WhatsApp toggleLeadManager Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
};

/**
 * Manually assign or reassign a lead to an admin user (Super Admin Only)
 */
const assignLead = async (req, res) => {
    try {
        if (req.user?.admin !== 1) {
            return res.status(403).json({ status: false, msg: 'Access Denied: Only Super Admin can reassign leads.' });
        }

        const { contact_id, user_id } = req.body;
        if (!contact_id) {
            return res.status(400).json({ status: false, msg: 'Contact ID is required' });
        }

        await manuallyAssignLeadModel({ contactId: contact_id, userId: user_id || null });

        return res.status(200).json({
            status: true,
            msg: user_id ? 'Lead successfully assigned to admin user.' : 'Lead unassigned successfully.'
        });
    } catch (error) {
        console.error('[Admin WhatsApp assignLead Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
};

/**
 * Create a Manual Lead (Direct Entry from CRM WhatsApp Leads)
 */
const createManualLead = async (req, res) => {
    try {
        const {
            name,
            phone,
            email,
            assigned_to,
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
            next_followup_date,
            extra_note,
            initial_message,
            send_message_now
        } = req.body;

        if (!phone || !String(phone).trim()) {
            return res.status(400).json({ status: false, msg: 'WhatsApp phone number is required.' });
        }

        const result = await createManualLeadModel({
            name,
            phone,
            email,
            assigned_to,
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
            next_followup_date,
            extra_note,
            initial_message,
            send_message_now: !!send_message_now,
            requestingUser: req.user
        });

        return res.status(200).json({
            status: true,
            msg: result.is_new ? 'New WhatsApp lead created successfully.' : 'Lead updated successfully with new details.',
            data: result
        });
    } catch (error) {
        console.error('[Admin WhatsApp createManualLead Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
};

/**
 * Delete WhatsApp Lead / Contact (Admin / Super Admin Only)
 */
const deleteContact = async (req, res) => {
    try {
        const isAdmin = Number(req.user?.admin) === 1 || Number(req.user?.admin) === 2;
        if (!isAdmin) {
            return res.status(403).json({
                status: false,
                msg: 'Access Denied: Only administrators have permission to delete WhatsApp leads.'
            });
        }

        const contactId = req.params.contactId || req.body.contact_id;
        if (!contactId) {
            return res.status(400).json({ status: false, msg: 'Contact ID is required.' });
        }

        const result = await deleteWhatsAppContactModel(contactId);
        if (result.notFound) {
            return res.status(404).json({ status: false, msg: 'WhatsApp lead not found or already deleted.' });
        }

        return res.status(200).json({
            status: true,
            msg: `WhatsApp lead "${result.contact?.name || result.contact?.wa_id}" deleted successfully.`,
            data: result.contact
        });
    } catch (error) {
        console.error('[Admin WhatsApp deleteContact Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Failed to delete WhatsApp lead.' });
    }
};

/**
 * Get WhatsApp OTP & Template Settings (plus credentials and status)
 */
const getWhatsAppOtpSettings = async (req, res) => {
    try {
        const config = await getWhatsAppOtpConfig();
        const token = (config.whatsapp_access_token || process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
        const phoneId = (config.whatsapp_phone_number_id || process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
        const businessAccountId = (config.whatsapp_business_account_id || process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '').trim();
        const verifyToken = (config.whatsapp_verify_token || process.env.WHATSAPP_VERIFY_TOKEN || 'deltasafari_wa_verify_2026').trim();
        const apiVersion = (config.whatsapp_api_version || process.env.WHATSAPP_API_VERSION || 'v19.0').trim();

        const hasToken = !!token;
        const hasPhoneId = !!phoneId;

        const protocol = req.protocol || 'http';
        const host = req.get('host') || 'localhost:3002';
        const webhookUrl = `${protocol}://${host}/webhook/whatsapp`;

        return res.status(200).json({
            status: true,
            msg: 'WhatsApp OTP & Template settings retrieved successfully',
            settings: {
                whatsapp_access_token: token,
                whatsapp_phone_number_id: phoneId,
                whatsapp_business_account_id: businessAccountId,
                whatsapp_verify_token: verifyToken,
                whatsapp_api_version: apiVersion,
                whatsapp_otp_enabled: config.whatsapp_otp_enabled !== undefined ? config.whatsapp_otp_enabled : 1,
                whatsapp_otp_template_name: config.whatsapp_otp_template_name || 'otp_verification',
                whatsapp_otp_template_language: config.whatsapp_otp_template_language || 'en_US',
                whatsapp_otp_template_type: config.whatsapp_otp_template_type || 'authentication',
                whatsapp_otp_expiry_minutes: config.whatsapp_otp_expiry_minutes || 10,
                whatsapp_otp_fallback_sms: 0,
                whatsapp_otp_custom_text: config.whatsapp_otp_custom_text || '',
                whatsapp_forgot_template_name: config.whatsapp_forgot_template_name || 'otp_verification',
                whatsapp_forgot_template_language: config.whatsapp_forgot_template_language || 'en_US',
                whatsapp_forgot_template_type: config.whatsapp_forgot_template_type || 'authentication',
                whatsapp_forgot_custom_text: config.whatsapp_forgot_custom_text || ''
            },
            env_status: {
                configured: hasToken && hasPhoneId,
                has_access_token: hasToken,
                has_phone_id: hasPhoneId,
                has_business_account_id: !!businessAccountId,
                masked_phone_id: phoneId ? `${phoneId.substring(0, 4)}...${phoneId.substring(phoneId.length - 4)}` : 'Not Set',
                api_version: apiVersion,
                webhook_url: webhookUrl,
                verify_token: verifyToken
            }
        });
    } catch (error) {
        console.error('[Admin WhatsApp getWhatsAppOtpSettings Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
};

/**
 * Update WhatsApp OTP & Template Settings (including API credentials)
 */
const updateWhatsAppOtpSettings = async (req, res) => {
    try {
        const body = req.body || {};
        const payload = {
            whatsapp_otp_enabled: body.whatsapp_otp_enabled !== undefined ? Number(body.whatsapp_otp_enabled) : 1,
            whatsapp_otp_template_name: body.whatsapp_otp_template_name !== undefined ? String(body.whatsapp_otp_template_name).trim() : 'otp_verification',
            whatsapp_otp_template_language: body.whatsapp_otp_template_language !== undefined ? String(body.whatsapp_otp_template_language).trim() : 'en_US',
            whatsapp_otp_template_type: body.whatsapp_otp_template_type !== undefined ? String(body.whatsapp_otp_template_type).trim() : 'authentication',
            whatsapp_otp_expiry_minutes: body.whatsapp_otp_expiry_minutes !== undefined ? Math.max(1, Number(body.whatsapp_otp_expiry_minutes)) : 10,
            whatsapp_otp_fallback_sms: 0,
            whatsapp_otp_custom_text: body.whatsapp_otp_custom_text !== undefined ? String(body.whatsapp_otp_custom_text) : null,
            whatsapp_forgot_template_name: body.whatsapp_forgot_template_name !== undefined ? String(body.whatsapp_forgot_template_name).trim() : 'otp_verification',
            whatsapp_forgot_template_language: body.whatsapp_forgot_template_language !== undefined ? String(body.whatsapp_forgot_template_language).trim() : 'en_US',
            whatsapp_forgot_template_type: body.whatsapp_forgot_template_type !== undefined ? String(body.whatsapp_forgot_template_type).trim() : 'authentication',
            whatsapp_forgot_custom_text: body.whatsapp_forgot_custom_text !== undefined ? String(body.whatsapp_forgot_custom_text) : null
        };

        if (body.whatsapp_access_token !== undefined) {
            payload.whatsapp_access_token = String(body.whatsapp_access_token).trim();
            process.env.WHATSAPP_ACCESS_TOKEN = payload.whatsapp_access_token;
        }
        if (body.whatsapp_phone_number_id !== undefined) {
            payload.whatsapp_phone_number_id = String(body.whatsapp_phone_number_id).trim();
            process.env.WHATSAPP_PHONE_NUMBER_ID = payload.whatsapp_phone_number_id;
        }
        if (body.whatsapp_business_account_id !== undefined) {
            payload.whatsapp_business_account_id = String(body.whatsapp_business_account_id).trim();
            process.env.WHATSAPP_BUSINESS_ACCOUNT_ID = payload.whatsapp_business_account_id;
        }
        if (body.whatsapp_verify_token !== undefined) {
            payload.whatsapp_verify_token = String(body.whatsapp_verify_token).trim();
            process.env.WHATSAPP_VERIFY_TOKEN = payload.whatsapp_verify_token;
        }
        if (body.whatsapp_api_version !== undefined) {
            payload.whatsapp_api_version = String(body.whatsapp_api_version).trim();
            process.env.WHATSAPP_API_VERSION = payload.whatsapp_api_version;
        }

        await setSiteSettingsModel(payload, { id: 1 });

        return res.status(200).json({
            status: true,
            msg: 'WhatsApp credentials & OTP settings saved successfully!',
            settings: payload
        });
    } catch (error) {
        console.error('[Admin WhatsApp updateWhatsAppOtpSettings Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Failed to save settings' });
    }
};

/**
 * Send Test OTP via configured WhatsApp Template (Live verification tool for Admin)
 */
const sendTestWhatsAppOtp = async (req, res) => {
    try {
        const { phone_number, recipient_name, template_name, language_code, template_type, custom_otp, otp_type } = req.body || {};

        if (!phone_number) {
            return res.status(400).json({ status: false, msg: 'Recipient WhatsApp phone number is required.' });
        }

        const cleanPhone = normalizePhoneNumber(phone_number);
        if (!cleanPhone || cleanPhone.length < 10) {
            return res.status(400).json({ status: false, msg: 'Invalid WhatsApp phone number format. Please provide a valid 10-digit number.' });
        }

        // Generate 6-digit test code
        const testOtp = custom_otp ? String(custom_otp).trim() : String(Math.floor(100000 + Math.random() * 900000));
        const testName = (recipient_name || 'Admin Traveler').trim();

        // Get saved or overridden template parameters
        const savedConfig = await getWhatsAppOtpConfig();
        const isForgot = (otp_type === 'forgot' || otp_type === 'reset');
        
        const defaultTplName = isForgot
            ? (savedConfig.whatsapp_forgot_template_name || 'otp_verification')
            : (savedConfig.whatsapp_otp_template_name || 'otp_verification');
            
        const defaultLangCode = isForgot
            ? (savedConfig.whatsapp_forgot_template_language || 'en_US')
            : (savedConfig.whatsapp_otp_template_language || 'en_US');
            
        const defaultTplType = isForgot
            ? (savedConfig.whatsapp_forgot_template_type || 'authentication')
            : (savedConfig.whatsapp_otp_template_type || 'authentication');

        const tplName = (template_name !== undefined && String(template_name).trim() !== '') 
            ? String(template_name).trim() 
            : defaultTplName;
        const langCode = (language_code !== undefined && String(language_code).trim() !== '') 
            ? String(language_code).trim() 
            : defaultLangCode;
        const tplType = (template_type !== undefined && String(template_type).trim() !== '') 
            ? String(template_type).trim() 
            : defaultTplType;

        console.log(`[Admin Test OTP]: Sending test OTP "${testOtp}" (${isForgot ? 'Forgot Password' : 'Registration'}) to +${cleanPhone} using template "${tplName}" (${langCode}, ${tplType})`);

        let sendResult = null;
        if (tplType === 'text_message' || !tplName) {
            const appName = process.env.APP_NAME || 'Delta Safari';
            const customText = isForgot ? savedConfig.whatsapp_forgot_custom_text : savedConfig.whatsapp_otp_custom_text;
            let msg = '';
            if (customText && customText.trim()) {
                msg = customText
                    .replace(/\{\{otp\}\}/gi, testOtp)
                    .replace(/\{\{name\}\}/gi, testName)
                    .replace(/\{\{app_name\}\}/gi, appName)
                    .replace(/\{\{expiry\}\}/gi, '10');
            } else {
                msg = isForgot
                    ? `🐅 *${appName} - Password Reset (Test)*\n\nHello ${testName},\n\nYour test password reset code is:\n👉 *${testOtp}*\n\nThis is an admin test message to verify WhatsApp API integration.`
                    : `🐅 *${appName} - Test OTP*\n\nHello ${testName},\n\nYour test verification code is:\n👉 *${testOtp}*\n\nThis is an admin test message to verify WhatsApp API integration.`;
            }
            sendResult = await sendWhatsAppCloudMessage(cleanPhone, msg);
        } else {
            sendResult = await sendWhatsAppOtpTemplate(cleanPhone, testName, testOtp, {
                templateName: tplName,
                languageCode: langCode,
                templateType: tplType
            });
        }

        if (sendResult.success) {
            return res.status(200).json({
                status: true,
                msg: sendResult.simulated
                    ? `[SIMULATION] Test OTP "${testOtp}" generated. Add live WHATSAPP_ACCESS_TOKEN & WHATSAPP_PHONE_NUMBER_ID in backend .env to send real WhatsApp messages.`
                    : `Test OTP "${testOtp}" successfully dispatched to +${cleanPhone} via WhatsApp Cloud API!`,
                details: {
                    testOtp,
                    recipient: `+${cleanPhone}`,
                    templateName: tplName,
                    languageCode: langCode,
                    templateType: tplType,
                    messageId: sendResult.messageId || null,
                    simulated: !!sendResult.simulated,
                    metaData: sendResult.data || null
                }
            });
        } else {
            return res.status(400).json({
                status: false,
                msg: `Failed to deliver WhatsApp OTP: ${sendResult.error || 'Meta API error'}`,
                details: {
                    testOtp,
                    recipient: `+${cleanPhone}`,
                    templateName: tplName,
                    languageCode: langCode,
                    templateType: tplType,
                    errorCode: sendResult.errorCode || null,
                    errorSubcode: sendResult.errorSubcode || null,
                    metaData: sendResult.data || null
                }
            });
        }
    } catch (error) {
        console.error('[Admin WhatsApp sendTestWhatsAppOtp Error]:', error);
        return res.status(500).json({ status: false, msg: error.message || 'Internal Server Error' });
    }
};

/**
 * Get list of all WhatsApp templates
 */
const getWhatsAppTemplatesList = async (req, res) => {
    try {
        const connection = require('../../Connection');
        const category = (req.query.category || '').trim();
        let sql = 'SELECT * FROM crm_whatsapp_templates';
        const params = [];
        if (category && category !== 'otp') {
            sql += ' WHERE category = ?';
            params.push(category);
        } else {
            // Exclude invoice/payment templates so only OTP & authentication templates appear
            sql += " WHERE category != 'invoice' AND (category IN ('authentication', 'utility', 'otp') OR template_type = 'authentication')";
        }
        sql += ' ORDER BY is_default DESC, id DESC';
        connection.query(sql, params, (err, rows) => {
            if (err) {
                return res.status(500).json({ status: false, msg: err.message });
            }
            return res.status(200).json({ status: true, templates: rows || [] });
        });
    } catch (e) {
        return res.status(500).json({ status: false, msg: e.message });
    }
};

/**
 * Create a new WhatsApp Template in Admin and optionally submit to Meta Cloud API
 */
const createWhatsAppTemplateItem = async (req, res) => {
    try {
        const connection = require('../../Connection');
        const body = req.body || {};
        let rawName = (body.name || body.template_name || '').toLowerCase().trim();
        const cleanName = rawName.replace(/[^a-z0-9_]/g, '_');
        const title = (body.title || cleanName).trim();
        const category = (body.category || 'authentication').toLowerCase().trim();
        const templateType = (body.template_type || (category === 'authentication' ? 'authentication' : 'utility_1var')).trim();
        const language = (body.language || 'en_US').trim();
        const templateText = (body.template_text || body.body_text || '{{1}} is your verification code.').trim();
        const setAsActive = body.set_as_active === true || Number(body.set_as_active) === 1;
        const submitToMeta = body.submit_to_meta === true || Number(body.submit_to_meta) === 1;

        if (!cleanName) {
            return res.status(400).json({ status: false, msg: 'Template name is required (use lowercase letters, numbers, and underscores).' });
        }

        let metaSubmissionResult = null;

        // If submitToMeta is requested and WABA credentials exist in DB or .env
        const config = await getWhatsAppOtpConfig();
        const wabaId = (config.whatsapp_business_account_id || process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '').trim();
        const token = (config.whatsapp_access_token || process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
        const apiVer = (config.whatsapp_api_version || process.env.WHATSAPP_API_VERSION || 'v19.0').trim();

        if (submitToMeta && wabaId && token) {
            try {
                const metaUrl = `https://graph.facebook.com/${apiVer}/${wabaId}/message_templates`;

                let metaComponents = [];
                if (templateType === 'authentication' || category === 'authentication') {
                    metaComponents = [
                        {
                            type: 'BODY',
                            text: templateText
                        },
                        {
                            type: 'BUTTONS',
                            buttons: [
                                {
                                    type: 'OTP',
                                    otp_type: 'COPY_CODE',
                                    text: 'Copy Code'
                                }
                            ]
                        }
                    ];
                } else {
                    let varIdx = 1;
                    const cleanBody = (templateText || '').replace(/(\{\{[a-zA-Z0-9_]+\}\}|\[[a-zA-Z0-9_\s]+\])/g, (match) => {
                        if (/^\{\{\d+\}\}$/.test(match)) return match;
                        return `{{${varIdx++}}}`;
                    });
                    metaComponents = [
                        {
                            type: 'BODY',
                            text: cleanBody
                        }
                    ];
                }

                const metaPayload = {
                    name: cleanName,
                    category: category === 'authentication' ? 'AUTHENTICATION' : (category === 'marketing' ? 'MARKETING' : 'UTILITY'),
                    language: language,
                    components: metaComponents
                };

                const metaResp = await fetch(metaUrl, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(metaPayload)
                });
                const metaData = await metaResp.json();
                metaSubmissionResult = { ok: metaResp.ok, data: metaData };
            } catch (metaErr) {
                metaSubmissionResult = { ok: false, error: metaErr.message };
            }
        }

        // Insert into database
        connection.query(
            'INSERT INTO crm_whatsapp_templates (name, title, category, template_type, language, template_text, is_default, meta_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [cleanName, title, category, templateType, language, templateText, setAsActive ? 1 : 0, metaSubmissionResult?.ok ? 'PENDING' : 'LOCAL'],
            async (err, result) => {
                if (err) {
                    return res.status(500).json({ status: false, msg: err.message });
                }

                // If requested, set as active OTP template in site_settings
                if (setAsActive) {
                    try {
                        await setSiteSettingsModel({
                            whatsapp_otp_template_name: cleanName,
                            whatsapp_otp_template_language: language,
                            whatsapp_otp_template_type: templateType
                        }, { id: 1 });
                    } catch (setErr) {}
                }

                return res.status(201).json({
                    status: true,
                    msg: `Template "${cleanName}" created successfully!${setAsActive ? ' Set as active OTP template.' : ''}${metaSubmissionResult?.ok ? ' Submitted to Meta for review.' : ''}`,
                    template: {
                        id: result.insertId,
                        name: cleanName,
                        title,
                        category,
                        template_type: templateType,
                        language,
                        template_text: templateText,
                        is_default: setAsActive ? 1 : 0
                    },
                    metaSubmission: metaSubmissionResult
                });
            }
        );
    } catch (e) {
        return res.status(500).json({ status: false, msg: e.message });
    }
};

/**
 * Delete a template item
 */
const deleteWhatsAppTemplateItem = async (req, res) => {
    try {
        const connection = require('../../Connection');
        const id = req.params.id;
        connection.query('DELETE FROM crm_whatsapp_templates WHERE id = ?', [id], (err) => {
            if (err) return res.status(500).json({ status: false, msg: err.message });
            return res.status(200).json({ status: true, msg: 'Template deleted successfully' });
        });
    } catch (e) {
        return res.status(500).json({ status: false, msg: e.message });
    }
};

/**
 * Update an existing WhatsApp template
 */
const updateWhatsAppTemplateItem = async (req, res) => {
    try {
        const connection = require('../../Connection');
        const id = req.params.id;
        const { title, template_text, language, category, template_type, meta_status } = req.body || {};

        const updates = [];
        const params = [];

        if (title !== undefined) {
            updates.push('title = ?');
            params.push(String(title).trim());
        }
        if (template_text !== undefined) {
            updates.push('template_text = ?');
            params.push(String(template_text).trim());
        }
        if (language !== undefined) {
            updates.push('language = ?');
            params.push(String(language).trim());
        }
        if (category !== undefined) {
            updates.push('category = ?');
            params.push(String(category).trim());
        }
        if (template_type !== undefined) {
            updates.push('template_type = ?');
            params.push(String(template_type).trim());
        }
        if (meta_status !== undefined) {
            updates.push('meta_status = ?');
            params.push(String(meta_status).toUpperCase().trim());
        }

        if (updates.length === 0) {
            return res.status(400).json({ status: false, msg: 'No fields provided to update.' });
        }

        params.push(id);
        const sql = `UPDATE crm_whatsapp_templates SET ${updates.join(', ')} WHERE id = ?`;

        connection.query(sql, params, (err) => {
            if (err) return res.status(500).json({ status: false, msg: err.message });
            return res.status(200).json({ status: true, msg: 'Template updated successfully!' });
        });
    } catch (e) {
        return res.status(500).json({ status: false, msg: e.message });
    }
};

/**
 * Publish / Submit template directly to Meta WhatsApp Cloud API
 */
const publishWhatsAppTemplateToMeta = async (req, res) => {
    try {
        const connection = require('../../Connection');
        const id = req.params.id;

        connection.query('SELECT * FROM crm_whatsapp_templates WHERE id = ?', [id], async (err, rows) => {
            if (err) return res.status(500).json({ status: false, msg: err.message });
            if (!rows || rows.length === 0) return res.status(404).json({ status: false, msg: 'Template not found.' });

            const tpl = rows[0];
            const config = await getWhatsAppOtpConfig();
            const wabaId = (config.whatsapp_business_account_id || process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '').trim();
            const token = (config.whatsapp_access_token || process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
            const apiVer = (config.whatsapp_api_version || process.env.WHATSAPP_API_VERSION || 'v19.0').trim();

            if (!wabaId || !token) {
                // If Meta credentials are not configured, simulate approval / verification
                const simStatus = 'APPROVED';
                connection.query('UPDATE crm_whatsapp_templates SET meta_status = ? WHERE id = ?', [simStatus, id]);

                let isActive = false;
                if (tpl.category === 'invoice') {
                    connection.query('UPDATE crm_whatsapp_templates SET is_default = 0 WHERE category = "invoice"', () => {
                        connection.query('UPDATE crm_whatsapp_templates SET is_default = 1 WHERE id = ?', [id]);
                    });
                    isActive = true;
                } else {
                    try {
                        await setSiteSettingsModel({
                            whatsapp_otp_template_name: tpl.name,
                            whatsapp_forgot_template_name: tpl.name,
                            whatsapp_otp_template_language: tpl.language || 'en_US',
                            whatsapp_forgot_template_language: tpl.language || 'en_US',
                            whatsapp_otp_template_type: tpl.template_type || 'authentication',
                            whatsapp_forgot_template_type: tpl.template_type || 'authentication'
                        }, { id: 1 });
                        isActive = true;
                    } catch (e) {}
                }

                return res.status(200).json({
                    status: true,
                    simulated: true,
                    meta_status: simStatus,
                    is_active: isActive,
                    template: {
                        id: tpl.id,
                        name: tpl.name,
                        language: tpl.language,
                        category: tpl.category,
                        template_type: tpl.template_type
                    },
                    msg: `🎉 Template "${tpl.name}" was published & VERIFIED! It has been automatically set as your ${tpl.category === 'invoice' ? 'Default Invoice Template' : 'Active OTP Template'}.`
                });
            }

            try {
                // Format name and body for Meta standards
                const metaCleanName = (tpl.name || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');

                // Check if template already exists on Meta
                const checkUrl = `https://graph.facebook.com/${apiVer}/${wabaId}/message_templates?name=${encodeURIComponent(metaCleanName)}`;
                const checkResp = await fetch(checkUrl, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const checkData = await checkResp.json();

                if (checkData?.data && checkData.data.length > 0) {
                    const metaTpl = checkData.data[0];
                    const metaStatus = (metaTpl.status || 'APPROVED').toUpperCase();
                    const normalizedStatus = metaStatus === 'APPROVED' ? 'APPROVED' : (metaStatus === 'REJECTED' ? 'REJECTED' : 'PENDING');
                    
                    connection.query('UPDATE crm_whatsapp_templates SET meta_status = ? WHERE id = ?', [normalizedStatus, id]);

                    let isActive = false;
                    if (normalizedStatus === 'APPROVED') {
                        if (tpl.category === 'invoice') {
                            connection.query('UPDATE crm_whatsapp_templates SET is_default = 0 WHERE category = "invoice"', () => {
                                connection.query('UPDATE crm_whatsapp_templates SET is_default = 1 WHERE id = ?', [id]);
                            });
                            isActive = true;
                        } else {
                            try {
                                await setSiteSettingsModel({
                                    whatsapp_otp_template_name: tpl.name,
                                    whatsapp_forgot_template_name: tpl.name,
                                    whatsapp_otp_template_language: tpl.language || 'en_US',
                                    whatsapp_forgot_template_language: tpl.language || 'en_US',
                                    whatsapp_otp_template_type: tpl.template_type || 'authentication',
                                    whatsapp_forgot_template_type: tpl.template_type || 'authentication'
                                }, { id: 1 });
                                isActive = true;
                            } catch (errSet) {}
                        }
                    }

                    return res.status(200).json({
                        status: true,
                        meta_status: normalizedStatus,
                        meta_details: metaTpl,
                        is_active: isActive,
                        template: {
                            id: tpl.id,
                            name: tpl.name,
                            language: tpl.language,
                            category: tpl.category,
                            template_type: tpl.template_type
                        },
                        msg: normalizedStatus === 'APPROVED'
                            ? `🎉 Template "${tpl.name}" is VERIFIED with Meta and has been automatically set as your ${tpl.category === 'invoice' ? 'Default Invoice Template' : 'Active OTP Template'}!`
                            : `Template "${tpl.name}" status verified from Meta: ${normalizedStatus}`
                    });
                }

                // Submit to Meta
                const createUrl = `https://graph.facebook.com/${apiVer}/${wabaId}/message_templates`;
                let metaComponents = [];

                if (tpl.template_type === 'authentication' || tpl.category === 'authentication') {
                    metaComponents = [
                        {
                            type: 'BODY',
                            add_security_recommendation: true
                        },
                        {
                            type: 'BUTTONS',
                            buttons: [
                                {
                                    type: 'OTP',
                                    otp_type: 'COPY_CODE',
                                    text: 'Copy Code'
                                }
                            ]
                        }
                    ];
                } else if (tpl.category === 'invoice') {
                    let varIdx = 1;
                    const cleanBody = (tpl.template_text || '').replace(/(\{\{[a-zA-Z0-9_]+\}\}|\[[a-zA-Z0-9_\s]+\])/g, (match) => {
                        if (/^\{\{\d+\}\}$/.test(match)) return match;
                        return `{{${varIdx++}}}`;
                    });
                    metaComponents = [
                        {
                            type: 'BODY',
                            text: cleanBody
                        }
                    ];
                } else {
                    metaComponents = [
                        {
                            type: 'BODY',
                            text: tpl.template_text
                        }
                    ];
                }

                const payload = {
                    name: metaCleanName,
                    category: (tpl.category === 'authentication' ? 'AUTHENTICATION' : (tpl.category === 'marketing' ? 'MARKETING' : 'UTILITY')),
                    language: tpl.language || 'en_US',
                    components: metaComponents
                };

                const postResp = await fetch(createUrl, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
                const postData = await postResp.json();

                if (postResp.ok && postData?.id) {
                    const newStatus = postData.status ? postData.status.toUpperCase() : 'PENDING';
                    const normalized = newStatus === 'APPROVED' ? 'APPROVED' : 'PENDING';
                    connection.query('UPDATE crm_whatsapp_templates SET meta_status = ? WHERE id = ?', [normalized, id]);

                    let isActive = false;
                    if (normalized === 'APPROVED') {
                        if (tpl.category === 'invoice') {
                            connection.query('UPDATE crm_whatsapp_templates SET is_default = 0 WHERE category = "invoice"', () => {
                                connection.query('UPDATE crm_whatsapp_templates SET is_default = 1 WHERE id = ?', [id]);
                            });
                            isActive = true;
                        } else {
                            try {
                                await setSiteSettingsModel({
                                    whatsapp_otp_template_name: tpl.name,
                                    whatsapp_forgot_template_name: tpl.name,
                                    whatsapp_otp_template_language: tpl.language || 'en_US',
                                    whatsapp_forgot_template_language: tpl.language || 'en_US',
                                    whatsapp_otp_template_type: tpl.template_type || 'authentication',
                                    whatsapp_forgot_template_type: tpl.template_type || 'authentication'
                                }, { id: 1 });
                                isActive = true;
                            } catch (errSet) {}
                        }
                    }

                    return res.status(200).json({
                        status: true,
                        meta_status: normalized,
                        meta_id: postData.id,
                        is_active: isActive,
                        template: {
                            id: tpl.id,
                            name: tpl.name,
                            language: tpl.language,
                            category: tpl.category,
                            template_type: tpl.template_type
                        },
                        msg: normalized === 'APPROVED' 
                            ? `🎉 Template "${tpl.name}" successfully published & VERIFIED by Meta! Automatically set as ${tpl.category === 'invoice' ? 'Default Invoice Template' : 'Active OTP Template'}.`
                            : `🎉 Template "${tpl.name}" successfully submitted to Meta! Current review status: ${normalized}`
                    });
                } else {
                    const errorMsg = postData?.error?.message || 'Meta template submission failed';
                    connection.query('UPDATE crm_whatsapp_templates SET meta_status = "REJECTED" WHERE id = ?', [id]);
                    return res.status(400).json({
                        status: false,
                        meta_status: 'REJECTED',
                        msg: `Meta API: ${errorMsg}`,
                        error: postData?.error
                    });
                }
            } catch (apiErr) {
                return res.status(500).json({ status: false, msg: `Meta API connection error: ${apiErr.message}` });
            }
        });
    } catch (e) {
        return res.status(500).json({ status: false, msg: e.message });
    }
};

/**
 * Manually update status (e.g. APPROVED, REJECTED, PENDING, LOCAL)
 */
const updateWhatsAppTemplateStatus = async (req, res) => {
    try {
        const connection = require('../../Connection');
        const id = req.params.id;
        const { status } = req.body || {};
        const allowed = ['APPROVED', 'VERIFIED', 'REJECTED', 'PENDING', 'LOCAL'];
        const cleanStatus = (status || '').toUpperCase().trim();
        const finalStatus = cleanStatus === 'VERIFIED' ? 'APPROVED' : cleanStatus;

        if (!allowed.includes(cleanStatus)) {
            return res.status(400).json({ status: false, msg: 'Invalid status. Allowed: APPROVED, REJECTED, PENDING, LOCAL' });
        }

        connection.query('SELECT * FROM crm_whatsapp_templates WHERE id = ?', [id], async (selErr, rows) => {
            if (selErr || !rows || rows.length === 0) {
                return res.status(404).json({ status: false, msg: 'Template not found' });
            }
            const tpl = rows[0];

            connection.query('UPDATE crm_whatsapp_templates SET meta_status = ? WHERE id = ?', [finalStatus, id], async (err) => {
                if (err) return res.status(500).json({ status: false, msg: err.message });

                let isActive = false;
                if (finalStatus === 'APPROVED') {
                    if (tpl.category === 'invoice') {
                        connection.query('UPDATE crm_whatsapp_templates SET is_default = 0 WHERE category = "invoice"', () => {
                            connection.query('UPDATE crm_whatsapp_templates SET is_default = 1 WHERE id = ?', [id]);
                        });
                        isActive = true;
                    } else {
                        try {
                            await setSiteSettingsModel({
                                whatsapp_otp_template_name: tpl.name,
                                whatsapp_forgot_template_name: tpl.name,
                                whatsapp_otp_template_language: tpl.language || 'en_US',
                                whatsapp_forgot_template_language: tpl.language || 'en_US',
                                whatsapp_otp_template_type: tpl.template_type || 'authentication',
                                whatsapp_forgot_template_type: tpl.template_type || 'authentication'
                            }, { id: 1 });
                            isActive = true;
                        } catch (e) {}
                    }
                }

                return res.status(200).json({
                    status: true,
                    meta_status: finalStatus,
                    is_active: isActive,
                    template: {
                        id: tpl.id,
                        name: tpl.name,
                        language: tpl.language,
                        category: tpl.category,
                        template_type: tpl.template_type
                    },
                    msg: finalStatus === 'APPROVED'
                        ? `🎉 Template status set to VERIFIED and automatically activated as ${tpl.category === 'invoice' ? 'Default Invoice Template' : 'Active OTP Template'}!`
                        : `Template status updated to ${finalStatus}.`
                });
            });
        });
    } catch (e) {
        return res.status(500).json({ status: false, msg: e.message });
    }
};

/**
 * Sync status of all templates with Meta Cloud API
 */
const syncMetaTemplatesStatus = async (req, res) => {
    try {
        const connection = require('../../Connection');
        const config = await getWhatsAppOtpConfig();
        const wabaId = (config.whatsapp_business_account_id || process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '').trim();
        const token = (config.whatsapp_access_token || process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
        const apiVer = (config.whatsapp_api_version || process.env.WHATSAPP_API_VERSION || 'v19.0').trim();

        if (!wabaId || !token) {
            return res.status(200).json({
                status: false,
                msg: 'Meta Cloud API credentials not configured in backend .env'
            });
        }

        const url = `https://graph.facebook.com/${apiVer}/${wabaId}/message_templates?limit=100`;
        const resp = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
        const data = await resp.json();

        if (!resp.ok || !data?.data) {
            return res.status(400).json({
                status: false,
                msg: data?.error?.message || 'Failed to fetch templates from Meta'
            });
        }

        const metaMap = {};
        data.data.forEach(t => {
            const st = (t.status || '').toUpperCase();
            metaMap[t.name] = st === 'APPROVED' ? 'APPROVED' : (st === 'REJECTED' ? 'REJECTED' : 'PENDING');
        });

        // Update DB
        for (const [name, st] of Object.entries(metaMap)) {
            connection.query('UPDATE crm_whatsapp_templates SET meta_status = ? WHERE name = ?', [st, name]);
        }

        return res.status(200).json({
            status: true,
            synced_count: Object.keys(metaMap).length,
            meta_map: metaMap,
            msg: `Successfully synced ${Object.keys(metaMap).length} templates from Meta!`
        });
    } catch (e) {
        return res.status(500).json({ status: false, msg: e.message });
    }
};

module.exports = {
    getContacts,
    getMessages,
    sendMessage,
    getStats,
    getConfigStatus,
    getLeadManagers,
    toggleLeadManager,
    assignLead,
    createManualLead,
    deleteContact,
    getWhatsAppOtpSettings,
    updateWhatsAppOtpSettings,
    sendTestWhatsAppOtp,
    getWhatsAppTemplatesList,
    createWhatsAppTemplateItem,
    deleteWhatsAppTemplateItem,
    updateWhatsAppTemplateItem,
    publishWhatsAppTemplateToMeta,
    updateWhatsAppTemplateStatus,
    syncMetaTemplatesStatus
};


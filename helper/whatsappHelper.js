const dotenv = require('dotenv');
dotenv.config();

const WHATSAPP_API_VERSION = process.env.WHATSAPP_API_VERSION || 'v19.0';
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || '';
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || '';

/**
 * Clean phone number to standard digits format
 * @param {string} phone 
 * @returns {string}
 */
const normalizePhoneNumber = (phone) => {
    if (!phone) return '';
    let digits = String(phone).replace(/[^0-9]/g, '');
    if (digits.length === 10) {
        digits = '91' + digits; // Default India Country Code
    }
    return digits;
};

/**
 * Send an outbound text message via WhatsApp Business Cloud API (with CRM sync)
 * @param {string} toPhoneNumber - Destination phone number
 * @param {string} textMessage - Message content
 * @returns {Promise<{success: boolean, messageId?: string, error?: any}>}
 */
const sendWhatsAppCloudMessage = async (toPhoneNumber, textMessage) => {
    try {
        const config = await getWhatsAppOtpConfig();
        const token = (config.whatsapp_access_token || process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
        const phoneId = (config.whatsapp_phone_number_id || process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
        const apiVersion = (config.whatsapp_api_version || process.env.WHATSAPP_API_VERSION || 'v19.0').trim();
        const cleanRecipient = normalizePhoneNumber(toPhoneNumber);

        if (!cleanRecipient) {
            return { success: false, error: 'Recipient phone number is invalid' };
        }

        console.log(`[WhatsApp Outbound] Sending to +${cleanRecipient}: ${textMessage.replace(/\n/g, ' ').substring(0, 100)}...`);

        let sendResult = { success: false };

        // 1. Try Meta WhatsApp Cloud API if configured
        if (token && phoneId) {
            try {
                const url = `https://graph.facebook.com/${apiVersion}/${phoneId}/messages`;
                const payload = {
                    messaging_product: "whatsapp",
                    recipient_type: "individual",
                    to: cleanRecipient,
                    type: "text",
                    text: {
                        preview_url: false,
                        body: textMessage
                    }
                };

                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                const data = await response.json();
                if (response.ok && data?.messages && data.messages.length > 0) {
                    sendResult = {
                        success: true,
                        messageId: data.messages[0].id,
                        data
                    };
                } else {
                    const errObj = data?.error || {};
                    const errMsg = errObj.message || (typeof data === 'string' ? data : JSON.stringify(data));
                    const errCode = errObj.code;
                    console.warn(`[WhatsApp Cloud API Warning - Error ${errCode}]:`, errMsg);
                    sendResult = {
                        success: false,
                        error: errMsg,
                        code: errCode,
                        is_24hr_policy: errCode === 131047,
                        data
                    };
                }
            } catch (metaErr) {
                console.warn("[WhatsApp Cloud API Fetch Error]:", metaErr.message);
                sendResult = {
                    success: false,
                    error: metaErr.message
                };
            }
        }

        // 2. In development / testing mode without live tokens, simulate and mark success
        if (!sendResult.success && (!token || !phoneId)) {
            sendResult = {
                success: true,
                simulated: true,
                messageId: `wa_local_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
            };
        }

        // 4. Asynchronously sync to CRM WhatsApp Hub tables
        try {
            const { upsertWhatsAppContact, saveWhatsAppOutgoingMessage } = require('../model/admin/whatsappModel');
            upsertWhatsAppContact(cleanRecipient, `Traveler +${cleanRecipient}`)
                .then((contact) => {
                    if (contact?.id) {
                        saveWhatsAppOutgoingMessage({
                            contactId: contact.id,
                            messageId: sendResult.messageId || null,
                            messageText: textMessage
                        }).catch(() => {});
                    }
                })
                .catch(() => {});
        } catch (crmSyncErr) {
            // Non-blocking CRM sync
        }

        return sendResult;
    } catch (error) {
        console.error("[WhatsApp Helper Exception]:", error);
        return {
            success: false,
            error: error.message || "Internal error sending WhatsApp message"
        };
    }
};

/**
 * Send an approved Meta WhatsApp Business Cloud API Template Message
 * @param {string} toPhoneNumber - Destination phone number
 * @param {string} templateName - Template name registered on Meta (e.g. 'safari_invoice_payment', 'safari_payment_link', 'confirm_booking')
 * @param {Array<string|number>} bodyParameters - Array of positional values for {{1}}, {{2}}, etc.
 * @param {object} options - Optional languageCode ('en_US'), headerParams, buttons
 * @returns {Promise<{success: boolean, messageId?: string, error?: string, simulated?: boolean, data?: any}>}
 */
const sendWhatsAppTemplateMessage = async (toPhoneNumber, templateName, bodyParameters = [], options = {}) => {
    try {
        const config = await getWhatsAppOtpConfig();
        const token = (options.token || config.whatsapp_access_token || process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
        const phoneId = (options.phoneId || config.whatsapp_phone_number_id || process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
        const apiVersion = (options.apiVersion || config.whatsapp_api_version || process.env.WHATSAPP_API_VERSION || 'v19.0').trim();
        const languageCode = (options.languageCode || 'en_US').trim();
        const cleanRecipient = normalizePhoneNumber(toPhoneNumber);

        if (!cleanRecipient) {
            return { success: false, error: 'Recipient phone number is invalid' };
        }

        console.log(`[WhatsApp Template Outbound] Sending template "${templateName}" to +${cleanRecipient}`);

        let sendResult = { success: false };

        if (token && phoneId) {
            try {
                const url = `https://graph.facebook.com/${apiVersion}/${phoneId}/messages`;
                const components = [];
                if (Array.isArray(bodyParameters) && bodyParameters.length > 0) {
                    components.push({
                        type: "body",
                        parameters: bodyParameters.map(p => ({
                            type: "text",
                            text: String(p !== undefined && p !== null ? p : '')
                        }))
                    });
                }

                const payload = {
                    messaging_product: "whatsapp",
                    recipient_type: "individual",
                    to: cleanRecipient,
                    type: "template",
                    template: {
                        name: templateName,
                        language: {
                            code: languageCode
                        },
                        components: components.length > 0 ? components : undefined
                    }
                };

                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                const data = await response.json();
                if (response.ok && data?.messages && data.messages.length > 0) {
                    sendResult = {
                        success: true,
                        messageId: data.messages[0].id,
                        data
                    };
                } else {
                    const errObj = data?.error || {};
                    const errMsg = errObj.message || (typeof data === 'string' ? data : JSON.stringify(data));
                    console.warn(`[WhatsApp Template Warning - "${templateName}"]:`, errMsg);
                    sendResult = {
                        success: false,
                        error: errMsg,
                        code: errObj.code,
                        data
                    };
                }
            } catch (metaErr) {
                console.warn(`[WhatsApp Template Fetch Error - "${templateName}"]:`, metaErr.message);
                sendResult = {
                    success: false,
                    error: metaErr.message
                };
            }
        }

        if (!sendResult.success && (!token || !phoneId)) {
            sendResult = {
                success: true,
                simulated: true,
                messageId: `wa_tpl_sim_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
            };
        }

        // Asynchronously sync to CRM WhatsApp Hub tables
        if (sendResult.success) {
            try {
                const { upsertWhatsAppContact, saveWhatsAppOutgoingMessage } = require('../model/admin/whatsappModel');
                const logText = `[Template: ${templateName}] Parameters: ${bodyParameters.join(' | ')}`;
                upsertWhatsAppContact(cleanRecipient, `Traveler +${cleanRecipient}`)
                    .then((contact) => {
                        if (contact?.id) {
                            saveWhatsAppOutgoingMessage({
                                contactId: contact.id,
                                messageId: sendResult.messageId || null,
                                messageText: logText
                            }).catch(() => {});
                        }
                    })
                    .catch(() => {});
            } catch (crmSyncErr) {}
        }

        return sendResult;
    } catch (error) {
        console.error("[WhatsApp Template Exception]:", error);
        return {
            success: false,
            error: error.message || "Internal error sending WhatsApp template"
        };
    }
};

/**
 * Retrieve WhatsApp OTP Configuration & API Credentials from site_settings (with .env fallback)
 */
const getWhatsAppOtpConfig = async () => {
    return new Promise((resolve) => {
        try {
            const connection = require('../Connection');
            connection.query(
                `SELECT 
                    whatsapp_access_token,
                    whatsapp_phone_number_id,
                    whatsapp_business_account_id,
                    whatsapp_verify_token,
                    whatsapp_api_version,
                    whatsapp_otp_enabled, 
                    whatsapp_otp_template_name, 
                    whatsapp_otp_template_language, 
                    whatsapp_otp_template_type, 
                    whatsapp_otp_expiry_minutes, 
                    whatsapp_otp_fallback_sms, 
                    whatsapp_otp_custom_text,
                    whatsapp_forgot_template_name,
                    whatsapp_forgot_template_language,
                    whatsapp_forgot_template_type,
                    whatsapp_forgot_custom_text
                 FROM site_settings 
                 WHERE id = 1 LIMIT 1`,
                (err, rows) => {
                    const row = (rows && rows[0]) || {};
                    const accessToken = (row.whatsapp_access_token || process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
                    const phoneNumberId = (row.whatsapp_phone_number_id || process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
                    const businessAccountId = (row.whatsapp_business_account_id || process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '').trim();
                    const verifyToken = (row.whatsapp_verify_token || process.env.WHATSAPP_VERIFY_TOKEN || 'deltasafari_wa_verify_2026').trim();
                    const apiVersion = (row.whatsapp_api_version || process.env.WHATSAPP_API_VERSION || 'v19.0').trim();

                    resolve({
                        whatsapp_access_token: accessToken,
                        whatsapp_phone_number_id: phoneNumberId,
                        whatsapp_business_account_id: businessAccountId,
                        whatsapp_verify_token: verifyToken,
                        whatsapp_api_version: apiVersion,
                        whatsapp_otp_enabled: row.whatsapp_otp_enabled !== undefined && row.whatsapp_otp_enabled !== null ? Number(row.whatsapp_otp_enabled) : 1,
                        whatsapp_otp_template_name: row.whatsapp_otp_template_name || 'deltasafari_otp',
                        whatsapp_otp_template_language: row.whatsapp_otp_template_language || 'en_US',
                        whatsapp_otp_template_type: row.whatsapp_otp_template_type || 'authentication',
                        whatsapp_otp_expiry_minutes: Number(row.whatsapp_otp_expiry_minutes) || 10,
                        whatsapp_otp_fallback_sms: 0,
                        whatsapp_otp_custom_text: row.whatsapp_otp_custom_text || '',
                        whatsapp_forgot_template_name: row.whatsapp_forgot_template_name || 'forgot_password',
                        whatsapp_forgot_template_language: row.whatsapp_forgot_template_language || 'en_US',
                        whatsapp_forgot_template_type: row.whatsapp_forgot_template_type || 'authentication',
                        whatsapp_forgot_custom_text: row.whatsapp_forgot_custom_text || ''
                    });
                }
            );
        } catch (e) {
            resolve({
                whatsapp_access_token: (process.env.WHATSAPP_ACCESS_TOKEN || '').trim(),
                whatsapp_phone_number_id: (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim(),
                whatsapp_business_account_id: (process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '').trim(),
                whatsapp_verify_token: (process.env.WHATSAPP_VERIFY_TOKEN || 'deltasafari_wa_verify_2026').trim(),
                whatsapp_api_version: (process.env.WHATSAPP_API_VERSION || 'v19.0').trim(),
                whatsapp_otp_enabled: 1,
                whatsapp_otp_template_name: 'deltasafari_otp',
                whatsapp_otp_template_language: 'en_US',
                whatsapp_otp_template_type: 'authentication',
                whatsapp_otp_expiry_minutes: 10,
                whatsapp_otp_fallback_sms: 0,
                whatsapp_otp_custom_text: '',
                whatsapp_forgot_template_name: 'forgot_password',
                whatsapp_forgot_template_language: 'en_US',
                whatsapp_forgot_template_type: 'authentication',
                whatsapp_forgot_custom_text: ''
            });
        }
    });
};

/**
 * Send WhatsApp OTP using a registered Meta WhatsApp Business Cloud API Template
 * @param {string} toPhoneNumber 
 * @param {string} recipientName 
 * @param {string|number} otp 
 * @param {object} options 
 * @returns {Promise<{success: boolean, messageId?: string, error?: string, simulated?: boolean, data?: any}>}
 */
const sendWhatsAppOtpTemplate = async (toPhoneNumber, recipientName, otp, options = {}) => {
    const config = await getWhatsAppOtpConfig();
    const token = (options.token || config.whatsapp_access_token || process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
    const phoneId = (options.phoneId || config.whatsapp_phone_number_id || process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
    const apiVersion = (options.apiVersion || config.whatsapp_api_version || process.env.WHATSAPP_API_VERSION || 'v19.0').trim();

    const templateName = (options.templateName || config.whatsapp_otp_template_name || 'otp_verification').trim();
    const languageCode = (options.languageCode || config.whatsapp_otp_template_language || 'en_US').trim();
    const templateType = (options.templateType || config.whatsapp_otp_template_type || 'authentication').trim();
    const cleanRecipient = normalizePhoneNumber(toPhoneNumber);

    if (!cleanRecipient) {
        return { success: false, error: 'Recipient WhatsApp phone number is invalid' };
    }

    // If tokens not configured in admin settings or .env, simulate and log clearly
    if (!token || !phoneId) {
        console.warn(`[WhatsApp API Notice]: WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID not set in Admin Settings or .env. Simulating OTP "${otp}" delivery via template "${templateName}" to +${cleanRecipient}`);
        return {
            success: true,
            simulated: true,
            messageId: `wa_tpl_sim_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
            msg: `Simulated OTP template sent to +${cleanRecipient} (Configure credentials in WhatsApp Settings for live delivery)`
        };
    }

    // Build components according to template structure
    let components = [];
    if (templateType === 'authentication') {
        components = [
            {
                type: "body",
                parameters: [
                    { type: "text", text: String(otp) }
                ]
            },
            {
                type: "button",
                sub_type: "url",
                index: "0",
                parameters: [
                    { type: "text", text: String(otp) }
                ]
            }
        ];
    } else if (templateType === 'utility_1var') {
        components = [
            {
                type: "body",
                parameters: [
                    { type: "text", text: String(otp) }
                ]
            }
        ];
    } else if (templateType === 'utility_2var') {
        components = [
            {
                type: "body",
                parameters: [
                    { type: "text", text: String(recipientName || 'Valued Traveler') },
                    { type: "text", text: String(otp) }
                ]
            }
        ];
    } else if (Array.isArray(options.customComponents) && options.customComponents.length > 0) {
        components = options.customComponents;
    } else {
        // Default single param
        components = [
            {
                type: "body",
                parameters: [
                    { type: "text", text: String(otp) }
                ]
            }
        ];
    }

    const url = `https://graph.facebook.com/${apiVersion}/${phoneId}/messages`;
    const payload = {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: cleanRecipient,
        type: "template",
        template: {
            name: templateName,
            language: { code: languageCode },
            components
        }
    };

    console.log(`[WhatsApp Template Outbound] Sending template "${templateName}" (${languageCode}, type: ${templateType}) to +${cleanRecipient} with OTP ${otp}`);

    try {
        let response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        let data = await response.json();

        // Meta auto-recovery 1: If authentication template button error is returned (because template was registered in Meta Business Manager without URL/Copy-code button), retry with body parameters only!
        if (!response.ok && templateType === 'authentication') {
            const errDetail = JSON.stringify(data?.error || {});
            if (errDetail.includes('button') || errDetail.includes('sub_type') || data?.error?.code === 100) {
                console.log('[WhatsApp Template Retry] Retrying authentication template without button parameter...');
                payload.template.components = [
                    {
                        type: "body",
                        parameters: [
                            { type: "text", text: String(otp) }
                        ]
                    }
                ];
                response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
                data = await response.json();
            }
        }

        // Meta auto-recovery 2: Parameter mismatch error (#132000)
        // Happens if template was configured as utility_2var or utility_1var, but in Meta it is actually an AUTHENTICATION template (1 body param + 1 copy-code button)
        if (!response.ok && (data?.error?.code === 132000 || JSON.stringify(data?.error || {}).includes('Number of parameters'))) {
            console.log('[WhatsApp Template Recovery] Parameter mismatch (#132000). Retrying as Meta Authentication standard (1 param + copy button)...');
            payload.template.components = [
                {
                    type: "body",
                    parameters: [
                        { type: "text", text: String(otp) }
                    ]
                },
                {
                    type: "button",
                    sub_type: "url",
                    index: "0",
                    parameters: [
                        { type: "text", text: String(otp) }
                    ]
                }
            ];
            response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            data = await response.json();

            // If button also fails on recovery, retry with single body parameter
            if (!response.ok && (JSON.stringify(data?.error || {}).includes('button') || data?.error?.code === 100)) {
                payload.template.components = [
                    {
                        type: "body",
                        parameters: [
                            { type: "text", text: String(otp) }
                        ]
                    }
                ];
                response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
                data = await response.json();
            }
        }

        if (response.ok && data?.messages && data.messages.length > 0) {
            const messageId = data.messages[0].id;
            console.log(`[WhatsApp Template Success] Message sent successfully! MessageId: ${messageId}`);

            // Asynchronously sync to CRM WhatsApp Tables
            try {
                const { upsertWhatsAppContact, saveWhatsAppOutgoingMessage } = require('../model/admin/whatsappModel');
                upsertWhatsAppContact(cleanRecipient, recipientName || `Traveler +${cleanRecipient}`)
                    .then((contact) => {
                        if (contact?.id) {
                            saveWhatsAppOutgoingMessage({
                                contactId: contact.id,
                                messageId: messageId,
                                messageText: `[WhatsApp OTP Template: ${templateName}] OTP: ${otp}`
                            }).catch(() => {});
                        }
                    })
                    .catch(() => {});
            } catch (crmSyncErr) {}

            return { success: true, messageId, data };
        } else {
            const errorMsg = data?.error?.message || (typeof data?.error === 'string' ? data.error : JSON.stringify(data));
            console.warn('[WhatsApp Template API Error]:', errorMsg);
            return {
                success: false,
                error: errorMsg,
                errorCode: data?.error?.code,
                errorSubcode: data?.error?.error_subcode,
                data
            };
        }
    } catch (err) {
        console.error('[WhatsApp Template Fetch Exception]:', err.message);
        return { success: false, error: err.message };
    }
};

/**
 * Send an OTP code via WhatsApp (reads template config from site_settings, with Meta API & fallbacks)
 */
const sendWhatsAppOtp = async (toPhoneNumber, recipientName, otp, type = 'register') => {
    const appName = process.env.APP_NAME || 'Delta Safari';
    const name = (recipientName || 'Valued Traveler').trim();

    // 1. Fetch live WhatsApp OTP config from site_settings
    const config = await getWhatsAppOtpConfig();

    if (config.whatsapp_otp_enabled === 0) {
        console.warn('[WhatsApp OTP] OTP sending is disabled in Website Settings.');
        return { success: false, error: 'WhatsApp OTP is disabled in admin settings' };
    }

    const isForgotPassword = (type === 'reset' || type === 'forgot');
    const primaryTemplateName = (isForgotPassword 
        ? (config.whatsapp_forgot_template_name || 'forgot_password')
        : (config.whatsapp_otp_template_name || 'deltasafari_otp')).trim();
    const languageCode = (isForgotPassword
        ? (config.whatsapp_forgot_template_language || config.whatsapp_otp_template_language || 'en_US')
        : (config.whatsapp_otp_template_language || 'en_US')).trim();
    const templateType = (isForgotPassword
        ? (config.whatsapp_forgot_template_type || 'authentication')
        : (config.whatsapp_otp_template_type || 'authentication')).trim();
    const expiryMinutes = config.whatsapp_otp_expiry_minutes || 10;

    let sendResult = { success: false };

    // 2. If a WhatsApp template is configured and templateType is not explicitly 'text_message', send via Meta WhatsApp Template
    if (primaryTemplateName && templateType !== 'text_message') {
        sendResult = await sendWhatsAppOtpTemplate(toPhoneNumber, name, otp, {
            templateName: primaryTemplateName,
            languageCode,
            templateType
        });

        if (sendResult.success) {
            return sendResult;
        }

        console.warn(`[WhatsApp Template Failed] Primary template "${primaryTemplateName}" failed (${sendResult.error}). Trying fallback approved templates...`);
    }

    // 3. Fallback: Try other approved Meta OTP templates before dropping to raw text
    const fallbackCandidates = isForgotPassword
        ? ['forgot_password', 'deltasafari_otp', 'deltasafari_register_otp', 'otp_verification']
        : ['deltasafari_otp', 'deltasafari_register_otp', 'otp_verification', 'forgot_password'];

    for (const candidate of fallbackCandidates) {
        if (candidate === primaryTemplateName) continue;
        console.log(`[WhatsApp Template Fallback] Trying approved template "${candidate}"...`);
        const fbResult = await sendWhatsAppOtpTemplate(toPhoneNumber, name, otp, {
            templateName: candidate,
            languageCode: 'en_US',
            templateType: 'authentication'
        });
        if (fbResult.success) {
            console.log(`[WhatsApp Template Fallback Success] Delivered OTP via approved fallback template "${candidate}"`);
            return fbResult;
        }
    }

    // 4. Final Fallback: Send formatted text message (works within 24-hr session or local simulation)
    let textMessage = '';
    const customText = isForgotPassword ? (config.whatsapp_forgot_custom_text || config.whatsapp_otp_custom_text) : config.whatsapp_otp_custom_text;
    if (customText && customText.trim()) {
        textMessage = customText
            .replace(/\{\{otp\}\}/gi, String(otp))
            .replace(/\{\{name\}\}/gi, name)
            .replace(/\{\{app_name\}\}/gi, appName)
            .replace(/\{\{expiry\}\}/gi, String(expiryMinutes));
    } else {
        if (isForgotPassword) {
            textMessage = `🐅 *${appName} - Password Reset*\n\nHello ${name},\n\nYour password reset verification code is:\n👉 *${otp}*\n\nPlease enter this 6-digit code to reset your account password. Valid for ${expiryMinutes} minutes.\n\n_If you did not request this password reset, please ignore this message._`;
        } else if (type === 'login-otp') {
            textMessage = `🐅 *${appName} - Login Verification*\n\nHello ${name},\n\nYour login verification code is:\n👉 *${otp}*\n\nThis code is valid for ${expiryMinutes} minutes. Do not share this OTP with anyone.`;
        } else {
            textMessage = `🐅 *${appName} - WhatsApp Verification*\n\nHello ${name},\n\nWelcome to ${appName}! 🌿\n\nYour WhatsApp verification code is:\n👉 *${otp}*\n\nPlease enter this 6-digit code to complete your registration. Valid for ${expiryMinutes} minutes.\n\n_Do not share this OTP with anyone._`;
        }
    }

    return await sendWhatsAppCloudMessage(toPhoneNumber, textMessage);
};

/**
 * Send official Booking Confirmation notification via WhatsApp using Meta-approved CRM template confirm_booking
 */
const sendWhatsAppBookingConfirmation = async (toPhoneNumber, customerName, bookingData) => {
    const appName = process.env.APP_NAME || 'Delta Safari';
    const name = (customerName || bookingData.customer_name || 'Valued Traveler').trim();
    const invoiceNo = String(bookingData.invoice_number || bookingData.invoice_no || ('INV-' + (bookingData.id || bookingData.bookings_id || 'CONFIRMED'))).trim();
    const packageName = String(bookingData.package_title || bookingData.title || bookingData.package_name || 'Sundarban Safari Tour').trim();
    
    // Format travel date as DD/MM/YYYY
    let travelDate = 'Scheduled Date';
    const rawDate = bookingData.departure_date || bookingData.booking_date || bookingData.travel_date;
    if (rawDate) {
        try {
            const d = new Date(rawDate);
            if (!isNaN(d.getTime())) {
                const day = String(d.getDate()).padStart(2, '0');
                const month = String(d.getMonth() + 1).padStart(2, '0');
                const year = d.getFullYear();
                travelDate = `${day}/${month}/${year}`;
            } else {
                travelDate = String(rawDate);
            }
        } catch (e) {
            travelDate = String(rawDate);
        }
    }

    const travelers = bookingData.total_travelers || bookingData.number_of_guest || (Number(bookingData.adults || 1) + Number(bookingData.children || 0));
    const guestsText = `${travelers} Guest${travelers > 1 ? 's' : ''}`;
    const totalAmount = Number(bookingData.total_cost || bookingData.amount || 0);
    const isPaid = (bookingData.payment_status === 'PAID' || Number(bookingData.payment_status) === 1);
    const advancePaid = isPaid 
        ? Number(bookingData.advance_received !== undefined && bookingData.advance_received !== null ? bookingData.advance_received : totalAmount)
        : 0;
    const dueAmount = isPaid 
        ? Number(bookingData.total_due_amount !== undefined && bookingData.total_due_amount !== null ? bookingData.total_due_amount : 0)
        : totalAmount;

    const cleanPhone = normalizePhoneNumber(toPhoneNumber);
    if (!cleanPhone) {
        return { success: false, error: 'Recipient phone number is invalid' };
    }

    // 1. Attempt delivery via Meta-approved CRM template 'confirm_booking' (Template ID 8)
    // Parameters: {{1}} Name, {{2}} Invoice No, {{3}} Package Name, {{4}} Travel Date, {{5}} Guests, {{6}} Advance Paid, {{7}} Balance Due
    console.log(`[WhatsApp Booking Confirmation] Dispatching Meta template "confirm_booking" to +${cleanPhone} for Invoice ${invoiceNo}`);
    let sendResult = await sendWhatsAppTemplateMessage(cleanPhone, 'confirm_booking', [
        name,
        invoiceNo,
        packageName,
        travelDate,
        guestsText,
        advancePaid.toLocaleString('en-IN'),
        dueAmount.toLocaleString('en-IN')
    ]);

    // 2. If template delivery failed or was simulated, fall back to CRM-formatted message via Cloud API
    if (!sendResult?.success) {
        console.warn(`[WhatsApp Booking Confirmation Warning] Template confirm_booking notice: ${sendResult?.error || 'N/A'}. Delivering via Cloud message fallback...`);
        const siteDomain = String(bookingData.platform || '').includes('sundarban') ? 'sundarbandeltasafari.com' : 'deltasafari.in';
        const crmTemplateText = isPaid
            ? `Dear ${name}, 👋\n\nGreetings from Delta Safari!\n\nYour payment has been received successfully, and your booking is CONFIRMED. 🎉\n\n📄 Invoice No: ${invoiceNo}\n🏝️ Package: ${packageName}\n🗓️ Travel Date: ${travelDate}\n👥 Guests: ${guestsText}\n\n💰 Payment Summary:\n• Paid in Full: ₹${advancePaid.toLocaleString('en-IN')}\n• Balance Due: ₹${dueAmount.toLocaleString('en-IN')}\n\n✅ Status: CONFIRMED & PAID\n\nThank you for choosing Delta Safari! You will receive detailed travel instructions and your assigned tour manager details prior to departure.\n\n🌐 Website: ${siteDomain}\n📞 Support: +91 7029533240`
            : `Dear ${name}, 👋\n\nGreetings from Delta Safari!\n\nYour safari reservation query has been received successfully! 🌿\n\n📄 Reservation Ref: ${invoiceNo}\n🏝️ Package: ${packageName}\n🗓️ Travel Date: ${travelDate}\n👥 Guests: ${guestsText}\n\n💰 Payment Summary:\n• Status: UNPAID (Query Booking / Pay on Boarding)\n• Advance Paid: ₹0\n• Total Payable on Boarding: ₹${totalAmount.toLocaleString('en-IN')}\n\nOur tour manager will connect with you to confirm your safari details and pickup location.\n\n🌐 Website: ${siteDomain}\n📞 Support: +91 7029533240`;
        sendResult = await sendWhatsAppCloudMessage(cleanPhone, crmTemplateText);
    }

    return sendResult;
};

/**
 * Helper to extract text and media details from message object
 * @param {object|string} msg 
 * @returns {{text: string, mediaUrl: string|null, mediaType: string}}
 */
const extractMessageContent = (msg) => {
    if (!msg) return { text: '', mediaUrl: null, mediaType: 'text' };
    
    if (typeof msg === 'string') {
        return { text: msg, mediaUrl: null, mediaType: 'text' };
    }

    let text = '';
    let mediaUrl = null;
    let mediaType = msg.type || 'text';

    if (typeof msg.text === 'string') {
        text = msg.text;
    } else if (msg.text?.body) {
        text = msg.text.body;
    } else if (msg.body) {
        text = msg.body;
    } else if (msg.type === 'image' || msg.image) {
        mediaType = 'image';
        text = msg.image?.caption || msg.caption || '[Image received]';
        mediaUrl = msg.image?.id || msg.image?.url || msg.image?.link || null;
    } else if (msg.type === 'document' || msg.document) {
        mediaType = 'document';
        text = msg.document?.caption || `[Document: ${msg.document?.filename || 'File'}]`;
        mediaUrl = msg.document?.id || msg.document?.url || msg.document?.link || null;
    } else if (msg.type === 'audio' || msg.audio) {
        mediaType = 'audio';
        text = '[Voice note / Audio message]';
        mediaUrl = msg.audio?.id || msg.audio?.url || null;
    } else if (msg.type === 'video' || msg.video) {
        mediaType = 'video';
        text = msg.video?.caption || '[Video message]';
        mediaUrl = msg.video?.id || msg.video?.url || null;
    } else if (msg.type === 'location' || msg.location) {
        mediaType = 'location';
        text = `[Location: Lat ${msg.location?.latitude}, Long ${msg.location?.longitude}]`;
    } else if (msg.type === 'button' || msg.button) {
        mediaType = 'button';
        text = msg.button?.text || msg.button?.payload || '[Button click]';
    } else if (msg.type === 'interactive' || msg.interactive) {
        mediaType = msg.interactive?.type || 'interactive';
        text = msg.interactive?.button_reply?.title || msg.interactive?.list_reply?.title || '[Interactive reply]';
    } else if (Array.isArray(msg.attachments) && msg.attachments.length > 0) {
        const att = msg.attachments[0];
        mediaType = att.type || 'file';
        mediaUrl = att.payload?.url || null;
        text = msg.text || `[${mediaType} attachment]`;
    } else if (msg.type) {
        text = `[${msg.type} message]`;
    }

    if (msg.commands && Array.isArray(msg.commands) && msg.commands.length > 0) {
        const cmdList = msg.commands.map(c => typeof c === 'object' ? c.name : c).filter(Boolean);
        if (cmdList.length > 0) {
            text = text ? `${text} (Commands: ${cmdList.join(', ')})` : `Commands: ${cmdList.join(', ')}`;
        }
    }

    return { text: text || '', mediaUrl, mediaType };
};

/**
 * Normalizes a single message event into standard CRM format
 */
const buildNormalizedEvent = ({ senderId, senderName, messageId, timestamp, messageObj, defaultMediaType, defaultMediaUrl }) => {
    if (!senderId) return null;
    const cleanSenderId = String(senderId).trim();
    if (!cleanSenderId) return null;

    const content = extractMessageContent(messageObj);
    const msgId = messageId || (typeof messageObj === 'object' ? (messageObj.mid || messageObj.id || messageObj.message_id) : null) || `msg_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const ts = timestamp ? String(timestamp) : String(Math.floor(Date.now() / 1000));
    const name = senderName || `Lead ${cleanSenderId}`;

    return {
        contact: {
            wa_id: cleanSenderId,
            name: name
        },
        message: {
            message_id: msgId,
            from: cleanSenderId,
            timestamp: ts,
            type: content.mediaType || defaultMediaType || 'text',
            text: content.text,
            media_url: content.mediaUrl || defaultMediaUrl || null,
            media_type: content.mediaType || defaultMediaType || 'text'
        }
    };
};

/**
 * Process a "value" object from change / sample / direct events
 */
const processValueObject = (value, results) => {
    if (!value || typeof value !== 'object') return;

    const contactsMap = {};
    const contactsList = [];
    if (Array.isArray(value.contacts)) {
        for (const c of value.contacts) {
            const rawWaId = c.wa_id || c.phone || c.id || c.user_id;
            if (rawWaId) {
                const waId = String(rawWaId).trim();
                const name = c.profile?.name || c.name || waId;
                contactsMap[waId] = name;
                contactsList.push({ wa_id: waId, name });
            }
        }
    }

    const processedContactIds = new Set();

    // Format 1: WhatsApp Cloud API messages array (Standard and Direct { field: 'messages', value: { contacts: [...], messages: [...] } })
    if (Array.isArray(value.messages) && value.messages.length > 0) {
        for (const msg of value.messages) {
            const fromWaId = msg.from || msg.sender || (msg.from_user_id ? String(msg.from_user_id) : null);
            if (!fromWaId) continue;
            const cleanFromWaId = String(fromWaId).trim();
            const contactName = contactsMap[cleanFromWaId] || contactsMap[fromWaId] || `Lead ${cleanFromWaId}`;
            processedContactIds.add(cleanFromWaId);

            const event = buildNormalizedEvent({
                senderId: cleanFromWaId,
                senderName: contactName,
                messageId: msg.id || msg.mid,
                timestamp: msg.timestamp || value.timestamp,
                messageObj: msg
            });
            if (event) results.push(event);
        }
    }

    // Format 2: Sample / Test Webhook or single sender & message object
    // e.g. { sender: { id: '12334' }, recipient: { id: '23245' }, timestamp: '...', message: { mid: '...', text: '...' } }
    if (value.sender || value.message || (value.from && (!Array.isArray(value.messages) || value.messages.length === 0))) {
        const senderId = value.sender?.id || value.from || value.sender;
        if (senderId) {
            const cleanSenderId = String(senderId).trim();
            const senderName = value.sender?.name || contactsMap[cleanSenderId] || contactsMap[senderId] || `Lead ${cleanSenderId}`;
            processedContactIds.add(cleanSenderId);

            const msgObj = value.message || value;
            const msgId = msgObj.mid || msgObj.id || msgObj.message_id || value.mid;
            const timestamp = value.timestamp || msgObj.timestamp;

            const event = buildNormalizedEvent({
                senderId: cleanSenderId,
                senderName,
                messageId: msgId,
                timestamp,
                messageObj: msgObj
            });
            if (event) results.push(event);
        }
    }

    // Format 3: Standalone Contacts without messages (or extra contacts not in messages array)
    // Ensures new contacts are ALWAYS inserted into the database even if no message is present
    for (const c of contactsList) {
        if (!processedContactIds.has(c.wa_id)) {
            results.push({
                contact: {
                    wa_id: c.wa_id,
                    name: c.name
                },
                message: null
            });
            processedContactIds.add(c.wa_id);
        }
    }
};

/**
 * Extract contacts and messages from Meta Webhook payload
 * Supports:
 * 1. Direct { field: 'messages', value: { contacts: [...], messages: [...] } }
 * 2. Meta Dashboard Sample / Test Payloads ({ sample: { field: "messages", value: { ... } } })
 * 3. Standard WhatsApp Business Cloud API Payloads ({ object: "whatsapp_business_account", entry: [ { changes: [...] } ] })
 * 4. Meta Messenger / Instagram Page Webhooks ({ object: "page", entry: [ { messaging: [...] } ] })
 * 5. Direct message payload ({ sender, message } or { from, text })
 * 6. Contact-only payload ({ contacts: [...] })
 * 
 * @param {object} body - Webhook Body
 * @returns {Array<{contact: {wa_id: string, name: string}, message: {message_id: string, from: string, timestamp: string, type: string, text: string, media_url: string|null, media_type: string}|null}>}
 */
const extractWhatsAppWebhookEvents = (body) => {
    const results = [];
    if (!body || typeof body !== 'object') {
        return results;
    }

    // 1. Direct root-level { field: "messages", value: { ... } } (Meta test event or direct webhook)
    if ((body.field === 'messages' || body.field === 'message' || body.field === 'contacts') && body.value) {
        processValueObject(body.value, results);
        if (results.length > 0) return results;
    }

    // 2. Meta sample payload wrapper ({ sample: { field: "messages", value: { ... } } })
    if (body.sample && typeof body.sample === 'object') {
        const sampleVal = body.sample.value || body.sample;
        processValueObject(sampleVal, results);
        if (results.length > 0) return results;
    }

    // 3. Standard Meta "entry" array (WhatsApp Business Cloud API / Messenger)
    if (Array.isArray(body.entry)) {
        for (const entry of body.entry) {
            // A) entry.changes array (WhatsApp Cloud API / Webhook change notifications)
            if (Array.isArray(entry.changes)) {
                for (const change of entry.changes) {
                    if (change && change.value) {
                        processValueObject(change.value, results);
                    }
                }
            }

            // B) entry.messaging array (Facebook Messenger / Instagram webhook format)
            if (Array.isArray(entry.messaging)) {
                for (const msgItem of entry.messaging) {
                    const senderId = msgItem.sender?.id;
                    const senderName = msgItem.sender?.name;
                    const msgObj = msgItem.message || {};
                    const event = buildNormalizedEvent({
                        senderId,
                        senderName,
                        messageId: msgObj.mid || msgObj.id,
                        timestamp: msgItem.timestamp || entry.time,
                        messageObj: msgObj
                    });
                    if (event) results.push(event);
                }
            }
        }
        if (results.length > 0) return results;
    }

    // 4. Direct payload with value property or direct sender/message/from/messages/contacts
    if (body.value) {
        processValueObject(body.value, results);
        if (results.length > 0) return results;
    }

    if (body.sender || body.from || body.message || body.messages || body.contacts) {
        processValueObject(body, results);
    }

    return results;
};

module.exports = {
    normalizePhoneNumber,
    sendWhatsAppCloudMessage,
    sendWhatsAppTemplateMessage,
    extractWhatsAppWebhookEvents,
    sendWhatsAppOtp,
    sendWhatsAppOtpTemplate,
    getWhatsAppOtpConfig,
    sendWhatsAppBookingConfirmation
};


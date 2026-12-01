const crypto = require('crypto');
const connection = require('../../Connection');
const { saveLeadFollowupModel } = require('./crmFollowupModel');
const { autoAssignLeadToAdmin, saveWhatsAppOutgoingMessage } = require('./whatsappModel');
const { sendWhatsAppCloudMessage, sendWhatsAppTemplateMessage } = require('../../helper/whatsappHelper');
const { getIO } = require('../../socket/chatSocket');

const DEFAULT_WELCOME_TEXT = `Hello {{name}}! 👋\nThank you for your interest in Delta Safari{{destination_clause}}. Our tour specialist has received your inquiry and will connect with you shortly with the best itinerary and pricing.\n\nReply here anytime if you have preferred travel dates or group size! 🌿🐅`;

/**
 * Auto-initialize Facebook / Meta Lead Ads CRM Tables
 */
function initFacebookLeadTables() {
    const createSettingsTable = `
        CREATE TABLE IF NOT EXISTS crm_facebook_lead_settings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            is_enabled TINYINT(1) NOT NULL DEFAULT 1,
            page_id VARCHAR(100) NULL,
            page_name VARCHAR(255) NULL,
            page_access_token TEXT NULL,
            app_secret VARCHAR(255) NULL,
            verify_token VARCHAR(255) NOT NULL DEFAULT 'deltasafari_fb_leads_2026',
            graph_api_version VARCHAR(20) NOT NULL DEFAULT 'v21.0',
            default_lead_type ENUM('cold', 'warm', 'hot') NOT NULL DEFAULT 'hot',
            auto_send_whatsapp TINYINT(1) NOT NULL DEFAULT 1,
            whatsapp_welcome_mode ENUM('template', 'text') NOT NULL DEFAULT 'text',
            whatsapp_template_name VARCHAR(255) NULL,
            whatsapp_template_language VARCHAR(20) NOT NULL DEFAULT 'en_US',
            whatsapp_welcome_text TEXT NULL,
            webhook_subscribed TINYINT(1) NOT NULL DEFAULT 0,
            last_webhook_at DATETIME NULL,
            updated_by INT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    const createLogsTable = `
        CREATE TABLE IF NOT EXISTS crm_facebook_leads_log (
            id INT AUTO_INCREMENT PRIMARY KEY,
            leadgen_id VARCHAR(100) NOT NULL UNIQUE,
            page_id VARCHAR(100) NULL,
            form_id VARCHAR(100) NULL,
            form_name VARCHAR(255) NULL,
            ad_id VARCHAR(100) NULL,
            ad_name VARCHAR(255) NULL,
            adset_name VARCHAR(255) NULL,
            campaign_name VARCHAR(255) NULL,
            contact_id INT NULL,
            followup_id INT NULL,
            lead_name VARCHAR(255) NULL,
            phone VARCHAR(50) NULL,
            email VARCHAR(150) NULL,
            field_data_json LONGTEXT NULL,
            whatsapp_sent TINYINT(1) NOT NULL DEFAULT 0,
            whatsapp_error TEXT NULL,
            status VARCHAR(50) NOT NULL DEFAULT 'processed',
            error_message TEXT NULL,
            created_time DATETIME NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_fb_leadgen_id (leadgen_id),
            INDEX idx_fb_contact_id (contact_id),
            INDEX idx_fb_form_id (form_id),
            INDEX idx_fb_created_at (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    connection.query(createSettingsTable, (err) => {
        if (err) {
            console.error('[Facebook Leads] Error creating crm_facebook_lead_settings:', err.message);
            return;
        }
        connection.query(`SELECT id FROM crm_facebook_lead_settings LIMIT 1`, (sErr, rows) => {
            if (!sErr && (!rows || rows.length === 0)) {
                connection.query(
                    `INSERT INTO crm_facebook_lead_settings (
                        is_enabled, verify_token, graph_api_version, default_lead_type,
                        auto_send_whatsapp, whatsapp_welcome_mode, whatsapp_welcome_text
                    ) VALUES (1, ?, 'v21.0', 'hot', 1, 'text', ?)`,
                    [process.env.FACEBOOK_VERIFY_TOKEN || 'deltasafari_fb_leads_2026', DEFAULT_WELCOME_TEXT],
                    () => {}
                );
            }
        });
    });

    connection.query(createLogsTable, (err) => {
        if (err) console.error('[Facebook Leads] Error creating crm_facebook_leads_log:', err.message);
    });
}

initFacebookLeadTables();

function getTodayIstDateStr() {
    try {
        return new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(new Date());
    } catch (e) {
        return new Date().toISOString().slice(0, 10);
    }
}

function normalizeLeadPhone(rawPhone) {
    if (!rawPhone) return '';
    let clean = String(rawPhone).replace(/[^0-9]/g, '').trim();
    if (!clean) return '';
    if (clean.length === 11 && clean.startsWith('0')) {
        clean = clean.slice(1);
    }
    if (clean.length === 10) {
        clean = '91' + clean;
    }
    return clean;
}

function formatDateForDb(dateInput) {
    if (!dateInput) return null;
    const str = String(dateInput).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.substring(0, 10);
    const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
        return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
    }
    const d = new Date(str);
    if (isNaN(d.getTime())) return null;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

/**
 * Retrieve Facebook Lead Ads Settings (with env fallbacks)
 */
function getFacebookLeadSettingsModel() {
    return new Promise((resolve) => {
        connection.query(`SELECT * FROM crm_facebook_lead_settings ORDER BY id ASC LIMIT 1`, (err, rows) => {
            const row = (!err && rows && rows.length > 0) ? JSON.parse(JSON.stringify(rows[0])) : {};
            resolve({
                id: row.id || null,
                is_enabled: row.is_enabled !== undefined ? Number(row.is_enabled) : 1,
                page_id: (row.page_id || process.env.FACEBOOK_PAGE_ID || '').trim(),
                page_name: (row.page_name || '').trim(),
                page_access_token: (row.page_access_token || process.env.FACEBOOK_PAGE_ACCESS_TOKEN || '').trim(),
                app_secret: (row.app_secret || process.env.FACEBOOK_APP_SECRET || '').trim(),
                verify_token: (row.verify_token || process.env.FACEBOOK_VERIFY_TOKEN || 'deltasafari_fb_leads_2026').trim(),
                graph_api_version: (row.graph_api_version || process.env.FACEBOOK_GRAPH_API_VERSION || 'v21.0').trim(),
                default_lead_type: ['cold', 'warm', 'hot'].includes(String(row.default_lead_type || '').toLowerCase())
                    ? String(row.default_lead_type).toLowerCase()
                    : 'hot',
                auto_send_whatsapp: row.auto_send_whatsapp !== undefined ? Number(row.auto_send_whatsapp) : 1,
                whatsapp_welcome_mode: row.whatsapp_welcome_mode === 'template' ? 'template' : 'text',
                whatsapp_template_name: (row.whatsapp_template_name || '').trim(),
                whatsapp_template_language: (row.whatsapp_template_language || 'en_US').trim(),
                whatsapp_welcome_text: row.whatsapp_welcome_text || DEFAULT_WELCOME_TEXT,
                webhook_subscribed: Number(row.webhook_subscribed || 0),
                last_webhook_at: row.last_webhook_at || null,
                updated_at: row.updated_at || null
            });
        });
    });
}

/**
 * Save / Update Facebook Lead Ads Settings
 */
function saveFacebookLeadSettingsModel(payload = {}, adminUserId = null) {
    return new Promise(async (resolve, reject) => {
        try {
            const current = await getFacebookLeadSettingsModel();
            const validLeadTypes = ['cold', 'warm', 'hot'];
            const leadType = validLeadTypes.includes(String(payload.default_lead_type || '').toLowerCase())
                ? String(payload.default_lead_type).toLowerCase()
                : current.default_lead_type;

            const updateData = {
                is_enabled: payload.is_enabled !== undefined ? (Number(payload.is_enabled) ? 1 : 0) : current.is_enabled,
                page_id: payload.page_id !== undefined ? String(payload.page_id).trim() : current.page_id,
                page_name: payload.page_name !== undefined ? String(payload.page_name).trim() : current.page_name,
                verify_token: (payload.verify_token && String(payload.verify_token).trim())
                    ? String(payload.verify_token).trim()
                    : current.verify_token,
                graph_api_version: (payload.graph_api_version && String(payload.graph_api_version).trim())
                    ? String(payload.graph_api_version).trim()
                    : current.graph_api_version,
                default_lead_type: leadType,
                auto_send_whatsapp: payload.auto_send_whatsapp !== undefined
                    ? (Number(payload.auto_send_whatsapp) ? 1 : 0)
                    : current.auto_send_whatsapp,
                whatsapp_welcome_mode: payload.whatsapp_welcome_mode === 'template' ? 'template' : 'text',
                whatsapp_template_name: payload.whatsapp_template_name !== undefined
                    ? String(payload.whatsapp_template_name).trim()
                    : current.whatsapp_template_name,
                whatsapp_template_language: (payload.whatsapp_template_language && String(payload.whatsapp_template_language).trim())
                    ? String(payload.whatsapp_template_language).trim()
                    : current.whatsapp_template_language,
                whatsapp_welcome_text: payload.whatsapp_welcome_text !== undefined
                    ? String(payload.whatsapp_welcome_text).trim()
                    : current.whatsapp_welcome_text,
                updated_by: adminUserId || null
            };

            // Only overwrite sensitive credentials when a new non-masked value is supplied
            if (payload.page_access_token !== undefined && String(payload.page_access_token).trim() !== '' && !String(payload.page_access_token).includes('••••')) {
                updateData.page_access_token = String(payload.page_access_token).trim();
            }
            if (payload.app_secret !== undefined && String(payload.app_secret).trim() !== '' && !String(payload.app_secret).includes('••••')) {
                updateData.app_secret = String(payload.app_secret).trim();
            }
            if (payload.webhook_subscribed !== undefined) {
                updateData.webhook_subscribed = Number(payload.webhook_subscribed) ? 1 : 0;
            }

            if (current.id) {
                connection.query(`UPDATE crm_facebook_lead_settings SET ? WHERE id = ?`, [updateData, current.id], async (err) => {
                    if (err) return reject(err);
                    resolve(await getFacebookLeadSettingsModel());
                });
            } else {
                connection.query(`INSERT INTO crm_facebook_lead_settings SET ?`, [updateData], async (err) => {
                    if (err) return reject(err);
                    resolve(await getFacebookLeadSettingsModel());
                });
            }
        } catch (err) {
            reject(err);
        }
    });
}

/**
 * Verify Meta X-Hub-Signature-256 header against rawBody & app_secret
 */
function verifyFacebookSignature(rawBody, signatureHeader, appSecret) {
    if (!appSecret) return true; // Skip check if app_secret not configured
    if (!signatureHeader || !rawBody) return false;
    const expected = 'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');
    try {
        const sigBuf = Buffer.from(String(signatureHeader));
        const expBuf = Buffer.from(expected);
        if (sigBuf.length !== expBuf.length) return false;
        return crypto.timingSafeEqual(sigBuf, expBuf);
    } catch (e) {
        return false;
    }
}

/**
 * Parse Meta Lead Ad field_data array into structured CRM fields
 */
function parseFacebookFieldData(fieldData = []) {
    const map = {};
    const extraAnswers = [];

    if (Array.isArray(fieldData)) {
        for (const item of fieldData) {
            if (!item || !item.name) continue;
            const key = String(item.name).trim().toLowerCase();
            const val = Array.isArray(item.values)
                ? item.values.filter(Boolean).join(', ').trim()
                : String(item.value || '').trim();
            if (!val) continue;
            map[key] = val;
        }
    }

    const pickByKeywords = (exactKeys, partialKeys = []) => {
        for (const k of exactKeys) {
            if (map[k]) return { key: k, value: map[k] };
        }
        for (const [k, v] of Object.entries(map)) {
            if (partialKeys.some((pk) => k.includes(pk))) {
                return { key: k, value: v };
            }
        }
        return { key: null, value: '' };
    };

    const usedKeys = new Set();

    let nameMatch = pickByKeywords(['full_name', 'name', 'customer_name', 'your_name'], ['full_name', 'your_name', 'name']);
    let leadName = nameMatch.value;
    if (nameMatch.key) usedKeys.add(nameMatch.key);
    if (!leadName && (map.first_name || map.last_name)) {
        leadName = [map.first_name, map.last_name].filter(Boolean).join(' ').trim();
        if (map.first_name) usedKeys.add('first_name');
        if (map.last_name) usedKeys.add('last_name');
    }

    const phoneMatch = pickByKeywords(
        ['phone_number', 'phone', 'mobile_number', 'mobile', 'whatsapp_number', 'whatsapp', 'contact_number'],
        ['phone', 'mobile', 'whatsapp', 'contact']
    );
    if (phoneMatch.key) usedKeys.add(phoneMatch.key);

    const emailMatch = pickByKeywords(['email', 'email_address', 'work_email'], ['email']);
    if (emailMatch.key) usedKeys.add(emailMatch.key);

    const dateMatch = pickByKeywords(
        ['travel_date', 'departure_date', 'preferred_date', 'check_in', 'tour_date', 'date'],
        ['travel_date', 'departure', 'check_in', 'tour_date', 'date', 'when']
    );
    if (dateMatch.key) usedKeys.add(dateMatch.key);

    const destMatch = pickByKeywords(
        ['destination', 'travel_destination', 'package', 'tour_package', 'package_name', 'city', 'location'],
        ['destination', 'package', 'tour', 'trip', 'place', 'city']
    );
    if (destMatch.key) usedKeys.add(destMatch.key);

    const paxMatch = pickByKeywords(
        ['number_of_persons', 'guests', 'travelers', 'adults', 'pax', 'group_size', 'people'],
        ['person', 'guest', 'traveler', 'adult', 'pax', 'people', 'member', 'group']
    );
    if (paxMatch.key) usedKeys.add(paxMatch.key);

    const budgetMatch = pickByKeywords(['budget', 'estimated_budget', 'price_range'], ['budget']);
    if (budgetMatch.key) usedKeys.add(budgetMatch.key);

    for (const [k, v] of Object.entries(map)) {
        if (!usedKeys.has(k)) {
            const label = k.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
            extraAnswers.push(`${label}: ${v}`);
        }
    }

    const paxNumMatch = String(paxMatch.value || '').match(/\d+/);
    const parsedPersons = paxNumMatch ? Math.max(1, parseInt(paxNumMatch[0], 10)) : 2;

    return {
        name: leadName,
        phone: phoneMatch.value,
        email: emailMatch.value,
        travel_date: formatDateForDb(dateMatch.value),
        travel_date_raw: dateMatch.value,
        destination: destMatch.value || 'Sundarban',
        package_name: destMatch.value || '',
        number_of_persons: parsedPersons,
        budget: budgetMatch.value,
        extra_answers: extraAnswers,
        raw_map: map
    };
}

/**
 * Fetch full lead details from Meta Graph API using leadgen_id
 */
async function fetchLeadFromMetaGraphApi(leadgenId, settings) {
    const token = settings.page_access_token;
    const version = settings.graph_api_version || 'v21.0';
    if (!token) {
        throw new Error('Facebook Page Access Token is not configured in CRM settings.');
    }

    const fields = 'id,created_time,field_data,ad_id,ad_name,adset_id,adset_name,campaign_id,campaign_name,form_id,platform';
    const url = `https://graph.facebook.com/${version}/${encodeURIComponent(leadgenId)}?fields=${fields}&access_token=${encodeURIComponent(token)}`;
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data?.error) {
        throw new Error(data?.error?.message || `Meta Graph API error (HTTP ${response.status})`);
    }

    return data;
}

/**
 * Process a single Facebook Lead Ad event (from Webhook, Manual Form Sync, or Test Simulation)
 */
async function processFacebookLeadEvent({
    leadgen_id,
    page_id = null,
    form_id = null,
    form_name = null,
    ad_id = null,
    leadPayloadOverride = null,
    settingsOverride = null
} = {}) {
    const settings = settingsOverride || await getFacebookLeadSettingsModel();
    const leadId = String(leadgen_id || '').trim();

    if (!leadId) {
        return { success: false, skipped: true, reason: 'Missing leadgen_id' };
    }

    // 1. Deduplicate by leadgen_id
    const existingLog = await new Promise((res) => {
        connection.query(`SELECT id, contact_id, followup_id, status FROM crm_facebook_leads_log WHERE leadgen_id = ? LIMIT 1`, [leadId], (err, rows) => {
            res(!err && rows && rows.length > 0 ? rows[0] : null);
        });
    });

    if (existingLog && existingLog.status === 'processed') {
        return {
            success: true,
            duplicate: true,
            leadgen_id: leadId,
            contact_id: existingLog.contact_id,
            followup_id: existingLog.followup_id
        };
    }

    let metaLead = leadPayloadOverride;
    try {
        if (!metaLead) {
            metaLead = await fetchLeadFromMetaGraphApi(leadId, settings);
        }
    } catch (fetchErr) {
        await recordFacebookLeadLog({
            leadgen_id: leadId,
            page_id: page_id || settings.page_id,
            form_id,
            form_name,
            ad_id,
            status: 'failed',
            error_message: fetchErr.message
        });
        console.error(`[Facebook Leads] Graph API fetch failed for leadgen_id=${leadId}:`, fetchErr.message);
        return { success: false, leadgen_id: leadId, error: fetchErr.message };
    }

    const parsed = parseFacebookFieldData(metaLead.field_data || []);
    const cleanPhone = normalizeLeadPhone(parsed.phone);

    if (!cleanPhone) {
        await recordFacebookLeadLog({
            leadgen_id: leadId,
            page_id: page_id || settings.page_id,
            form_id: metaLead.form_id || form_id,
            form_name,
            ad_id: metaLead.ad_id || ad_id,
            ad_name: metaLead.ad_name || null,
            adset_name: metaLead.adset_name || null,
            campaign_name: metaLead.campaign_name || null,
            lead_name: parsed.name || null,
            email: parsed.email || null,
            field_data_json: JSON.stringify(metaLead.field_data || []),
            status: 'skipped',
            error_message: 'Lead form did not include a valid phone number.',
            created_time: metaLead.created_time || null
        });
        return { success: false, skipped: true, leadgen_id: leadId, reason: 'No valid phone number in lead form.' };
    }

    const leadName = parsed.name || `FB Lead ${cleanPhone.slice(-4)}`;
    const campaignLabel = metaLead.campaign_name || '';
    const adLabel = metaLead.ad_name || '';
    const effectiveFormId = metaLead.form_id || form_id || '';
    const adSourceText = [
        campaignLabel ? `Campaign: ${campaignLabel}` : '',
        adLabel ? `Ad: ${adLabel}` : '',
        form_name ? `Form: ${form_name}` : (effectiveFormId ? `Form ID: ${effectiveFormId}` : '')
    ].filter(Boolean).join(' | ');

    const noteParts = [
        `[Facebook Lead #${leadId}]`,
        adSourceText,
        parsed.destination ? `Interest: ${parsed.destination}` : '',
        parsed.travel_date_raw ? `Preferred Date: ${parsed.travel_date_raw}` : '',
        parsed.budget ? `Budget: ${parsed.budget}` : '',
        parsed.extra_answers.length > 0 ? parsed.extra_answers.join(' | ') : ''
    ].filter(Boolean);
    const formattedNote = noteParts.join(' | ');

    try {
        // 2. Find or create contact in whatsapp_contacts
        const last10 = cleanPhone.length >= 10 ? cleanPhone.slice(-10) : cleanPhone;
        const existingContactRows = await new Promise((res, rej) => {
            connection.query(
                `SELECT id, wa_id, name, assigned_to, lead_source
                 FROM whatsapp_contacts
                 WHERE wa_id = ? OR (CHAR_LENGTH(wa_id) >= 10 AND RIGHT(wa_id, 10) = ?)
                 ORDER BY (wa_id = ?) DESC, id ASC
                 LIMIT 1`,
                [cleanPhone, last10, cleanPhone],
                (err, rows) => {
                    if (err) return rej(err);
                    res(rows || []);
                }
            );
        });

        let contactId = null;
        let assignedTo = null;
        let isNewContact = false;

        if (existingContactRows.length > 0) {
            const existing = existingContactRows[0];
            contactId = existing.id;
            assignedTo = existing.assigned_to || null;

            const currentName = String(existing.name || '').trim();
            const isPlaceholder = !currentName || /^(Lead|Traveler|FB Lead)\s+/i.test(currentName);
            const shouldUpdateName = leadName && !/^FB Lead\s+/i.test(leadName) && (isPlaceholder || currentName !== leadName);

            await new Promise((res) => {
                if (shouldUpdateName) {
                    connection.query(`UPDATE whatsapp_contacts SET name = ?, updated_at = NOW() WHERE id = ?`, [leadName, contactId], () => res());
                } else {
                    connection.query(`UPDATE whatsapp_contacts SET updated_at = NOW() WHERE id = ?`, [contactId], () => res());
                }
            });

            if (!assignedTo) {
                assignedTo = await autoAssignLeadToAdmin(contactId);
            }
        } else {
            isNewContact = true;
            const insertRes = await new Promise((res, rej) => {
                connection.query(
                    `INSERT INTO whatsapp_contacts (wa_id, name, lead_source, created_at, updated_at) VALUES (?, ?, 'facebook', NOW(), NOW())`,
                    [cleanPhone, leadName],
                    (err, result) => {
                        if (err) return rej(err);
                        res(result);
                    }
                );
            });
            contactId = insertRes.insertId;
            assignedTo = await autoAssignLeadToAdmin(contactId);
        }

        // Resolve actor admin ID for audit log
        let actorAdminId = assignedTo || null;
        if (!actorAdminId) {
            actorAdminId = await new Promise((res) => {
                connection.query(`SELECT id FROM user_master WHERE admin = 1 AND status = 1 ORDER BY id ASC LIMIT 1`, (err, rows) => {
                    res(!err && rows && rows.length > 0 ? rows[0].id : 1);
                });
            });
        }

        // 3. Upsert into crm_lead_followups (using configured default_lead_type: hot/warm/cold)
        const todayIst = getTodayIstDateStr();
        const followupRes = await saveLeadFollowupModel({
            contact_id: contactId,
            lead_name: leadName,
            phone: cleanPhone,
            email: parsed.email || '',
            lead_type: settings.default_lead_type || 'hot',
            travel_date: parsed.travel_date || null,
            booking_days: 1,
            travel_destination: parsed.destination || 'Sundarban',
            adults: parsed.number_of_persons,
            children: 0,
            infants: 0,
            number_of_persons: parsed.number_of_persons,
            total_rooms: 1,
            package_name: parsed.package_name || '',
            package_rate: parsed.budget || '',
            extra_note: formattedNote,
            next_followup_date: todayIst,
            is_quiet: 0,
            is_converted: 0,
            skip_auto_assign: true,
            admin_user_id: actorAdminId
        });

        // 4. Optional Auto WhatsApp Welcome Message
        let whatsappSent = 0;
        let whatsappError = null;
        if (Number(settings.auto_send_whatsapp) === 1) {
            try {
                const destClause = parsed.destination ? ` (${parsed.destination})` : '';
                const renderedWelcome = (settings.whatsapp_welcome_text || DEFAULT_WELCOME_TEXT)
                    .replace(/\{\{\s*name\s*\}\}/gi, leadName)
                    .replace(/\{\{\s*destination_clause\s*\}\}/gi, destClause)
                    .replace(/\{\{\s*destination\s*\}\}/gi, parsed.destination || 'Sundarban');

                if (settings.whatsapp_welcome_mode === 'template' && settings.whatsapp_template_name) {
                    const tplRes = await sendWhatsAppTemplateMessage(
                        cleanPhone,
                        settings.whatsapp_template_name,
                        [leadName],
                        { languageCode: settings.whatsapp_template_language || 'en_US' }
                    );
                    if (tplRes?.success) {
                        whatsappSent = 1;
                        await saveWhatsAppOutgoingMessage({
                            contactId,
                            messageId: tplRes.messageId || null,
                            messageText: `[Facebook Welcome Template: ${settings.whatsapp_template_name}] ${renderedWelcome}`
                        }).catch(() => {});
                    } else {
                        whatsappError = tplRes?.error || 'WhatsApp template send failed';
                    }
                } else {
                    const txtRes = await sendWhatsAppCloudMessage(cleanPhone, renderedWelcome);
                    if (txtRes?.success) {
                        whatsappSent = 1;
                    } else {
                        whatsappError = txtRes?.error || 'WhatsApp text send failed';
                    }
                }
            } catch (waErr) {
                whatsappError = waErr.message || String(waErr);
                console.error('[Facebook Leads Auto WhatsApp Error]:', whatsappError);
            }
        }

        // 5. Save deduplication & audit log in crm_facebook_leads_log
        await recordFacebookLeadLog({
            leadgen_id: leadId,
            page_id: page_id || settings.page_id,
            form_id: effectiveFormId || null,
            form_name: form_name || null,
            ad_id: metaLead.ad_id || ad_id || null,
            ad_name: metaLead.ad_name || null,
            adset_name: metaLead.adset_name || null,
            campaign_name: metaLead.campaign_name || null,
            contact_id: contactId,
            followup_id: followupRes?.followup_id || null,
            lead_name: leadName,
            phone: cleanPhone,
            email: parsed.email || null,
            field_data_json: JSON.stringify(metaLead.field_data || []),
            whatsapp_sent: whatsappSent,
            whatsapp_error: whatsappError,
            status: 'processed',
            error_message: null,
            created_time: metaLead.created_time || null
        });

        // Touch last_webhook_at
        if (settings.id) {
            connection.query(`UPDATE crm_facebook_lead_settings SET last_webhook_at = NOW() WHERE id = ?`, [settings.id], () => {});
        }

        // 6. Emit real-time Socket.io notification to admin CRM
        try {
            const io = getIO();
            if (io) {
                io.emit('facebook_lead_received', {
                    leadgen_id: leadId,
                    contact_id: contactId,
                    followup_id: followupRes?.followup_id || null,
                    lead_name: leadName,
                    phone: cleanPhone,
                    lead_type: settings.default_lead_type || 'hot',
                    assigned_to: assignedTo,
                    campaign_name: campaignLabel,
                    whatsapp_sent: whatsappSent === 1
                });
            }
        } catch (ioErr) {}

        console.log(`[Facebook Leads] Synced leadgen_id=${leadId} (${leadName} / ${cleanPhone}) -> Contact #${contactId}, Follow-up #${followupRes?.followup_id} (${settings.default_lead_type}), WhatsAppSent=${whatsappSent}`);

        return {
            success: true,
            is_new_contact: isNewContact,
            leadgen_id: leadId,
            contact_id: contactId,
            followup_id: followupRes?.followup_id || null,
            assigned_to: assignedTo,
            lead_name: leadName,
            phone: cleanPhone,
            lead_type: settings.default_lead_type || 'hot',
            whatsapp_sent: whatsappSent === 1,
            whatsapp_error: whatsappError
        };
    } catch (err) {
        await recordFacebookLeadLog({
            leadgen_id: leadId,
            page_id: page_id || settings.page_id,
            form_id: effectiveFormId || null,
            form_name: form_name || null,
            ad_id: metaLead.ad_id || ad_id || null,
            lead_name: leadName,
            phone: cleanPhone,
            email: parsed.email || null,
            field_data_json: JSON.stringify(metaLead.field_data || []),
            status: 'failed',
            error_message: err.message
        });
        console.error(`[Facebook Leads] Processing error for leadgen_id=${leadId}:`, err.message);
        return { success: false, leadgen_id: leadId, error: err.message };
    }
}

function recordFacebookLeadLog(data) {
    return new Promise((resolve) => {
        let createdTimeDb = null;
        if (data.created_time) {
            const d = new Date(data.created_time);
            if (!isNaN(d.getTime())) {
                createdTimeDb = d.toISOString().slice(0, 19).replace('T', ' ');
            }
        }
        const sql = `
            INSERT INTO crm_facebook_leads_log (
                leadgen_id, page_id, form_id, form_name, ad_id, ad_name, adset_name, campaign_name,
                contact_id, followup_id, lead_name, phone, email, field_data_json,
                whatsapp_sent, whatsapp_error, status, error_message, created_time
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                contact_id = COALESCE(VALUES(contact_id), contact_id),
                followup_id = COALESCE(VALUES(followup_id), followup_id),
                lead_name = COALESCE(VALUES(lead_name), lead_name),
                phone = COALESCE(VALUES(phone), phone),
                email = COALESCE(VALUES(email), email),
                whatsapp_sent = GREATEST(whatsapp_sent, VALUES(whatsapp_sent)),
                whatsapp_error = VALUES(whatsapp_error),
                status = VALUES(status),
                error_message = VALUES(error_message)
        `;
        connection.query(sql, [
            data.leadgen_id,
            data.page_id || null,
            data.form_id || null,
            data.form_name || null,
            data.ad_id || null,
            data.ad_name || null,
            data.adset_name || null,
            data.campaign_name || null,
            data.contact_id || null,
            data.followup_id || null,
            data.lead_name || null,
            data.phone || null,
            data.email || null,
            data.field_data_json || null,
            data.whatsapp_sent ? 1 : 0,
            data.whatsapp_error || null,
            data.status || 'processed',
            data.error_message || null,
            createdTimeDb
        ], () => resolve());
    });
}

/**
 * Test Meta Page Access Token & fetch Page Name
 */
async function testFacebookConnectionModel(settings) {
    if (!settings.page_id || !settings.page_access_token) {
        throw new Error('Please enter both Facebook Page ID and Page / System User Access Token first.');
    }
    const version = settings.graph_api_version || 'v21.0';
    const url = `https://graph.facebook.com/${version}/${encodeURIComponent(settings.page_id)}?fields=id,name&access_token=${encodeURIComponent(settings.page_access_token)}`;
    const resp = await fetch(url);
    const data = await resp.json();
    if (!resp.ok || data?.error) {
        throw new Error(data?.error?.message || `Meta Graph API returned HTTP ${resp.status}`);
    }
    if (data?.name && settings.id) {
        connection.query(`UPDATE crm_facebook_lead_settings SET page_name = ? WHERE id = ?`, [data.name, settings.id], () => {});
    }
    return data;
}

/**
 * Subscribe Facebook Page to app's leadgen webhook
 */
async function subscribeFacebookPageWebhookModel(settings) {
    if (!settings.page_id || !settings.page_access_token) {
        throw new Error('Please save Facebook Page ID and Page / System User Access Token first.');
    }
    const version = settings.graph_api_version || 'v21.0';
    const url = `https://graph.facebook.com/${version}/${encodeURIComponent(settings.page_id)}/subscribed_apps`;
    const body = new URLSearchParams({
        subscribed_fields: 'leadgen',
        access_token: settings.page_access_token
    });
    const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
    });
    const data = await resp.json();
    if (!resp.ok || data?.error || !data?.success) {
        throw new Error(data?.error?.message || 'Failed to subscribe Facebook Page to leadgen webhook.');
    }
    if (settings.id) {
        connection.query(`UPDATE crm_facebook_lead_settings SET webhook_subscribed = 1 WHERE id = ?`, [settings.id], () => {});
    }
    return data;
}

/**
 * List Lead Gen Forms on the connected Facebook Page
 */
async function fetchFacebookLeadFormsModel(settings) {
    if (!settings.page_id || !settings.page_access_token) {
        throw new Error('Please save Facebook Page ID and Page / System User Access Token first.');
    }
    const version = settings.graph_api_version || 'v21.0';
    const url = `https://graph.facebook.com/${version}/${encodeURIComponent(settings.page_id)}/leadgen_forms?fields=id,name,status,leads_count,created_time&limit=50&access_token=${encodeURIComponent(settings.page_access_token)}`;
    const resp = await fetch(url);
    const data = await resp.json();
    if (!resp.ok || data?.error) {
        throw new Error(data?.error?.message || `Failed to fetch Facebook Lead Forms (HTTP ${resp.status})`);
    }
    return Array.isArray(data?.data) ? data.data : [];
}

/**
 * Pull recent leads from a Facebook Lead Form ID (idempotent backfill)
 */
async function syncFacebookFormLeadsModel({ form_id, form_name = null, limit = 25 }, settings) {
    if (!form_id) {
        throw new Error('Form ID is required.');
    }
    if (!settings.page_access_token) {
        throw new Error('Facebook Page Access Token is not configured.');
    }
    const version = settings.graph_api_version || 'v21.0';
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
    const fields = 'id,created_time,field_data,ad_id,ad_name,adset_id,adset_name,campaign_id,campaign_name,form_id,platform';
    const url = `https://graph.facebook.com/${version}/${encodeURIComponent(form_id)}/leads?fields=${fields}&limit=${parsedLimit}&access_token=${encodeURIComponent(settings.page_access_token)}`;
    const resp = await fetch(url);
    const data = await resp.json();
    if (!resp.ok || data?.error) {
        throw new Error(data?.error?.message || `Failed to fetch leads from form (HTTP ${resp.status})`);
    }

    const leads = Array.isArray(data?.data) ? data.data : [];
    const summary = { fetched: leads.length, imported: 0, duplicates: 0, skipped: 0, failed: 0 };

    for (const lead of leads) {
        const res = await processFacebookLeadEvent({
            leadgen_id: lead.id,
            page_id: settings.page_id,
            form_id: lead.form_id || form_id,
            form_name,
            ad_id: lead.ad_id || null,
            leadPayloadOverride: lead,
            settingsOverride: settings
        });
        if (res.duplicate) summary.duplicates++;
        else if (res.success) summary.imported++;
        else if (res.skipped) summary.skipped++;
        else summary.failed++;
    }

    return summary;
}

/**
 * Get Facebook Leads Sync Log & Summary Stats
 */
function getFacebookLeadsLogModel({ page = 1, limit = 25, search = '' } = {}) {
    return new Promise((resolve, reject) => {
        const parsedPage = Math.max(1, parseInt(page, 10) || 1);
        const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
        const offset = (parsedPage - 1) * parsedLimit;

        const conditions = [];
        const params = [];
        if (search && String(search).trim()) {
            const term = `%${String(search).trim()}%`;
            conditions.push(`(l.lead_name LIKE ? OR l.phone LIKE ? OR l.email LIKE ? OR l.campaign_name LIKE ? OR l.ad_name LIKE ? OR l.leadgen_id LIKE ?)`);
            params.push(term, term, term, term, term, term);
        }
        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        const sql = `
            SELECT
                l.*,
                c.assigned_to,
                CONCAT(u.first_name, ' ', COALESCE(u.last_name, '')) AS assigned_user_name,
                f.lead_type AS current_lead_type,
                f.is_converted
            FROM crm_facebook_leads_log l
            LEFT JOIN whatsapp_contacts c ON c.id = l.contact_id
            LEFT JOIN user_master u ON u.id = c.assigned_to
            LEFT JOIN crm_lead_followups f ON f.contact_id = l.contact_id
            ${whereClause}
            ORDER BY l.id DESC
            LIMIT ? OFFSET ?
        `;

        connection.query(sql, [...params, parsedLimit, offset], (err, rows) => {
            if (err) return reject(err);
            const statsSql = `
                SELECT
                    COUNT(*) AS total_leads,
                    SUM(CASE WHEN status = 'processed' THEN 1 ELSE 0 END) AS processed_leads,
                    SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed_leads,
                    SUM(CASE WHEN whatsapp_sent = 1 THEN 1 ELSE 0 END) AS whatsapp_welcomes_sent,
                    SUM(CASE WHEN DATE(created_at) = CURDATE() AND status = 'processed' THEN 1 ELSE 0 END) AS today_leads
                FROM crm_facebook_leads_log
            `;
            connection.query(statsSql, (sErr, sRows) => {
                const stats = (!sErr && sRows && sRows[0]) ? sRows[0] : {};
                resolve({
                    logs: rows ? JSON.parse(JSON.stringify(rows)) : [],
                    total: Number(stats.total_leads || 0),
                    page: parsedPage,
                    limit: parsedLimit,
                    stats: {
                        total_leads: Number(stats.total_leads || 0),
                        processed_leads: Number(stats.processed_leads || 0),
                        failed_leads: Number(stats.failed_leads || 0),
                        whatsapp_welcomes_sent: Number(stats.whatsapp_welcomes_sent || 0),
                        today_leads: Number(stats.today_leads || 0)
                    }
                });
            });
        });
    });
}

module.exports = {
    DEFAULT_WELCOME_TEXT,
    initFacebookLeadTables,
    getFacebookLeadSettingsModel,
    saveFacebookLeadSettingsModel,
    verifyFacebookSignature,
    parseFacebookFieldData,
    fetchLeadFromMetaGraphApi,
    processFacebookLeadEvent,
    testFacebookConnectionModel,
    subscribeFacebookPageWebhookModel,
    fetchFacebookLeadFormsModel,
    syncFacebookFormLeadsModel,
    getFacebookLeadsLogModel
};

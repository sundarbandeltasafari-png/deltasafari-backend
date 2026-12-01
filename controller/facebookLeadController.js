const asyncHandler = require('express-async-handler');
const {
    getFacebookLeadSettingsModel,
    saveFacebookLeadSettingsModel,
    verifyFacebookSignature,
    processFacebookLeadEvent,
    testFacebookConnectionModel,
    subscribeFacebookPageWebhookModel,
    fetchFacebookLeadFormsModel,
    syncFacebookFormLeadsModel,
    getFacebookLeadsLogModel
} = require('../model/admin/facebookLeadModel');

/**
 * Mask secret strings for safe admin UI display
 */
function maskSecret(val) {
    if (!val || typeof val !== 'string') return '';
    const trimmed = val.trim();
    if (trimmed.length <= 8) return '••••••••';
    return `${trimmed.slice(0, 6)}••••••••${trimmed.slice(-4)}`;
}

/**
 * GET /webhook/facebook-leads — Meta Webhook Verification Challenge
 */
const verifyFacebookWebhook = async (req, res) => {
    try {
        const mode = req.query['hub.mode'];
        const token = req.query['hub.verify_token'];
        const challenge = req.query['hub.challenge'];

        const settings = await getFacebookLeadSettingsModel();
        const expectedToken = (settings.verify_token || process.env.FACEBOOK_VERIFY_TOKEN || 'deltasafari_fb_leads_2026').trim();

        if (mode === 'subscribe' && token && token === expectedToken) {
            console.log('[Facebook Lead Webhook] Verified successfully by Meta.');
            return res.status(200).send(challenge);
        }

        console.warn(`[Facebook Lead Webhook] Verification failed. Mode=${mode}, Token mismatch.`);
        return res.status(403).json({ status: false, msg: 'Facebook webhook verification failed.' });
    } catch (error) {
        console.error('[Facebook Lead Webhook Verify Error]:', error);
        return res.status(500).send('Internal Server Error');
    }
};

/**
 * POST /webhook/facebook-leads — Receive Meta Lead Ads (leadgen) Webhook Events
 */
const handleFacebookLeadWebhook = async (req, res) => {
    try {
        const settings = await getFacebookLeadSettingsModel();

        // Optional HMAC signature verification when App Secret is configured
        const signatureHeader = req.headers['x-hub-signature-256'];
        if (settings.app_secret && signatureHeader) {
            const rawBody = req.rawBody || Buffer.from(JSON.stringify(req.body || {}));
            const isValid = verifyFacebookSignature(rawBody, signatureHeader, settings.app_secret);
            if (!isValid) {
                console.warn('[Facebook Lead Webhook] Invalid X-Hub-Signature-256 signature. Rejected.');
                return res.status(401).json({ status: false, msg: 'Invalid Meta signature.' });
            }
        }

        if (Number(settings.is_enabled) !== 1) {
            console.log('[Facebook Lead Webhook] Integration is paused in CRM settings. Acknowledged.');
            return res.status(200).send('EVENT_RECEIVED');
        }

        const body = req.body || {};
        console.log('[Facebook Lead Webhook Payload]:', JSON.stringify(body));

        if (body.object === 'page' && Array.isArray(body.entry)) {
            const leadEvents = [];
            for (const entry of body.entry) {
                const entryPageId = entry.id || null;
                const changes = Array.isArray(entry.changes) ? entry.changes : [];
                for (const change of changes) {
                    if (change.field === 'leadgen' && change.value?.leadgen_id) {
                        leadEvents.push({
                            leadgen_id: change.value.leadgen_id,
                            page_id: change.value.page_id || entryPageId,
                            form_id: change.value.form_id || null,
                            ad_id: change.value.ad_id || null
                        });
                    }
                }
            }

            // Process leads asynchronously so Meta receives 200 OK within timeout
            if (leadEvents.length > 0) {
                setImmediate(async () => {
                    for (const ev of leadEvents) {
                        try {
                            await processFacebookLeadEvent({
                                ...ev,
                                settingsOverride: settings
                            });
                        } catch (evErr) {
                            console.error(`[Facebook Lead Webhook] Failed processing leadgen_id=${ev.leadgen_id}:`, evErr.message);
                        }
                    }
                });
            }
        }

        return res.status(200).send('EVENT_RECEIVED');
    } catch (error) {
        console.error('[Facebook Lead Webhook POST Error]:', error);
        return res.status(200).send('EVENT_RECEIVED');
    }
};

/**
 * GET /admin/crm/facebook-leads/settings
 */
const getFacebookLeadSettings = asyncHandler(async (req, res) => {
    const settings = await getFacebookLeadSettingsModel();
    const logData = await getFacebookLeadsLogModel({ page: 1, limit: 1 });

    return res.status(200).json({
        status: true,
        msg: 'Facebook Lead Ads settings retrieved.',
        settings: {
            ...settings,
            has_page_access_token: Boolean(settings.page_access_token),
            has_app_secret: Boolean(settings.app_secret),
            page_access_token_masked: maskSecret(settings.page_access_token),
            app_secret_masked: maskSecret(settings.app_secret),
            page_access_token: '',
            app_secret: ''
        },
        stats: logData.stats
    });
});

/**
 * POST /admin/crm/facebook-leads/settings
 */
const updateFacebookLeadSettings = asyncHandler(async (req, res) => {
    const saved = await saveFacebookLeadSettingsModel(req.body || {}, req.user?.id || null);
    return res.status(200).json({
        status: true,
        msg: 'Facebook Lead Ads settings saved successfully!',
        settings: {
            ...saved,
            has_page_access_token: Boolean(saved.page_access_token),
            has_app_secret: Boolean(saved.app_secret),
            page_access_token_masked: maskSecret(saved.page_access_token),
            app_secret_masked: maskSecret(saved.app_secret),
            page_access_token: '',
            app_secret: ''
        }
    });
});

/**
 * POST /admin/crm/facebook-leads/test-connection
 */
const testFacebookConnection = asyncHandler(async (req, res) => {
    try {
        const current = await getFacebookLeadSettingsModel();
        const effective = {
            ...current,
            page_id: req.body?.page_id ? String(req.body.page_id).trim() : current.page_id,
            page_access_token: (req.body?.page_access_token && !String(req.body.page_access_token).includes('••••'))
                ? String(req.body.page_access_token).trim()
                : current.page_access_token,
            graph_api_version: req.body?.graph_api_version || current.graph_api_version
        };

        const pageInfo = await testFacebookConnectionModel(effective);
        return res.status(200).json({
            status: true,
            msg: `Connected to Facebook Page "${pageInfo.name}" (ID: ${pageInfo.id}) successfully!`,
            page: pageInfo
        });
    } catch (error) {
        return res.status(400).json({
            status: false,
            msg: error.message || 'Could not connect to Meta Graph API.'
        });
    }
});

/**
 * POST /admin/crm/facebook-leads/subscribe-page
 */
const subscribeFacebookPage = asyncHandler(async (req, res) => {
    try {
        const settings = await getFacebookLeadSettingsModel();
        const result = await subscribeFacebookPageWebhookModel(settings);
        return res.status(200).json({
            status: true,
            msg: 'Facebook Page subscribed to leadgen webhook successfully!',
            data: result
        });
    } catch (error) {
        return res.status(400).json({
            status: false,
            msg: error.message || 'Failed to subscribe page to leadgen webhook.'
        });
    }
});

/**
 * GET /admin/crm/facebook-leads/forms
 */
const getFacebookLeadForms = asyncHandler(async (req, res) => {
    try {
        const settings = await getFacebookLeadSettingsModel();
        const forms = await fetchFacebookLeadFormsModel(settings);
        return res.status(200).json({
            status: true,
            msg: 'Facebook Lead Gen forms loaded.',
            forms
        });
    } catch (error) {
        return res.status(400).json({
            status: false,
            msg: error.message || 'Failed to load Facebook Lead forms.'
        });
    }
});

/**
 * POST /admin/crm/facebook-leads/sync-form
 */
const syncFacebookFormLeads = asyncHandler(async (req, res) => {
    try {
        const { form_id, form_name, limit } = req.body || {};
        if (!form_id) {
            return res.status(400).json({ status: false, msg: 'Please select or enter a Facebook Form ID.' });
        }
        const settings = await getFacebookLeadSettingsModel();
        const summary = await syncFacebookFormLeadsModel({ form_id, form_name, limit }, settings);
        return res.status(200).json({
            status: true,
            msg: `Sync complete! Imported ${summary.imported} new lead(s), skipped ${summary.duplicates} duplicate(s).`,
            summary
        });
    } catch (error) {
        return res.status(400).json({
            status: false,
            msg: error.message || 'Failed to sync leads from Facebook form.'
        });
    }
});

/**
 * POST /admin/crm/facebook-leads/simulate
 * Sends a test Facebook lead directly through the CRM pipeline (for verifying Lead Follow-up + WhatsApp welcome)
 */
const simulateFacebookLead = asyncHandler(async (req, res) => {
    try {
        const {
            full_name = 'Facebook Test Lead',
            phone_number,
            email = '',
            destination = 'Sundarban 2N/3D Safari',
            travel_date = '',
            guests = '2',
            campaign_name = 'Sundarban Lead Gen Test Campaign',
            ad_name = 'Test Lead Form Ad'
        } = req.body || {};

        if (!phone_number || !String(phone_number).trim()) {
            return res.status(400).json({ status: false, msg: 'Please provide a phone number to test the Facebook lead flow.' });
        }

        const leadgenId = `test_fb_${Date.now()}`;
        const fieldData = [
            { name: 'full_name', values: [String(full_name).trim()] },
            { name: 'phone_number', values: [String(phone_number).trim()] }
        ];
        if (email) fieldData.push({ name: 'email', values: [String(email).trim()] });
        if (destination) fieldData.push({ name: 'destination', values: [String(destination).trim()] });
        if (travel_date) fieldData.push({ name: 'travel_date', values: [String(travel_date).trim()] });
        if (guests) fieldData.push({ name: 'number_of_persons', values: [String(guests).trim()] });

        const result = await processFacebookLeadEvent({
            leadgen_id: leadgenId,
            form_name: 'Admin Test Simulation',
            leadPayloadOverride: {
                id: leadgenId,
                created_time: new Date().toISOString(),
                campaign_name,
                ad_name,
                field_data: fieldData
            }
        });

        if (!result.success) {
            return res.status(400).json({ status: false, msg: result.error || result.reason || 'Test lead failed.' });
        }

        return res.status(200).json({
            status: true,
            msg: `Test Facebook lead created in Lead Follow-ups (${String(result.lead_type || 'hot').toUpperCase()})${result.whatsapp_sent ? ' and WhatsApp welcome sent!' : '.'}`,
            data: result
        });
    } catch (error) {
        return res.status(500).json({ status: false, msg: error.message || 'Simulation failed.' });
    }
});

/**
 * GET /admin/crm/facebook-leads/logs
 */
const getFacebookLeadsLog = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const search = req.query.search || '';
    const data = await getFacebookLeadsLogModel({ page, limit, search });
    return res.status(200).json({
        status: true,
        msg: 'Facebook leads log retrieved.',
        ...data
    });
});

module.exports = {
    verifyFacebookWebhook,
    handleFacebookLeadWebhook,
    getFacebookLeadSettings,
    updateFacebookLeadSettings,
    testFacebookConnection,
    subscribeFacebookPage,
    getFacebookLeadForms,
    syncFacebookFormLeads,
    simulateFacebookLead,
    getFacebookLeadsLog
};

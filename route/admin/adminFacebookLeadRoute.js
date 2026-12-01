const express = require('express');
const router = express.Router();
const { adminAuthMiddleWare } = require('../../middleware/middleware');
const {
    getFacebookLeadSettings,
    updateFacebookLeadSettings,
    testFacebookConnection,
    subscribeFacebookPage,
    getFacebookLeadForms,
    syncFacebookFormLeads,
    simulateFacebookLead,
    getFacebookLeadsLog
} = require('../../controller/facebookLeadController');

router.get('/settings', adminAuthMiddleWare, getFacebookLeadSettings);
router.post('/settings', adminAuthMiddleWare, updateFacebookLeadSettings);
router.put('/settings', adminAuthMiddleWare, updateFacebookLeadSettings);
router.post('/test-connection', adminAuthMiddleWare, testFacebookConnection);
router.post('/subscribe-page', adminAuthMiddleWare, subscribeFacebookPage);
router.get('/forms', adminAuthMiddleWare, getFacebookLeadForms);
router.post('/sync-form', adminAuthMiddleWare, syncFacebookFormLeads);
router.post('/simulate', adminAuthMiddleWare, simulateFacebookLead);
router.get('/logs', adminAuthMiddleWare, getFacebookLeadsLog);

module.exports = router;

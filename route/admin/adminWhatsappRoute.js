const express = require('express');
const router = express.Router();
const { adminAuthMiddleWare, superAdminAuthMiddleWare } = require('../../middleware/middleware');
const { 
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
} = require('../../controller/admin/whatsappAdminController');

// All endpoints protected with adminAuthMiddleWare
router.get('/contacts', adminAuthMiddleWare, getContacts);
router.post('/contacts/manual', adminAuthMiddleWare, createManualLead);
router.post('/create-lead', adminAuthMiddleWare, createManualLead);
router.get('/messages/:contactId', adminAuthMiddleWare, getMessages);
router.post('/send', adminAuthMiddleWare, sendMessage);
router.get('/stats', adminAuthMiddleWare, getStats);
router.get('/config-status', adminAuthMiddleWare, getConfigStatus);

// WhatsApp OTP & Template Settings Endpoints
router.get('/otp-settings', adminAuthMiddleWare, getWhatsAppOtpSettings);
router.post('/otp-settings', adminAuthMiddleWare, updateWhatsAppOtpSettings);
router.put('/otp-settings', adminAuthMiddleWare, updateWhatsAppOtpSettings);
router.post('/test-otp', adminAuthMiddleWare, sendTestWhatsAppOtp);

// WhatsApp Templates Management
router.get('/templates', adminAuthMiddleWare, getWhatsAppTemplatesList);
router.post('/templates', adminAuthMiddleWare, createWhatsAppTemplateItem);
router.put('/templates/:id', adminAuthMiddleWare, updateWhatsAppTemplateItem);
router.post('/templates/:id/publish', adminAuthMiddleWare, publishWhatsAppTemplateToMeta);
router.post('/templates/:id/status', adminAuthMiddleWare, updateWhatsAppTemplateStatus);
router.get('/templates/sync-meta', adminAuthMiddleWare, syncMetaTemplatesStatus);
router.delete('/templates/:id', adminAuthMiddleWare, deleteWhatsAppTemplateItem);

// Delete Contact / Lead (Admin & Super Admin)
router.delete('/contacts/:contactId', adminAuthMiddleWare, deleteContact);
router.post('/contacts/:contactId/delete', adminAuthMiddleWare, deleteContact);

// Lead Distribution & Assignment Endpoints (Super Admin)
router.get('/lead-managers', adminAuthMiddleWare, getLeadManagers);
router.post('/lead-managers/toggle', adminAuthMiddleWare, toggleLeadManager);
router.post('/assign-lead', adminAuthMiddleWare, assignLead);

module.exports = router;

const express = require('express');
const router = express.Router();
const { verifyFacebookWebhook, handleFacebookLeadWebhook } = require('../controller/facebookLeadController');

// GET: Meta Webhook Verification
router.get('/', verifyFacebookWebhook);

// POST: Meta Lead Ads (leadgen) Inbound Webhook
router.post('/', handleFacebookLeadWebhook);

module.exports = router;

-- Migration 014: Add Forgot Password WhatsApp OTP Template settings to site_settings
ALTER TABLE `site_settings`
    ADD COLUMN IF NOT EXISTS `whatsapp_forgot_template_name` VARCHAR(100) DEFAULT 'otp_verification',
    ADD COLUMN IF NOT EXISTS `whatsapp_forgot_template_language` VARCHAR(20) DEFAULT 'en_US',
    ADD COLUMN IF NOT EXISTS `whatsapp_forgot_template_type` VARCHAR(50) DEFAULT 'authentication',
    ADD COLUMN IF NOT EXISTS `whatsapp_forgot_custom_text` TEXT DEFAULT NULL;

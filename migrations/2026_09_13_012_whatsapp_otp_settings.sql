-- ==========================================================
-- Migration: WhatsApp OTP & Template Settings in site_settings
-- Date: 2026-09-13
-- ==========================================================

ALTER TABLE `site_settings`
    ADD COLUMN IF NOT EXISTS `whatsapp_otp_enabled` TINYINT(1) DEFAULT 1,
    ADD COLUMN IF NOT EXISTS `whatsapp_otp_template_name` VARCHAR(100) DEFAULT 'otp_verification',
    ADD COLUMN IF NOT EXISTS `whatsapp_otp_template_language` VARCHAR(20) DEFAULT 'en_US',
    ADD COLUMN IF NOT EXISTS `whatsapp_otp_template_type` VARCHAR(50) DEFAULT 'authentication',
    ADD COLUMN IF NOT EXISTS `whatsapp_otp_expiry_minutes` INT DEFAULT 10,
    ADD COLUMN IF NOT EXISTS `whatsapp_otp_fallback_sms` TINYINT(1) DEFAULT 1,
    ADD COLUMN IF NOT EXISTS `whatsapp_otp_custom_text` TEXT NULL;

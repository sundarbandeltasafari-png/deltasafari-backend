-- Migration: Add WhatsApp Cloud API Credentials to site_settings
ALTER TABLE site_settings 
ADD COLUMN IF NOT EXISTS whatsapp_access_token TEXT NULL AFTER enable_google_login,
ADD COLUMN IF NOT EXISTS whatsapp_phone_number_id VARCHAR(100) NULL AFTER whatsapp_access_token,
ADD COLUMN IF NOT EXISTS whatsapp_business_account_id VARCHAR(100) NULL AFTER whatsapp_phone_number_id,
ADD COLUMN IF NOT EXISTS whatsapp_verify_token VARCHAR(255) NULL DEFAULT 'deltasafari_wa_verify_2026' AFTER whatsapp_business_account_id,
ADD COLUMN IF NOT EXISTS whatsapp_api_version VARCHAR(20) NULL DEFAULT 'v19.0' AFTER whatsapp_verify_token;

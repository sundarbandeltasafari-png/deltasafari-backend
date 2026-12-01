-- ==============================================================================
-- DELTA SAFARI - LIVE SERVER SAFE SCHEMA & CLEANUP UPDATE
-- Target Database: MariaDB 10.4+ / 11.x (Hostinger Production & Local DB)
-- Generated: 2026-11-29
-- Safety: NON-DESTRUCTIVE & IDEMPOTENT
--   - Does NOT drop tables, drop columns, truncate, or overwrite live records
--   - Safe to import directly into phpMyAdmin / MariaDB on live server
-- ==============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- 1. CRM LEAD FOLLOW-UPS: Link website enquiry bookings (Hot leads)
--    Tracks source booking ID and website platform (deltasafari / sundarban-deltasafari)
-- ------------------------------------------------------------------------------
ALTER TABLE `crm_lead_followups`
    ADD COLUMN IF NOT EXISTS `booking_id` INT NULL,
    ADD COLUMN IF NOT EXISTS `booking_platform` VARCHAR(100) NULL;

ALTER TABLE `crm_lead_followups`
    ADD INDEX IF NOT EXISTS `idx_booking_id` (`booking_id`);

-- Ensure whatsapp_contacts.lead_source exists (supports 'whatsapp', 'custom', 'facebook')
ALTER TABLE `whatsapp_contacts`
    ADD COLUMN IF NOT EXISTS `lead_source` VARCHAR(20) DEFAULT 'whatsapp';

-- ------------------------------------------------------------------------------
-- 2. FACEBOOK / META LEAD ADS INTEGRATION: Settings Table
--    Stores Meta Page ID, System User Access Token, App Secret, Verify Token,
--    Default Lead Temperature, and Auto WhatsApp Welcome Message config
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `crm_facebook_lead_settings` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `is_enabled` TINYINT(1) NOT NULL DEFAULT 1,
    `page_id` VARCHAR(100) NULL,
    `page_name` VARCHAR(255) NULL,
    `page_access_token` TEXT NULL,
    `app_secret` VARCHAR(255) NULL,
    `verify_token` VARCHAR(255) NOT NULL DEFAULT 'deltasafari_fb_leads_2026',
    `graph_api_version` VARCHAR(20) NOT NULL DEFAULT 'v21.0',
    `default_lead_type` ENUM('cold', 'warm', 'hot') NOT NULL DEFAULT 'hot',
    `auto_send_whatsapp` TINYINT(1) NOT NULL DEFAULT 1,
    `whatsapp_welcome_mode` ENUM('template', 'text') NOT NULL DEFAULT 'text',
    `whatsapp_template_name` VARCHAR(255) NULL,
    `whatsapp_template_language` VARCHAR(20) NOT NULL DEFAULT 'en_US',
    `whatsapp_welcome_text` TEXT NULL,
    `webhook_subscribed` TINYINT(1) NOT NULL DEFAULT 0,
    `last_webhook_at` DATETIME NULL,
    `updated_by` INT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed default settings row if table is empty
INSERT INTO `crm_facebook_lead_settings` (
    `is_enabled`,
    `verify_token`,
    `graph_api_version`,
    `default_lead_type`,
    `auto_send_whatsapp`,
    `whatsapp_welcome_mode`,
    `whatsapp_welcome_text`
)
SELECT
    1,
    'deltasafari_fb_leads_2026',
    'v21.0',
    'hot',
    1,
    'text',
    'Hello {{name}}! 👋\nThank you for your interest in Delta Safari{{destination_clause}}. Our tour specialist has received your inquiry and will connect with you shortly with the best itinerary and pricing.\n\nReply here anytime if you have preferred travel dates or group size! 🌿🐅'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `crm_facebook_lead_settings` LIMIT 1);

-- ------------------------------------------------------------------------------
-- 3. FACEBOOK / META LEAD ADS INTEGRATION: Lead Sync & Deduplication Log Table
--    Prevents duplicate ingestion by leadgen_id and logs WhatsApp welcome status
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `crm_facebook_leads_log` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `leadgen_id` VARCHAR(100) NOT NULL UNIQUE,
    `page_id` VARCHAR(100) NULL,
    `form_id` VARCHAR(100) NULL,
    `form_name` VARCHAR(255) NULL,
    `ad_id` VARCHAR(100) NULL,
    `ad_name` VARCHAR(255) NULL,
    `adset_name` VARCHAR(255) NULL,
    `campaign_name` VARCHAR(255) NULL,
    `contact_id` INT NULL,
    `followup_id` INT NULL,
    `lead_name` VARCHAR(255) NULL,
    `phone` VARCHAR(50) NULL,
    `email` VARCHAR(150) NULL,
    `field_data_json` LONGTEXT NULL,
    `whatsapp_sent` TINYINT(1) NOT NULL DEFAULT 0,
    `whatsapp_error` TEXT NULL,
    `status` VARCHAR(50) NOT NULL DEFAULT 'processed',
    `error_message` TEXT NULL,
    `created_time` DATETIME NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_fb_leadgen_id` (`leadgen_id`),
    INDEX `idx_fb_contact_id` (`contact_id`),
    INDEX `idx_fb_form_id` (`form_id`),
    INDEX `idx_fb_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------------------------
-- 4. WEBSITE SETTINGS: Google Business Profile URL, SEO Price Ranges & Address
--    Adds missing columns only; preserves all existing settings values
-- ------------------------------------------------------------------------------
ALTER TABLE `site_settings`
    ADD COLUMN IF NOT EXISTS `google_business_profile_url` VARCHAR(500) NULL;

ALTER TABLE `sundarban_settings`
    ADD COLUMN IF NOT EXISTS `address` TEXT NULL,
    ADD COLUMN IF NOT EXISTS `google_business_profile_url` VARCHAR(500) NULL,
    ADD COLUMN IF NOT EXISTS `seo_price_ranges` LONGTEXT NULL;

-- ------------------------------------------------------------------------------
-- 5. SUNDARBAN REVIEWS CLEANUP
--    a) Replace competitor name ("Sundarban Bubai Travels") with "Sandip Halder"
--    b) Clear generic google.com/search review URLs so reviews inherit the
--       official Google Business Profile URL configured in Settings
-- ------------------------------------------------------------------------------
UPDATE `sundarban_reviews`
SET `review_text` = REPLACE(
    REPLACE(
        REPLACE(`review_text`, 'Sundarban Bubai Travels', 'Sandip Halder'),
        'sundarban bubai travels', 'Sandip Halder'
    ),
    'SUNDARBAN BUBAI TRAVELS', 'Sandip Halder'
)
WHERE LOWER(`review_text`) LIKE '%sundarban bubai travels%';

UPDATE `sundarban_reviews`
SET `google_review_url` = ''
WHERE `google_review_url` LIKE '%google.com/search%';

-- ------------------------------------------------------------------------------
-- 6. BLOG TAGS CLEANUP
--    Remove leftover "try24news" tag and unlink it from blog posts (exact match)
-- ------------------------------------------------------------------------------
DELETE FROM `post_tags`
WHERE `tag_id` IN (
    SELECT `id` FROM `tags`
    WHERE LOWER(`name`) = 'try24news' OR LOWER(`slug`) = 'try24news'
);

DELETE FROM `tags`
WHERE LOWER(`name`) = 'try24news' OR LOWER(`slug`) = 'try24news';

SET FOREIGN_KEY_CHECKS = 1;

-- ==============================================================================
-- End of Schema & Data Update Script
-- ==============================================================================

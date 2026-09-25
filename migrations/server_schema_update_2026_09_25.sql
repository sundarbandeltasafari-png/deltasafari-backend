-- ==============================================================================
-- DELTA SAFARI - SERVER DATABASE SCHEMA UPDATE
-- Target Database: u662254688_deltasafari (Server MariaDB 11.8.9 / MySQL)
-- Generated: 2026-09-25
-- Verified Against: u662254688_deltasafari (3).sql dump & local deltasafari DB
-- ==============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
START TRANSACTION;

-- ------------------------------------------------------------------------------
-- 1. SEO MASTER: Add missing canonical_url column
--    Used for SEO page-level canonical link tags
-- ------------------------------------------------------------------------------
ALTER TABLE `seo_master` 
    ADD COLUMN IF NOT EXISTS `canonical_url` VARCHAR(500) NULL AFTER `og_image`;

-- ------------------------------------------------------------------------------
-- 2. BOOKINGS: Add missing request_type column
--    Accommodates inquiry forms and specific booking request types
-- ------------------------------------------------------------------------------
ALTER TABLE `bookings` 
    ADD COLUMN IF NOT EXISTS `request_type` VARCHAR(255) NULL AFTER `base_price`;

-- ------------------------------------------------------------------------------
-- 3. WITHDRAWAL REQUESTS: Expand status ENUM to include 'COMPLETED'
--    Allows marking approved agent/user payouts as COMPLETED in CRM/wallet workflow
-- ------------------------------------------------------------------------------
ALTER TABLE `withdrawal_requests` 
    MODIFY COLUMN `status` ENUM('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED') DEFAULT 'PENDING';

COMMIT;
SET FOREIGN_KEY_CHECKS = 1;

-- ==============================================================================
-- End of Schema Update Script
-- ==============================================================================

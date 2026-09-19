-- ==========================================================
-- Migration: Packages Master Commission/Platform & Corporate Destinations
-- Date: 2026-09-11
-- ==========================================================

-- 1. Ensure packages_master columns
ALTER TABLE `packages_master`
    ADD COLUMN IF NOT EXISTS `user_commission` DECIMAL(10,2) DEFAULT 500.00,
    ADD COLUMN IF NOT EXISTS `platform` VARCHAR(50) DEFAULT 'both';

-- 2. Ensure corporate destinations in zone
ALTER TABLE `zone`
    ADD COLUMN IF NOT EXISTS `show_in_corporate` INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS `corporate_tag` VARCHAR(255) NULL;

-- 3. Ensure corporate destinations in cities
ALTER TABLE `cities`
    ADD COLUMN IF NOT EXISTS `show_in_corporate` INT DEFAULT 0;

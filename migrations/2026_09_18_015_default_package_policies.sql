-- ==========================================================
-- Migration: Default Package Policies in Site Settings
-- Date: 2026-09-18
-- ==========================================================

ALTER TABLE `site_settings`
    ADD COLUMN IF NOT EXISTS `default_package_policies` LONGTEXT NULL;

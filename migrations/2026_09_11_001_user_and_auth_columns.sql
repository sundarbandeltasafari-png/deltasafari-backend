-- ==========================================================
-- Migration: User Master & Site Settings Auth Columns
-- Date: 2026-09-11
-- ==========================================================

-- 1. Ensure user_master columns exist
ALTER TABLE `user_master` 
    ADD COLUMN IF NOT EXISTS `referral_code` VARCHAR(50) UNIQUE DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `referred_by_id` INT NULL DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `notification_channel` VARCHAR(20) DEFAULT 'email',
    ADD COLUMN IF NOT EXISTS `email` VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS `permision_group_id` INT NULL DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `role_id` INT NULL DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `bio` TEXT NULL,
    ADD COLUMN IF NOT EXISTS `profile_picture` VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS `status` INT DEFAULT 1,
    ADD COLUMN IF NOT EXISTS `admin` INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS `user_type` INT DEFAULT 1,
    ADD COLUMN IF NOT EXISTS `google_id` VARCHAR(255) DEFAULT '',
    ADD COLUMN IF NOT EXISTS `gender` VARCHAR(50) DEFAULT '',
    ADD COLUMN IF NOT EXISTS `address` TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `city` VARCHAR(255) DEFAULT '',
    ADD COLUMN IF NOT EXISTS `profile_pic` VARCHAR(500) DEFAULT '';

-- 2. Ensure site_settings Google Auth columns exist
ALTER TABLE `site_settings`
    ADD COLUMN IF NOT EXISTS `google_client_id` VARCHAR(255) DEFAULT '',
    ADD COLUMN IF NOT EXISTS `google_client_secret` VARCHAR(255) DEFAULT '',
    ADD COLUMN IF NOT EXISTS `google_auth_token` VARCHAR(255) DEFAULT '',
    ADD COLUMN IF NOT EXISTS `enable_google_login` INT DEFAULT 1;

-- ==========================================================
-- Migration: Referral Transactions & Wallet Transactions Tables
-- Date: 2026-09-11
-- ==========================================================

-- 1. Create referral_transactions table
CREATE TABLE IF NOT EXISTS `referral_transactions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `referrer_id` INT NOT NULL,
    `referred_user_id` INT NOT NULL,
    `booking_id` INT NOT NULL,
    `package_id` INT NOT NULL,
    `commission_amount` DECIMAL(10,2) NOT NULL,
    `status` VARCHAR(30) DEFAULT 'CREDITED',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_referrer_id` (`referrer_id`),
    INDEX `idx_referred_user_id` (`referred_user_id`),
    INDEX `idx_booking_id` (`booking_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Create wallet_transactions table
CREATE TABLE IF NOT EXISTS `wallet_transactions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `booking_id` INT NULL,
    `amount` DECIMAL(10,2) NOT NULL,
    `type` VARCHAR(20) NOT NULL,
    `source` VARCHAR(30) DEFAULT 'REFERRAL',
    `description` TEXT,
    `status` VARCHAR(20) DEFAULT 'CREDITED',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

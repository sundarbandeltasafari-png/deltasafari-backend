-- ==========================================================
-- Migration: WhatsApp Contacts and Messages Tables
-- Date: 2026-09-11
-- ==========================================================

-- 1. Create whatsapp_contacts table
CREATE TABLE IF NOT EXISTS `whatsapp_contacts` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `wa_id` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_wa_id` (`wa_id`),
    INDEX `idx_updated_at` (`updated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Ensure lead_source column exists in whatsapp_contacts
ALTER TABLE `whatsapp_contacts`
    ADD COLUMN IF NOT EXISTS `lead_source` VARCHAR(20) DEFAULT 'whatsapp';

-- 2. Create whatsapp_messages table
CREATE TABLE IF NOT EXISTS `whatsapp_messages` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `contact_id` INT NOT NULL,
    `message_id` VARCHAR(255) NULL,
    `sender_type` ENUM('customer', 'business') DEFAULT 'customer',
    `message_text` TEXT NULL,
    `media_url` TEXT NULL,
    `media_type` VARCHAR(50) NULL,
    `timestamp` VARCHAR(50) NULL,
    `status` VARCHAR(50) DEFAULT 'delivered',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_contact_id` (`contact_id`),
    INDEX `idx_message_id` (`message_id`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

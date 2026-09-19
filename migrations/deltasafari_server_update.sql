-- ==============================================================================
-- DELTA SAFARI & SUNDARBAN DELTA SAFARI
-- COMPLETE MASTER SERVER DATABASE UPDATE SCRIPT
-- Generated: 2026-09-19
-- Compatibility: MySQL 5.7+, MySQL 8.0+, MySQL 8.4+, MariaDB 10.2+
-- Description: Complete schema updates, tables, columns, indexes, routes, permissions,
--              CRM system, WhatsApp marketing, invoices, tasks, notices, team chat,
--              and full Sundarban Delta Safari website data & initial seeds.
--
-- Usage Instructions:
--   1. phpMyAdmin: Go to your database -> "Import" tab -> Browse and upload this file -> "Go".
--   2. MySQL CLI:  mysql -u username -p database_name < deltasafari_server_update.sql
--   3. Navicat / DBeaver: Open SQL editor, paste and run all.
--
-- SAFE TO EXECUTE: Fully idempotent. Running this script multiple times will NOT
-- duplicate records or produce errors.
-- ==============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- HELPER STORED PROCEDURE: Add column safely if not exists
-- (Guarantees full compatibility across all MySQL 5.7+, 8.0+, and MariaDB versions)
-- ------------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS `ds_add_col`;
DELIMITER $$
CREATE PROCEDURE `ds_add_col`(
    IN p_tbl VARCHAR(64),
    IN p_col VARCHAR(64),
    IN p_def TEXT
)
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
          AND TABLE_NAME = p_tbl 
          AND COLUMN_NAME = p_col
    ) THEN
        SET @query = CONCAT('ALTER TABLE `', p_tbl, '` ADD COLUMN `', p_col, '` ', p_def);
        PREPARE stmt FROM @query;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END IF;
END$$
DELIMITER ;

-- ==============================================================================
-- 1. BASE TABLES: Ensure user_master & site_settings exist
-- ==============================================================================
CREATE TABLE IF NOT EXISTS `user_master` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `first_name` VARCHAR(255) NULL,
    `last_name` VARCHAR(255) NULL,
    `email` VARCHAR(255) NULL,
    `phone` VARCHAR(50) NULL,
    `password` VARCHAR(255) NULL,
    `referralcode` VARCHAR(50) NULL,
    `status` INT DEFAULT 1,
    `admin` INT DEFAULT 0,
    `user_type` INT DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_user_email` (`email`),
    INDEX `idx_user_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `site_settings` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `site_title` VARCHAR(255) NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Add user_master Missing Columns
CALL ds_add_col('user_master', 'referral_code', 'VARCHAR(50) DEFAULT NULL');
CALL ds_add_col('user_master', 'referred_by_id', 'INT NULL DEFAULT NULL');
CALL ds_add_col('user_master', 'notification_channel', "VARCHAR(20) DEFAULT 'email'");
CALL ds_add_col('user_master', 'email', 'VARCHAR(255) NULL');
CALL ds_add_col('user_master', 'permision_group_id', 'INT NULL DEFAULT NULL');
CALL ds_add_col('user_master', 'role_id', 'INT NULL DEFAULT NULL');
CALL ds_add_col('user_master', 'bio', 'TEXT NULL');
CALL ds_add_col('user_master', 'profile_picture', 'VARCHAR(255) NULL');
CALL ds_add_col('user_master', 'status', 'INT DEFAULT 1');
CALL ds_add_col('user_master', 'admin', 'INT DEFAULT 0');
CALL ds_add_col('user_master', 'user_type', 'INT DEFAULT 1');
CALL ds_add_col('user_master', 'google_id', "VARCHAR(255) DEFAULT ''");
CALL ds_add_col('user_master', 'gender', "VARCHAR(50) DEFAULT ''");
CALL ds_add_col('user_master', 'address', 'TEXT DEFAULT NULL');
CALL ds_add_col('user_master', 'city', "VARCHAR(255) DEFAULT ''");
CALL ds_add_col('user_master', 'profile_pic', "VARCHAR(500) DEFAULT ''");
CALL ds_add_col('user_master', 'wallet_balance', 'DECIMAL(10,2) DEFAULT 0.00');
CALL ds_add_col('user_master', 'bank_name', 'VARCHAR(255) NULL');
CALL ds_add_col('user_master', 'account_number', 'VARCHAR(255) NULL');
CALL ds_add_col('user_master', 'ifsc_code', 'VARCHAR(50) NULL');
CALL ds_add_col('user_master', 'account_holder', 'VARCHAR(255) NULL');
CALL ds_add_col('user_master', 'upi_id', 'VARCHAR(255) NULL');

-- Add site_settings Missing Columns
CALL ds_add_col('site_settings', 'google_client_id', "VARCHAR(255) DEFAULT ''");
CALL ds_add_col('site_settings', 'google_client_secret', "VARCHAR(255) DEFAULT ''");
CALL ds_add_col('site_settings', 'google_auth_token', "VARCHAR(255) DEFAULT ''");
CALL ds_add_col('site_settings', 'enable_google_login', 'INT DEFAULT 1');
CALL ds_add_col('site_settings', 'whatsapp_access_token', 'TEXT NULL');
CALL ds_add_col('site_settings', 'whatsapp_phone_number_id', 'VARCHAR(100) NULL');
CALL ds_add_col('site_settings', 'whatsapp_business_account_id', 'VARCHAR(100) NULL');
CALL ds_add_col('site_settings', 'whatsapp_verify_token', "VARCHAR(255) NULL DEFAULT 'deltasafari_wa_verify_2026'");
CALL ds_add_col('site_settings', 'whatsapp_api_version', "VARCHAR(20) NULL DEFAULT 'v19.0'");
CALL ds_add_col('site_settings', 'whatsapp_otp_enabled', 'TINYINT(1) DEFAULT 1');
CALL ds_add_col('site_settings', 'whatsapp_otp_template_name', "VARCHAR(100) DEFAULT 'otp_verification'");
CALL ds_add_col('site_settings', 'whatsapp_otp_template_language', "VARCHAR(20) DEFAULT 'en_US'");
CALL ds_add_col('site_settings', 'whatsapp_otp_template_type', "VARCHAR(50) DEFAULT 'authentication'");
CALL ds_add_col('site_settings', 'whatsapp_otp_expiry_minutes', 'INT DEFAULT 10');
CALL ds_add_col('site_settings', 'whatsapp_otp_fallback_sms', 'TINYINT(1) DEFAULT 1');
CALL ds_add_col('site_settings', 'whatsapp_otp_custom_text', 'TEXT NULL');
CALL ds_add_col('site_settings', 'whatsapp_forgot_template_name', "VARCHAR(100) DEFAULT 'otp_verification'");
CALL ds_add_col('site_settings', 'whatsapp_forgot_template_language', "VARCHAR(20) DEFAULT 'en_US'");
CALL ds_add_col('site_settings', 'whatsapp_forgot_template_type', "VARCHAR(50) DEFAULT 'authentication'");
CALL ds_add_col('site_settings', 'whatsapp_forgot_custom_text', 'TEXT DEFAULT NULL');
CALL ds_add_col('site_settings', 'default_package_policies', 'LONGTEXT NULL');

-- ==============================================================================
-- 2. PACKAGES MASTER, DESTINATIONS (ZONE & CITIES) & WISHLIST
-- ==============================================================================
CREATE TABLE IF NOT EXISTS `packages_master` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NULL,
    `status` INT DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `zone` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NULL,
    `status` INT DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `cities` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NULL,
    `is_active` INT DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CALL ds_add_col('packages_master', 'user_commission', 'DECIMAL(10,2) DEFAULT 500.00');
CALL ds_add_col('packages_master', 'platform', "VARCHAR(50) DEFAULT 'both'");
CALL ds_add_col('zone', 'show_in_corporate', 'INT DEFAULT 0');
CALL ds_add_col('zone', 'corporate_tag', 'VARCHAR(255) NULL');
CALL ds_add_col('zone', 'tourist_guide', 'LONGTEXT NULL');
CALL ds_add_col('cities', 'show_in_corporate', 'INT DEFAULT 0');
CALL ds_add_col('cities', 'tourist_guide', 'LONGTEXT NULL');

-- Wishlist / Saved Packages
CREATE TABLE IF NOT EXISTS `saved_packages` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `package_id` INT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_saved_user` (`user_id`),
    INDEX `idx_saved_pkg` (`package_id`),
    UNIQUE KEY `user_pkg_unique` (`user_id`, `package_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ==============================================================================
-- 3. REFERRAL TRANSACTIONS, WALLET TRANSACTIONS & WITHDRAWALS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS `referral_transactions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `referrer_id` INT NOT NULL,
    `referred_user_id` INT NOT NULL,
    `booking_id` INT NOT NULL,
    `package_id` INT NOT NULL,
    `commission_amount` DECIMAL(10,2) NOT NULL,
    `status` VARCHAR(30) DEFAULT 'CREDITED',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_ref_referrer` (`referrer_id`),
    INDEX `idx_ref_referred` (`referred_user_id`),
    INDEX `idx_ref_booking` (`booking_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `wallet_transactions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `booking_id` INT NULL,
    `amount` DECIMAL(10,2) NOT NULL,
    `type` VARCHAR(20) NOT NULL,
    `source` VARCHAR(50) DEFAULT 'COMMISSION',
    `description` TEXT,
    `status` VARCHAR(20) DEFAULT 'CREDITED',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_wallet_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `withdrawal_requests` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `amount` DECIMAL(10,2) NOT NULL,
    `account_holder` VARCHAR(255) NULL,
    `bank_name` VARCHAR(255) NULL,
    `account_number` VARCHAR(255) NULL,
    `ifsc_code` VARCHAR(50) NULL,
    `upi_id` VARCHAR(255) NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED') DEFAULT 'PENDING',
    `admin_remarks` TEXT NULL,
    `transaction_ref` VARCHAR(255) NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_withdrawal_user` (`user_id`),
    INDEX `idx_withdrawal_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ==============================================================================
-- 4. HOLIDAY ENQUIRIES & CORPORATE LEAD ENQUIRIES
-- ==============================================================================
CREATE TABLE IF NOT EXISTS `holiday_enquiries` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(255) NULL,
    `name` VARCHAR(255) NULL,
    `email` VARCHAR(255) NULL,
    `phone` VARCHAR(50) NULL,
    `destination` VARCHAR(255) NULL,
    `departure_city` VARCHAR(100) NULL,
    `travel_date` VARCHAR(100) NULL,
    `duration_days` INT DEFAULT 1,
    `duration_nights` INT DEFAULT 0,
    `adults_count` INT DEFAULT 1,
    `adults` VARCHAR(50) NULL,
    `children_count` INT DEFAULT 0,
    `children` VARCHAR(50) NULL,
    `infants_count` INT DEFAULT 0,
    `hotel_category` VARCHAR(100) NULL,
    `meal_plan` VARCHAR(100) NULL,
    `cab_type` VARCHAR(100) NULL,
    `include_flights` INT DEFAULT 0,
    `budget` VARCHAR(100) NULL,
    `message` TEXT NULL,
    `status` VARCHAR(50) DEFAULT 'Pending',
    `platform` VARCHAR(100) DEFAULT 'deltasafari',
    `user_id` INT DEFAULT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_holiday_status` (`status`),
    INDEX `idx_holiday_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CALL ds_add_col('holiday_enquiries', 'booking_ref', 'VARCHAR(50) NULL');
CALL ds_add_col('holiday_enquiries', 'full_name', 'VARCHAR(255) NULL');
CALL ds_add_col('holiday_enquiries', 'name', 'VARCHAR(255) NULL');
CALL ds_add_col('holiday_enquiries', 'email', 'VARCHAR(255) NULL');
CALL ds_add_col('holiday_enquiries', 'phone', 'VARCHAR(50) NULL');
CALL ds_add_col('holiday_enquiries', 'destination', 'VARCHAR(255) NULL');
CALL ds_add_col('holiday_enquiries', 'departure_city', 'VARCHAR(100) NULL');
CALL ds_add_col('holiday_enquiries', 'travel_date', 'VARCHAR(100) NULL');
CALL ds_add_col('holiday_enquiries', 'duration_days', 'INT DEFAULT 1');
CALL ds_add_col('holiday_enquiries', 'duration_nights', 'INT DEFAULT 0');
CALL ds_add_col('holiday_enquiries', 'adults_count', 'INT DEFAULT 1');
CALL ds_add_col('holiday_enquiries', 'adults', 'VARCHAR(50) NULL');
CALL ds_add_col('holiday_enquiries', 'children_count', 'INT DEFAULT 0');
CALL ds_add_col('holiday_enquiries', 'children', 'VARCHAR(50) NULL');
CALL ds_add_col('holiday_enquiries', 'infants_count', 'INT DEFAULT 0');
CALL ds_add_col('holiday_enquiries', 'hotel_category', 'VARCHAR(100) NULL');
CALL ds_add_col('holiday_enquiries', 'meal_plan', 'VARCHAR(100) NULL');
CALL ds_add_col('holiday_enquiries', 'cab_type', 'VARCHAR(100) NULL');
CALL ds_add_col('holiday_enquiries', 'include_flights', 'INT DEFAULT 0');
CALL ds_add_col('holiday_enquiries', 'budget', 'VARCHAR(100) NULL');
CALL ds_add_col('holiday_enquiries', 'message', 'TEXT NULL');
CALL ds_add_col('holiday_enquiries', 'status', "VARCHAR(50) DEFAULT 'Pending'");
CALL ds_add_col('holiday_enquiries', 'platform', "VARCHAR(100) DEFAULT 'deltasafari'");
CALL ds_add_col('holiday_enquiries', 'user_id', 'INT DEFAULT NULL');

CREATE TABLE IF NOT EXISTS `corporate_lead_enquiries` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT DEFAULT NULL,
    `booking_reference` VARCHAR(50) NULL,
    `company_name` VARCHAR(255) NULL,
    `full_name` VARCHAR(255) NULL,
    `email` VARCHAR(255) NULL,
    `phone` VARCHAR(50) NULL,
    `city` VARCHAR(100) NULL,
    `trip_type` VARCHAR(100) NULL,
    `destination` VARCHAR(255) NULL,
    `departure_city` VARCHAR(100) NULL,
    `departure_date` VARCHAR(100) NULL,
    `travel_window` VARCHAR(100) NULL,
    `duration_days` INT DEFAULT 1,
    `duration_nights` INT DEFAULT 0,
    `adults_count` INT DEFAULT 1,
    `male_count` INT DEFAULT 0,
    `female_count` INT DEFAULT 0,
    `total_employees` INT DEFAULT 1,
    `children_count` INT DEFAULT 0,
    `infants_count` INT DEFAULT 0,
    `hotel_category` VARCHAR(100) NULL,
    `room_sharing` VARCHAR(100) NULL,
    `meal_plan` VARCHAR(100) NULL,
    `cab_type` VARCHAR(100) NULL,
    `include_flights` INT DEFAULT 0,
    `include_train` INT DEFAULT 0,
    `budget_band` VARCHAR(100) NULL,
    `special_notes` TEXT NULL,
    `status` VARCHAR(50) DEFAULT 'PENDING',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_corp_status` (`status`),
    INDEX `idx_corp_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ==============================================================================
-- 5. BOOKINGS, CRM INVOICES & PAYMENTS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS `bookings` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NULL DEFAULT NULL,
    `user_type` INT DEFAULT 1,
    `package_id` INT NULL DEFAULT NULL,
    `customer_name` VARCHAR(255) NULL,
    `customer_email` VARCHAR(255) NULL,
    `customer_phone` VARCHAR(50) NULL,
    `customer_comment` TEXT NULL,
    `total_travelers` INT DEFAULT 1,
    `travelers` LONGTEXT NULL,
    `departure_date` VARCHAR(100) NULL,
    `base_price` DECIMAL(10,2) DEFAULT 0.00,
    `actual_price` DECIMAL(10,2) DEFAULT 0.00,
    `total_cost` DECIMAL(10,2) DEFAULT 0.00,
    `currency` VARCHAR(20) DEFAULT 'INR',
    `booking_type` VARCHAR(50) DEFAULT 'DIRECT_RAZORPAY',
    `payment_method` VARCHAR(50) DEFAULT 'RAZORPAY',
    `payment_status` VARCHAR(50) DEFAULT 'PENDING',
    `razorpay_order_id` VARCHAR(100) NULL,
    `razorpay_payment_id` VARCHAR(100) NULL,
    `razorpay_signature` VARCHAR(255) NULL,
    `booking_status` INT DEFAULT 1,
    `invoice_number` VARCHAR(100) NULL,
    `commission_amount` DECIMAL(10,2) DEFAULT 0.00,
    `commission_status` INT DEFAULT 0,
    `admin_notes` TEXT NULL,
    `email_sent_to_user` INT DEFAULT 0,
    `email_sent_to_admin` INT DEFAULT 0,
    `platform` VARCHAR(100) DEFAULT 'deltasafari',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_bk_user` (`user_id`),
    INDEX `idx_bk_pkg` (`package_id`),
    INDEX `idx_bk_order` (`razorpay_order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CALL ds_add_col('bookings', 'user_id', 'INT NULL DEFAULT NULL');
CALL ds_add_col('bookings', 'user_type', 'INT DEFAULT 1');
CALL ds_add_col('bookings', 'package_id', 'INT NULL DEFAULT NULL');
CALL ds_add_col('bookings', 'customer_name', 'VARCHAR(255) NULL');
CALL ds_add_col('bookings', 'customer_email', 'VARCHAR(255) NULL');
CALL ds_add_col('bookings', 'customer_phone', 'VARCHAR(50) NULL');
CALL ds_add_col('bookings', 'customer_comment', 'TEXT NULL');
CALL ds_add_col('bookings', 'total_travelers', 'INT DEFAULT 1');
CALL ds_add_col('bookings', 'travelers', 'LONGTEXT NULL');
CALL ds_add_col('bookings', 'departure_date', 'VARCHAR(100) NULL');
CALL ds_add_col('bookings', 'base_price', 'DECIMAL(10,2) DEFAULT 0.00');
CALL ds_add_col('bookings', 'actual_price', 'DECIMAL(10,2) DEFAULT 0.00');
CALL ds_add_col('bookings', 'total_cost', 'DECIMAL(10,2) DEFAULT 0.00');
CALL ds_add_col('bookings', 'currency', "VARCHAR(20) DEFAULT 'INR'");
CALL ds_add_col('bookings', 'booking_type', "VARCHAR(50) DEFAULT 'DIRECT_RAZORPAY'");
CALL ds_add_col('bookings', 'payment_method', "VARCHAR(50) DEFAULT 'RAZORPAY'");
CALL ds_add_col('bookings', 'payment_status', "VARCHAR(50) DEFAULT 'PENDING'");
CALL ds_add_col('bookings', 'razorpay_order_id', 'VARCHAR(100) NULL');
CALL ds_add_col('bookings', 'razorpay_payment_id', 'VARCHAR(100) NULL');
CALL ds_add_col('bookings', 'razorpay_signature', 'VARCHAR(255) NULL');
CALL ds_add_col('bookings', 'booking_status', 'INT DEFAULT 1');
CALL ds_add_col('bookings', 'invoice_number', 'VARCHAR(100) NULL');
CALL ds_add_col('bookings', 'commission_amount', 'DECIMAL(10,2) DEFAULT 0.00');
CALL ds_add_col('bookings', 'commission_status', 'INT DEFAULT 0');
CALL ds_add_col('bookings', 'admin_notes', 'TEXT NULL');
CALL ds_add_col('bookings', 'email_sent_to_user', 'INT DEFAULT 0');
CALL ds_add_col('bookings', 'email_sent_to_admin', 'INT DEFAULT 0');
CALL ds_add_col('bookings', 'platform', "VARCHAR(100) DEFAULT 'deltasafari'");

-- CRM Invoices Table
CREATE TABLE IF NOT EXISTS `crm_invoices` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `invoice_no` VARCHAR(100) UNIQUE NOT NULL,
    `invoice_date` DATE NOT NULL,
    `contact_id` INT NULL,
    `customer_name` VARCHAR(255) NOT NULL,
    `customer_address` VARCHAR(255) DEFAULT 'West Bengal',
    `customer_phone` VARCHAR(50) NOT NULL,
    `customer_email` VARCHAR(255) NULL,
    `pickup_drop` VARCHAR(255) DEFAULT 'Canning',
    `package_name` VARCHAR(255) NULL,
    `number_of_pax` INT DEFAULT 1,
    `room_required` VARCHAR(255) DEFAULT '1 AC',
    `food_preference` VARCHAR(255) DEFAULT 'Non Veg',
    `departure_date_text` VARCHAR(255) NULL,
    `items_json` JSON NOT NULL,
    `subtotal` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `gst_percent` DECIMAL(5,2) DEFAULT 0.00,
    `gst_amount` DECIMAL(10,2) DEFAULT 0.00,
    `discount_amount` DECIMAL(10,2) DEFAULT 0.00,
    `advance_note` VARCHAR(255) DEFAULT '',
    `advance_received` DECIMAL(10,2) DEFAULT 0.00,
    `total_due_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `payment_status` ENUM('pending', 'unpaid', 'partial', 'paid') DEFAULT 'partial',
    `razorpay_payment_link_id` VARCHAR(100) NULL,
    `razorpay_payment_url` TEXT NULL,
    `whatsapp_message_sent` TINYINT(1) DEFAULT 0,
    `whatsapp_sent_at` DATETIME NULL,
    `bank_details_text` TEXT NULL,
    `terms_text` TEXT NULL,
    `created_by` INT NOT NULL,
    `previously_paid_amount` DECIMAL(10,2) DEFAULT 0.00,
    `previous_payments_note` TEXT NULL,
    `payment_method` VARCHAR(50) DEFAULT NULL,
    `payment_note` TEXT DEFAULT NULL,
    `payment_proof_file` TEXT DEFAULT NULL,
    `payment_verified_by` INT DEFAULT NULL,
    `payment_verified_at` DATETIME DEFAULT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_inv_date` (`invoice_date`),
    INDEX `idx_inv_phone` (`customer_phone`),
    INDEX `idx_inv_contact` (`contact_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CALL ds_add_col('crm_invoices', 'package_name', 'VARCHAR(255) NULL');
CALL ds_add_col('crm_invoices', 'razorpay_payment_link_id', 'VARCHAR(100) NULL');
CALL ds_add_col('crm_invoices', 'razorpay_payment_url', 'TEXT NULL');
CALL ds_add_col('crm_invoices', 'whatsapp_message_sent', 'TINYINT(1) DEFAULT 0');
CALL ds_add_col('crm_invoices', 'whatsapp_sent_at', 'DATETIME NULL');
CALL ds_add_col('crm_invoices', 'previously_paid_amount', 'DECIMAL(10,2) DEFAULT 0.00');
CALL ds_add_col('crm_invoices', 'previous_payments_note', 'TEXT NULL');
CALL ds_add_col('crm_invoices', 'payment_method', 'VARCHAR(50) DEFAULT NULL');
CALL ds_add_col('crm_invoices', 'payment_note', 'TEXT DEFAULT NULL');
CALL ds_add_col('crm_invoices', 'payment_proof_file', 'TEXT DEFAULT NULL');
CALL ds_add_col('crm_invoices', 'payment_verified_by', 'INT DEFAULT NULL');
CALL ds_add_col('crm_invoices', 'payment_verified_at', 'DATETIME DEFAULT NULL');

-- CRM Invoice Configuration Table
CREATE TABLE IF NOT EXISTS `crm_invoice_config` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `company_name` VARCHAR(255) DEFAULT 'DELTA SAFARI',
    `tagline` VARCHAR(255) DEFAULT 'WHERE EXPECTATIONS MEET REALITY',
    `logo_url` VARCHAR(255) DEFAULT '',
    `address` TEXT NULL,
    `msme_reg` VARCHAR(255) DEFAULT 'UDYAM-WB-18-0109198',
    `trade_licence` VARCHAR(255) DEFAULT '767',
    `mobile_numbers` VARCHAR(255) DEFAULT '+91 7029533240 & +91 6297603562',
    `email` VARCHAR(255) DEFAULT 'sundarban.deltasafari@gmail.com',
    `website` VARCHAR(255) DEFAULT 'deltasafari.in',
    `bank_name` VARCHAR(255) DEFAULT 'STATE BANK OF INDIA',
    `account_holder` VARCHAR(255) DEFAULT 'SANDIP HALDER',
    `account_number` VARCHAR(255) DEFAULT '34193984830',
    `ifsc_code` VARCHAR(255) DEFAULT 'SBIN0011367',
    `upi_id` VARCHAR(255) DEFAULT '',
    `default_gst_percent` DECIMAL(5,2) DEFAULT 0.00,
    `terms_conditions` TEXT NULL,
    `invoice_prefix` VARCHAR(50) DEFAULT 'INV-00',
    `next_invoice_number` INT DEFAULT 30019,
    `razorpay_key_id` VARCHAR(255) DEFAULT 'rzp_test_RQWjJm9q5lEiA8',
    `razorpay_key_secret` VARCHAR(255) DEFAULT 'XwAWgPdeymk9XLHqndmSD27c',
    `razorpay_webhook_secret` VARCHAR(255) DEFAULT 'R2aj8d4H3KwkKjkNO12FQ7B2',
    `auto_send_whatsapp_invoice` TINYINT(1) DEFAULT 1,
    `default_whatsapp_template_id` INT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CALL ds_add_col('crm_invoice_config', 'razorpay_key_id', "VARCHAR(255) DEFAULT 'rzp_test_RQWjJm9q5lEiA8'");
CALL ds_add_col('crm_invoice_config', 'razorpay_key_secret', "VARCHAR(255) DEFAULT 'XwAWgPdeymk9XLHqndmSD27c'");
CALL ds_add_col('crm_invoice_config', 'razorpay_webhook_secret', "VARCHAR(255) DEFAULT 'R2aj8d4H3KwkKjkNO12FQ7B2'");
CALL ds_add_col('crm_invoice_config', 'auto_send_whatsapp_invoice', 'TINYINT(1) DEFAULT 1');
CALL ds_add_col('crm_invoice_config', 'default_whatsapp_template_id', 'INT NULL');

-- Seed Default Invoice Config
INSERT IGNORE INTO `crm_invoice_config` 
(`id`, `company_name`, `tagline`, `address`, `msme_reg`, `trade_licence`, `mobile_numbers`, `email`, `website`, `bank_name`, `account_holder`, `account_number`, `ifsc_code`, `invoice_prefix`, `next_invoice_number`, `auto_send_whatsapp_invoice`)
VALUES 
(1, 'DELTA SAFARI', 'WHERE EXPECTATIONS MEET REALITY', 'Canning, Herobhanga, South 24 Parganas - 743329', 'UDYAM-WB-18-0109198', '767', '+91 7029533240 & +91 6297603562', 'sundarban.deltasafari@gmail.com', 'deltasafari.in', 'STATE BANK OF INDIA', 'SANDIP HALDER', '34193984830', 'SBIN0011367', 'INV-00', 30019, 1);

-- CRM Invoice Payments Table
CREATE TABLE IF NOT EXISTS `crm_invoice_payments` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `invoice_id` INT NOT NULL,
    `payment_status` ENUM('pending', 'unpaid', 'partial', 'paid') NOT NULL,
    `payment_method` VARCHAR(50) DEFAULT NULL,
    `amount` DECIMAL(10,2) DEFAULT 0.00,
    `payment_note` TEXT DEFAULT NULL,
    `proof_file` TEXT DEFAULT NULL,
    `recorded_by` INT DEFAULT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_pay_inv` (`invoice_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- CRM WhatsApp Templates Table
CREATE TABLE IF NOT EXISTS `crm_whatsapp_templates` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `category` VARCHAR(50) DEFAULT 'invoice',
    `template_text` TEXT NOT NULL,
    `is_default` TINYINT(1) DEFAULT 0,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_tmpl_cat` (`category`),
    INDEX `idx_tmpl_def` (`is_default`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `crm_whatsapp_templates` (`id`, `name`, `title`, `category`, `template_text`, `is_default`)
VALUES 
(1, 'Official Invoice with Razorpay Payment Link', 'Invoice & Booking Confirmation (Default)', 'invoice', 'Hello {{customer_name}},\n\n🎉 Greetings from *DELTA SAFARI*! Your Sundarban safari booking has been generated.\n\nHere are your official booking & invoice details:\n📄 *Invoice No:* {{invoice_no}}\n📦 *Package:* {{package_name}}\n👥 *Total Members:* {{pax}}\n🏨 *Accommodation:* {{rooms}}\n📅 *Booking / Travel Date:* {{departure_date}}\n📍 *Pickup & Drop:* {{pickup_drop}}\n\n💰 *Total Package Cost:* ₹{{total_amount}}\n💵 *Advance Received:* ₹{{advance_amount}}\n💳 *Remaining Due Balance:* ₹{{due_amount}}\n\n👇 *Pay Your Booking Amount Securely via Razorpay Payment Link:*\n{{payment_link}}\n_(Supports GooglePay, PhonePe, Paytm, UPI, Cards, NetBanking)_\n\nThank you for choosing *DELTA SAFARI*!\n\n🌐 Website: {{website}}\n📞 Support: {{contact_number}}', 1)
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

INSERT INTO `crm_whatsapp_templates` (`id`, `name`, `title`, `category`, `template_text`, `is_default`)
VALUES 
(2, 'Advance Payment Request', 'Advance Payment & Package Details', 'invoice', 'Dear {{customer_name}},\n\nThank you for booking your Sundarban holiday with *DELTA SAFARI*!\n\n📄 *Invoice No:* {{invoice_no}}\n📦 *Package:* {{package_name}}\n👥 *Guests:* {{pax}}\n📅 *Travel Dates:* {{departure_date}}\n💰 *Total Amount:* ₹{{total_amount}}\n💵 *Advance Required:* ₹{{advance_amount}}\n\n💳 *Click here to pay Advance via Razorpay:*\n{{payment_link}}\n\nPlease complete payment to confirm your luxury cottage and boat permits.\n\nBest Regards,\n*DELTA SAFARI*\n📞 {{contact_number}}', 0)
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

INSERT INTO `crm_whatsapp_templates` (`id`, `name`, `title`, `category`, `template_text`, `is_default`)
VALUES 
(3, 'Due Payment Reminder', 'Payment Due Balance Reminder', 'invoice', 'Hello {{customer_name}},\n\nThis is a gentle payment reminder for your upcoming safari with *DELTA SAFARI* on *{{departure_date}}*.\n\n📄 *Invoice No:* {{invoice_no}}\n📦 *Package:* {{package_name}}\n💳 *Due Balance Amount:* ₹{{due_amount}}\n\n👇 Pay securely using this Razorpay link:\n{{payment_link}}\n\nFeel free to reply if you need any assistance!\n*DELTA SAFARI*', 0)
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- ==============================================================================
-- 6. HOTELS MASTER & PACKAGE HOTEL JUNCTION
-- ==============================================================================
CREATE TABLE IF NOT EXISTS `hotels_master` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NULL,
    `star_rating` INT DEFAULT 3,
    `hotel_type` VARCHAR(100) DEFAULT 'Resort',
    `city_id` INT NULL,
    `city_name` VARCHAR(100) NULL,
    `zone_id` INT NULL,
    `zone_name` VARCHAR(100) NULL,
    `address` VARCHAR(255) NULL,
    `starting_price` DECIMAL(10,2) DEFAULT 0.00,
    `main_image` VARCHAR(255) NULL,
    `images` LONGTEXT NULL,
    `amenities` LONGTEXT NULL,
    `room_types` LONGTEXT NULL,
    `description` LONGTEXT NULL,
    `check_in_time` VARCHAR(50) DEFAULT '12:00 PM',
    `check_out_time` VARCHAR(50) DEFAULT '11:00 AM',
    `contact_number` VARCHAR(50) NULL,
    `contact_email` VARCHAR(100) NULL,
    `meta_title` VARCHAR(255) NULL,
    `meta_description` TEXT NULL,
    `tags` VARCHAR(255) NULL,
    `status` INT DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_ht_slug` (`slug`),
    INDEX `idx_ht_city` (`city_id`),
    INDEX `idx_ht_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `package_reference_hotels` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `package_id` INT NOT NULL,
    `hotel_id` INT NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_pkg_ref_id` (`package_id`),
    INDEX `idx_hotel_ref_id` (`hotel_id`),
    UNIQUE KEY `uniq_pkg_hotel` (`package_id`, `hotel_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO `hotels_master` 
(`id`, `name`, `slug`, `star_rating`, `hotel_type`, `city_name`, `zone_name`, `address`, `starting_price`, `main_image`, `amenities`, `room_types`, `description`, `check_in_time`, `check_out_time`, `status`)
VALUES 
(1, 'Sundarban Tiger Camp Eco Resort', 'sundarban-tiger-camp-eco-resort', 4, 'Eco Resort', 'Dayapur', 'Sundarban', 'Dayapur Island, Opp. Sajnekhali Watchtower, Sundarban, West Bengal', 2800.00, '/assets/img/innerpages/hotel-dt-gallery-img1.jpg', 
'["Free High-Speed Wi-Fi","Air Conditioned Cottages","Multi-Cuisine Restaurant","24/7 Power Backup","Safari Boat Jetty Transfer","River View Balcony","Campfire & Folk Baul Show","Tea/Coffee Maker","Hot Water Geyser"]', 
'[{"name":"Deluxe AC Mud Cottage","price":2800,"features":"King Bed, Riverfront Balcony, Attached Washroom, AC"},{"name":"Executive Mangrove Suite","price":4200,"features":"Private Deck, Bathtub, Garden View, Complimentary Breakfast"}]', 
'Nestled right in the heart of nature across Sajnekhali Tiger Reserve, Sundarban Tiger Camp Eco Resort offers authentic tribal architecture combined with modern comforts.', '12:00 PM', '11:00 AM', 1),
(2, 'Pakhiralay Riverside Retreat & Spa', 'pakhiralay-riverside-retreat-and-spa', 4, 'Resort', 'Pakhiralay', 'Sundarban', 'Pakhiralay Main Road, Near Tourist Jetty, Gosaba, Sundarban', 3200.00, '/assets/img/innerpages/hotel-dt-gallery-img2.jpg', 
'["Swimming Pool","Air Conditioned Luxury Rooms","River-Facing Dining Deck","24/7 Room Service","Spa & Wellness Center","Complimentary Breakfast","Free Wi-Fi","Doctor on Call"]', 
'[{"name":"Luxury Riverfront Room","price":3500,"features":"Scenic River View, King Bed, Minibar, Smart TV"},{"name":"Royal Forest Villa","price":5500,"features":"Jacuzzi, Private Lawn, Butler Service, 24hr In-Room Dining"}]', 
'A premium riverfront resort located just minutes from the main boat boarding point.', '12:00 PM', '10:30 AM', 1);

INSERT IGNORE INTO `package_reference_hotels` (`package_id`, `hotel_id`)
SELECT p.`id`, 1 FROM `packages_master` p
UNION ALL
SELECT p.`id`, 2 FROM `packages_master` p;

-- ==============================================================================
-- 7. WHATSAPP CLOUD API & CRM LEAD FOLLOW-UP ENGINE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS `whatsapp_contacts` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `wa_id` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NULL,
    `assigned_to` INT NULL,
    `assigned_at` DATETIME NULL,
    `lead_source` VARCHAR(20) DEFAULT 'whatsapp',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_wa_id` (`wa_id`),
    INDEX `idx_assigned` (`assigned_to`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CALL ds_add_col('whatsapp_contacts', 'assigned_to', 'INT NULL');
CALL ds_add_col('whatsapp_contacts', 'assigned_at', 'DATETIME NULL');
CALL ds_add_col('whatsapp_contacts', 'lead_source', "VARCHAR(20) DEFAULT 'whatsapp'");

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
    INDEX `idx_msg_contact` (`contact_id`),
    INDEX `idx_msg_id` (`message_id`),
    INDEX `idx_msg_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_lead_followups` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `contact_id` INT NOT NULL UNIQUE,
    `lead_name` VARCHAR(255) NULL,
    `phone` VARCHAR(50) NULL,
    `email` VARCHAR(100) NULL,
    `lead_type` ENUM('cold', 'warm', 'hot') NOT NULL DEFAULT 'warm',
    `travel_date` DATE NULL,
    `booking_days` INT DEFAULT 1,
    `travel_destination` VARCHAR(255) NULL,
    `adults` INT DEFAULT 1,
    `children` INT DEFAULT 0,
    `infants` INT DEFAULT 0,
    `number_of_persons` INT DEFAULT 1,
    `total_rooms` INT DEFAULT 1,
    `room_details` LONGTEXT NULL,
    `package_name` VARCHAR(255) NULL,
    `package_rate` VARCHAR(100) NULL,
    `is_converted` TINYINT(1) DEFAULT 0,
    `converted_at` DATETIME NULL,
    `converted_by` INT NULL,
    `converted_amount` VARCHAR(100) NULL,
    `extra_discount` DECIMAL(10,2) DEFAULT 0.00,
    `conversion_note` TEXT NULL,
    `extra_note` TEXT NULL,
    `next_followup_date` DATE NULL,
    `last_followup_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `last_followup_by` INT NULL,
    `created_by` INT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_crm_contact` (`contact_id`),
    INDEX `idx_crm_lead_type` (`lead_type`),
    INDEX `idx_crm_converted` (`is_converted`),
    INDEX `idx_crm_next_fu` (`next_followup_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CALL ds_add_col('crm_lead_followups', 'booking_days', 'INT DEFAULT 1');
CALL ds_add_col('crm_lead_followups', 'adults', 'INT DEFAULT 1');
CALL ds_add_col('crm_lead_followups', 'children', 'INT DEFAULT 0');
CALL ds_add_col('crm_lead_followups', 'infants', 'INT DEFAULT 0');
CALL ds_add_col('crm_lead_followups', 'number_of_persons', 'INT DEFAULT 1');
CALL ds_add_col('crm_lead_followups', 'total_rooms', 'INT DEFAULT 1');
CALL ds_add_col('crm_lead_followups', 'room_details', 'LONGTEXT NULL');
CALL ds_add_col('crm_lead_followups', 'package_name', 'VARCHAR(255) NULL');
CALL ds_add_col('crm_lead_followups', 'package_rate', 'VARCHAR(100) NULL');
CALL ds_add_col('crm_lead_followups', 'is_converted', 'TINYINT(1) DEFAULT 0');
CALL ds_add_col('crm_lead_followups', 'converted_at', 'DATETIME NULL');
CALL ds_add_col('crm_lead_followups', 'converted_by', 'INT NULL');
CALL ds_add_col('crm_lead_followups', 'converted_amount', 'VARCHAR(100) NULL');
CALL ds_add_col('crm_lead_followups', 'extra_discount', 'DECIMAL(10,2) DEFAULT 0.00');
CALL ds_add_col('crm_lead_followups', 'conversion_note', 'TEXT NULL');

CREATE TABLE IF NOT EXISTS `crm_lead_followup_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `followup_id` INT NULL,
    `contact_id` INT NOT NULL,
    `admin_user_id` INT NOT NULL,
    `lead_type` VARCHAR(50) NOT NULL,
    `note` TEXT NULL,
    `next_followup_date` DATE NULL,
    `travel_date` DATE NULL,
    `booking_days` INT DEFAULT 1,
    `travel_destination` VARCHAR(255) NULL,
    `adults` INT DEFAULT 1,
    `children` INT DEFAULT 0,
    `infants` INT DEFAULT 0,
    `number_of_persons` INT DEFAULT 1,
    `total_rooms` INT DEFAULT 1,
    `room_details` LONGTEXT NULL,
    `package_name` VARCHAR(255) NULL,
    `package_rate` VARCHAR(100) NULL,
    `extra_discount` DECIMAL(10,2) DEFAULT 0.00,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_log_ct` (`contact_id`),
    INDEX `idx_log_adm` (`admin_user_id`),
    INDEX `idx_log_dt` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CALL ds_add_col('crm_lead_followup_logs', 'booking_days', 'INT DEFAULT 1');
CALL ds_add_col('crm_lead_followup_logs', 'adults', 'INT DEFAULT 1');
CALL ds_add_col('crm_lead_followup_logs', 'children', 'INT DEFAULT 0');
CALL ds_add_col('crm_lead_followup_logs', 'infants', 'INT DEFAULT 0');
CALL ds_add_col('crm_lead_followup_logs', 'room_details', 'LONGTEXT NULL');
CALL ds_add_col('crm_lead_followup_logs', 'package_name', 'VARCHAR(255) NULL');
CALL ds_add_col('crm_lead_followup_logs', 'package_rate', 'VARCHAR(100) NULL');
CALL ds_add_col('crm_lead_followup_logs', 'extra_discount', 'DECIMAL(10,2) DEFAULT 0.00');

CREATE TABLE IF NOT EXISTS `crm_lead_distribution_settings` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL UNIQUE,
    `is_active` TINYINT DEFAULT 1,
    `leads_count` INT DEFAULT 0,
    `last_assigned_at` DATETIME NULL DEFAULT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_ld_active` (`is_active`),
    INDEX `idx_ld_count` (`leads_count`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `whatsapp_campaigns` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `campaign_name` VARCHAR(255) NOT NULL,
    `message_text` TEXT NOT NULL,
    `media_url` TEXT NULL,
    `media_type` VARCHAR(50) NULL,
    `cta_url` VARCHAR(255) NULL,
    `cta_text` VARCHAR(100) NULL,
    `target_audience_type` VARCHAR(50) DEFAULT 'selected',
    `target_filter_json` JSON NULL,
    `total_recipients` INT DEFAULT 0,
    `total_sent` INT DEFAULT 0,
    `total_delivered` INT DEFAULT 0,
    `total_failed` INT DEFAULT 0,
    `status` ENUM('draft', 'scheduled', 'processing', 'completed', 'cancelled') DEFAULT 'completed',
    `scheduled_at` DATETIME NULL,
    `sent_at` DATETIME NULL,
    `created_by` INT NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_camp_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `whatsapp_campaign_recipients` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `campaign_id` INT NOT NULL,
    `contact_id` INT NOT NULL,
    `phone` VARCHAR(50) NOT NULL,
    `recipient_name` VARCHAR(255) NULL,
    `status` ENUM('pending', 'sent', 'delivered', 'failed') DEFAULT 'pending',
    `message_id` VARCHAR(255) NULL,
    `error_message` TEXT NULL,
    `sent_at` DATETIME NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_rcp_camp` (`campaign_id`),
    INDEX `idx_rcp_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_peak_dates` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `peak_type` VARCHAR(50) DEFAULT 'peak',
    `surge_percentage` INT DEFAULT 0,
    `color` VARCHAR(50) DEFAULT '#dc2626',
    `notes` TEXT NULL,
    `created_by` INT NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_pk_start` (`start_date`),
    INDEX `idx_pk_end` (`end_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ==============================================================================
-- 8. INTERNAL CRM MODULES: TASKS, NOTICES & TEAM CHAT
-- ==============================================================================
CREATE TABLE IF NOT EXISTS `crm_tasks` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `task_code` VARCHAR(50) NOT NULL UNIQUE,
    `title` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `assigned_to` INT NOT NULL,
    `created_by` INT NOT NULL,
    `priority` ENUM('urgent', 'high', 'medium', 'low') NOT NULL DEFAULT 'medium',
    `status` ENUM('todo', 'in_progress', 'review', 'completed', 'cancelled') NOT NULL DEFAULT 'todo',
    `category` VARCHAR(100) NOT NULL DEFAULT 'General',
    `due_date` DATE NULL,
    `due_time` VARCHAR(20) NULL,
    `checklists_json` JSON NULL,
    `lead_contact_id` INT NULL,
    `lead_name` VARCHAR(255) NULL,
    `lead_phone` VARCHAR(50) NULL,
    `completed_at` DATETIME NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_tsk_assign` (`assigned_to`),
    INDEX `idx_tsk_status` (`status`),
    INDEX `idx_tsk_due` (`due_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_task_activities` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `task_id` INT NOT NULL,
    `user_id` INT NOT NULL,
    `activity_type` ENUM('comment', 'status_change', 'reassign', 'checklist_update', 'created') NOT NULL DEFAULT 'comment',
    `content` TEXT NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_act_task` (`task_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_task_reads` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `task_id` INT NOT NULL,
    `user_id` INT NOT NULL,
    `read_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `unique_user_task` (`user_id`, `task_id`),
    INDEX `idx_tr_task` (`task_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_notices` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `content` TEXT NOT NULL,
    `notice_type` ENUM('alert', 'important', 'announcement', 'operational', 'general') NOT NULL DEFAULT 'general',
    `category` VARCHAR(100) NOT NULL DEFAULT 'General',
    `is_pinned` TINYINT(1) DEFAULT 0,
    `is_active` TINYINT(1) DEFAULT 1,
    `expires_at` DATE NULL,
    `attachment_url` VARCHAR(255) NULL,
    `created_by` INT NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_nt_pinned` (`is_pinned`),
    INDEX `idx_nt_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_notice_reads` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `notice_id` INT NOT NULL,
    `user_id` INT NOT NULL,
    `read_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `idx_notice_user` (`notice_id`, `user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_chat_conversations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `type` ENUM('direct', 'group') NOT NULL DEFAULT 'direct',
    `title` VARCHAR(255) NULL,
    `created_by` INT NOT NULL,
    `last_message` TEXT NULL,
    `last_message_at` DATETIME NULL,
    `last_message_sender_id` INT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_cc_type` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_chat_participants` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `conversation_id` INT NOT NULL,
    `user_id` INT NOT NULL,
    `joined_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `last_read_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `idx_conv_user` (`conversation_id`, `user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_chat_messages` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `conversation_id` INT NOT NULL,
    `sender_id` INT NOT NULL,
    `message_type` ENUM('text', 'image', 'file', 'emoji', 'system') NOT NULL DEFAULT 'text',
    `message` TEXT NULL,
    `file_url` VARCHAR(255) NULL,
    `file_name` VARCHAR(255) NULL,
    `file_size` VARCHAR(50) NULL,
    `file_type` VARCHAR(50) NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_cm_conv` (`conversation_id`),
    INDEX `idx_cm_sender` (`sender_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Ensure default Team Hub Channel exists
INSERT INTO `crm_chat_conversations` (`id`, `type`, `title`, `created_by`, `last_message`, `last_message_at`)
SELECT 1, 'group', 'Delta Safari Team Hub', 1, 'Welcome to Delta Safari Team Hub! Collaborate, share files, and communicate in real-time. 🐅✨', NOW()
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `crm_chat_conversations` WHERE `title` = 'Delta Safari Team Hub' LIMIT 1);

-- ==============================================================================
-- 9. ADMIN NAVIGATION ROUTES, PERMISSION GROUPS & ACCESS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS `main_routes` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `route` VARCHAR(255) NULL,
    `viewpath` VARCHAR(255) NULL,
    `status` INT DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_mr_viewpath` (`viewpath`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CALL ds_add_col('main_routes', 'route', 'VARCHAR(255) NULL');
CALL ds_add_col('main_routes', 'viewpath', 'VARCHAR(255) NULL');

CREATE TABLE IF NOT EXISTS `permision_group` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `status` INT DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `permision_route` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `permision_group_id` INT NOT NULL,
    `route` INT NOT NULL,
    `view_route` INT DEFAULT 0,
    `add_route` INT DEFAULT 0,
    `edit_route` INT DEFAULT 0,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_pr_group` (`permision_group_id`),
    INDEX `idx_pr_route` (`route`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `addresses` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `street` VARCHAR(255) NULL,
    `city` VARCHAR(100) NULL,
    `state` VARCHAR(100) NULL,
    `zip_code` VARCHAR(50) NULL,
    `country` VARCHAR(100) NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_addr_uid` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `socials` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `platform` VARCHAR(100) NULL,
    `url` TEXT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_soc_uid` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed main_routes if not existing
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Dashboards', '/dashboard', '/dashboard', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/dashboard' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Cities', '/cities', '/cities', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/cities' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Destination', '/zone', '/zone', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/zone' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Package', '/package', '/package', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/package' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Hotels', '/hotels', '/hotels', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/hotels' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Calendar', '/calendar', '/calendar', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/calendar' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Bookings', '/bookings', '/bookings', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/bookings' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Corporate Lead', '/corporate-lead', '/corporate-lead', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/corporate-lead' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Custom Package', '/custom-package', '/custom-package', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/custom-package' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Website Settings', '/websitesettings', '/websitesettings', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/websitesettings' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'General Settings', '/generalsettings', '/generalsettings', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/generalsettings' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'FAQ Pages', '/faqpages', '/faqpages', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/faqpages' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'SEO Pages', '/seopages', '/seopages', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/seopages' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Common Pages', '/commonpages', '/commonpages', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/commonpages' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Contacts', '/contacts', '/contacts', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/contacts' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Users', '/users', '/users', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/users' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Permision Group', '/permision', '/permision', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/permision' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Admin Users', '/adminusers', '/adminusers', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/adminusers' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Referral Program', '/referrals', '/referrals', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/referrals' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Sundarban Delta Safari', '/sundarban', '/sundarban', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/sundarban' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Sundarban Dashboard', '/sundarban/dashboard', '/sundarban/dashboard', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/sundarban/dashboard' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Sundarban Website Settings', '/sundarban/settings', '/sundarban/settings', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/sundarban/settings' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Sundarban Customized Leads', '/sundarban/leads', '/sundarban/leads', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/sundarban/leads' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Sundarban Packages', '/sundarban/packages', '/sundarban/packages', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/sundarban/packages' LIMIT 1);
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'WhatsApp Settings', '/whatsapp-settings', '/whatsapp-settings', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/whatsapp-settings' LIMIT 1);

-- Ensure permissions granted to active permission groups for essential routes
INSERT INTO `permision_route` (`permision_group_id`, `route`, `view_route`, `add_route`, `edit_route`)
SELECT pg.id, mr.id, 1, 1, 1
FROM `permision_group` pg
CROSS JOIN `main_routes` mr
WHERE mr.viewpath IN ('/zone', '/sundarban', '/sundarban/dashboard', '/sundarban/settings', '/sundarban/leads', '/sundarban/packages', '/whatsapp-settings')
  AND NOT EXISTS (
      SELECT 1 FROM `permision_route` pr 
      WHERE pr.permision_group_id = pg.id AND (pr.route = mr.id OR pr.route = mr.viewpath)
  );

-- ==============================================================================
-- 10. SUNDARBAN DELTA SAFARI WEBSITE DATA, BRANDING & SEED DATA
-- ==============================================================================
CREATE TABLE IF NOT EXISTS `sundarban_settings` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `site_title` VARCHAR(255) DEFAULT 'Sundarban Delta Safari',
    `tagline` VARCHAR(500) DEFAULT 'Official Sundarban Wildlife Boat Safari & Luxury Tour Booking',
    `header_logo` VARCHAR(500) NULL DEFAULT NULL,
    `footer_logo` VARCHAR(500) NULL DEFAULT NULL,
    `mobile_logo` VARCHAR(500) NULL DEFAULT NULL,
    `favicon` VARCHAR(500) NULL DEFAULT NULL,
    `apple_touch_icon` VARCHAR(500) NULL DEFAULT NULL,
    `phone_1` VARCHAR(50) DEFAULT '+91 82405 52853',
    `phone_2` VARCHAR(50) DEFAULT '+91 98300 00000',
    `whatsapp_number` VARCHAR(50) DEFAULT '918240552853',
    `email` VARCHAR(150) DEFAULT 'booking@sundarbandeltasafari.com',
    `address` TEXT NULL,
    `hero_badge` VARCHAR(150) DEFAULT 'Official Sundarban Eco-Tourism Specialist',
    `hero_title` VARCHAR(500) DEFAULT 'Witness the Majesty of Royal Bengal Tigers in Untamed Mangroves',
    `hero_subtitle` TEXT NULL,
    `about_title` VARCHAR(255) DEFAULT 'Pioneers in Sustainable Mangrove Expeditions Since 2012',
    `about_description` TEXT NULL,
    `about_experience_years` INT DEFAULT 12,
    `about_happy_travelers` INT DEFAULT 18500,
    `facebook_url` VARCHAR(255) DEFAULT 'https://facebook.com',
    `instagram_url` VARCHAR(255) DEFAULT 'https://instagram.com',
    `youtube_url` VARCHAR(255) DEFAULT 'https://youtube.com',
    `tripadvisor_url` VARCHAR(255) DEFAULT 'https://tripadvisor.com',
    `meta_title` VARCHAR(255) DEFAULT 'Sundarban Delta Safari | Luxury Sundarban Boat Tour & Package Booking',
    `meta_description` TEXT NULL,
    `meta_keywords` TEXT NULL,
    `guide_data` LONGTEXT NULL,
    `about_mission` TEXT NULL,
    `about_vision` TEXT NULL,
    `about_pillars` LONGTEXT NULL,
    `kolkata_office_address` TEXT NULL,
    `godkhali_office_address` TEXT NULL,
    `support_hours` VARCHAR(150) DEFAULT '24/7 Available (7 Days a Week)',
    `emergency_contact` VARCHAR(100) NULL,
    `map_embed_url` TEXT NULL,
    `google_client_id` VARCHAR(255) NULL DEFAULT NULL,
    `google_client_secret` VARCHAR(255) NULL DEFAULT NULL,
    `enable_google_login` TINYINT(1) DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CALL ds_add_col('sundarban_settings', 'header_logo', 'VARCHAR(500) NULL DEFAULT NULL');
CALL ds_add_col('sundarban_settings', 'footer_logo', 'VARCHAR(500) NULL DEFAULT NULL');
CALL ds_add_col('sundarban_settings', 'mobile_logo', 'VARCHAR(500) NULL DEFAULT NULL');
CALL ds_add_col('sundarban_settings', 'favicon', 'VARCHAR(500) NULL DEFAULT NULL');
CALL ds_add_col('sundarban_settings', 'apple_touch_icon', 'VARCHAR(500) NULL DEFAULT NULL');
CALL ds_add_col('sundarban_settings', 'guide_data', 'LONGTEXT NULL');
CALL ds_add_col('sundarban_settings', 'about_mission', 'TEXT NULL');
CALL ds_add_col('sundarban_settings', 'about_vision', 'TEXT NULL');
CALL ds_add_col('sundarban_settings', 'about_pillars', 'LONGTEXT NULL');
CALL ds_add_col('sundarban_settings', 'kolkata_office_address', 'TEXT NULL');
CALL ds_add_col('sundarban_settings', 'godkhali_office_address', 'TEXT NULL');
CALL ds_add_col('sundarban_settings', 'support_hours', "VARCHAR(150) DEFAULT '24/7 Available (7 Days a Week)'");
CALL ds_add_col('sundarban_settings', 'emergency_contact', 'VARCHAR(100) NULL');
CALL ds_add_col('sundarban_settings', 'map_embed_url', 'TEXT NULL');
CALL ds_add_col('sundarban_settings', 'google_client_id', 'VARCHAR(255) NULL DEFAULT NULL');
CALL ds_add_col('sundarban_settings', 'google_client_secret', 'VARCHAR(255) NULL DEFAULT NULL');
CALL ds_add_col('sundarban_settings', 'enable_google_login', 'TINYINT(1) DEFAULT 1');

CREATE TABLE IF NOT EXISTS `sundarban_gallery` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `caption` TEXT NULL,
    `category` VARCHAR(100) DEFAULT 'Wildlife',
    `image_url` VARCHAR(500) NOT NULL,
    `sort_order` INT DEFAULT 0,
    `is_active` TINYINT(1) DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `sundarban_faqs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `question` TEXT NOT NULL,
    `answer` TEXT NOT NULL,
    `category` VARCHAR(100) DEFAULT 'General',
    `sort_order` INT DEFAULT 0,
    `is_active` TINYINT(1) DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `sundarban_reviews` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `author_name` VARCHAR(150) NOT NULL,
    `author_role` VARCHAR(150) DEFAULT 'Google Reviewer',
    `author_image` VARCHAR(500) NULL,
    `rating` INT DEFAULT 5,
    `review_date` VARCHAR(100) NULL,
    `title` VARCHAR(255) NULL,
    `review_text` TEXT NOT NULL,
    `google_review_url` VARCHAR(1000) NULL,
    `is_featured` TINYINT(1) DEFAULT 1,
    `is_active` TINYINT(1) DEFAULT 1,
    `sort_order` INT DEFAULT 0,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `sundarban_page_seo` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `page_key` VARCHAR(100) NOT NULL UNIQUE,
    `page_name` VARCHAR(150) NOT NULL,
    `page_url` VARCHAR(255) NOT NULL,
    `meta_title` VARCHAR(255) NULL,
    `meta_description` TEXT NULL,
    `meta_keywords` TEXT NULL,
    `og_title` VARCHAR(255) NULL,
    `og_description` TEXT NULL,
    `og_image` VARCHAR(500) NULL,
    `canonical_url` VARCHAR(500) NULL,
    `robots` VARCHAR(100) DEFAULT 'index, follow',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed sundarban_settings row 1
INSERT INTO `sundarban_settings` (
    `id`, `site_title`, `tagline`, `header_logo`, `footer_logo`, `mobile_logo`, `favicon`, `apple_touch_icon`, `phone_1`, `phone_2`, `whatsapp_number`, `email`, `address`, `hero_badge`, `hero_title`, `hero_subtitle`, `about_title`, `about_description`, `about_experience_years`, `about_happy_travelers`, `facebook_url`, `instagram_url`, `youtube_url`, `tripadvisor_url`, `meta_title`, `meta_description`, `meta_keywords`, `guide_data`, `about_mission`, `about_vision`, `about_pillars`, `kolkata_office_address`, `godkhali_office_address`, `support_hours`, `emergency_contact`, `map_embed_url`, `google_client_id`, `google_client_secret`, `enable_google_login`
) VALUES (
    1, 'Sundarban Delta Safari - Premier Wildlife & Boat Safaris', 'Experience the Wild Majesty of Royal Bengal Tigers & Mangrove Waters', 'images/logo_DS.png', NULL, NULL, NULL, NULL, '+91 98300 12345', '+91 98300 54321', '+91 98300 12345', 'sundarban@deltasafari.in', 'Delta Safari Booking Hub: Kolkata & Godkhali Ferry Ghat, Sundarban, West Bengal, India', 'Govt. Authorized Sundarban Safari Operator', 'Discover the Wild Wonders of Sundarban', 'Customized & All-Inclusive Sundarban Safari Packages. Royal Bengal Tiger spotting, luxury houseboats, mangrove creek cruising, watchtowers, and authentic Bengali cuisine.', 'The Ultimate Sundarban Wildlife Experience', 'Sundarban Delta Safari is dedicated solely to offering breathtaking, safe, and ecologically sustainable expeditions through the UNESCO World Heritage Sundarban Mangrove Forest. From thrilling boat safaris along narrow estuarine creeks to serene sunset cruises and birdwatching, our experienced naturalists and certified captains ensure an unforgettable adventure.', 12, 15000, 'https://facebook.com', 'https://instagram.com', 'https://youtube.com', 'https://tripadvisor.com', 'Sundarban Tour Packages 2026 | Best Sundarban Delta Safari Booking', 'Book official Sundarban tour packages with Delta Safari. 1N/2D, 2N/3D, 3N/4D safari packages with Kolkata pickup, luxury boats, watchtowers, village walks, and tiger tracking.', 'sundarban tour, sundarban delta safari, sundarban package, sundarban boat safari, royal bengal tiger safari, sundarban booking', '{"seasons":[{"badge":"Peak Season","badge_color":"success","title":"October to March (Winter)","description":"Pleasant weather (15°C - 25°C), cool river breezes, and highest tiger basking sightings along muddy riverbanks during sunny low tides. Ideal for birdwatching and wildlife photography."},{"badge":"Shoulder Season","badge_color":"warning","title":"April to June (Summer)","description":"Warmer days, but animals frequently visit sweet-water ponds inside watchtower compounds (Sudhanyakhali, Dobanki) to drink water, providing concentrated sighting opportunities."},{"badge":"Green Season","badge_color":"info","title":"July to September (Monsoon)","description":"The mangroves turn lush and emerald green. The Hilsa (Ilish) fish festival takes place, making it a feast for foodies and lovers of dramatic monsoon photography."}],"ways_to_reach":[{"title":"Way-1: By Road from Kolkata","icon":"ri-car-line","description":"Distance is approx 85 km from Kolkata. Drive via Baruipur - Canning - Basanti highway to Godkhali Ferry Ghat (approx 3 to 3.5 hours)."},{"title":"Way-2: By Local Train","icon":"ri-train-line","description":"Board local Canning suburban trains from Sealdah South Station (approx 1 hr 15 mins). From Canning Station, shared autos and cabs reach Godkhali in 45 mins."},{"title":"Way-3: From Kolkata Airport (CCU)","icon":"ri-flight-takeoff-line","description":"Netaji Subhash Chandra Bose Airport is approx 100 km from Godkhali. Direct AC cab or scheduled package pickup takes you straight to the boarding jetty."}],"watchtowers":[{"name":"Sajnekhali Watchtower","highlight":"Mangrove Interpretation Centre, Crocodile Pond & Sweet-Water Hole"},{"name":"Sudhanyakhali Watchtower","highlight":"Highest tiger sighting rate overlooking sweet-water drinking pond"},{"name":"Dobanki Canopy Walk","highlight":"Elevated 496-meter caged walkway half a kilometer into tree canopy"},{"name":"Burirdabri Watchtower","highlight":"Mud-walk cage trail bordering Bangladesh border with panoramic views"}],"safari_rules":["No single-use plastics allowed inside the forest reserve.","Life jackets are mandatory while navigating in tidal rivers.","Do not play loud music or make disturbing noises inside creeks.","Do not throw food or feed any wild animals from boats.","Smoking or lighting fire onboard safari vessels is strictly prohibited.","Boats cannot navigate after sunset as per Forest Department rules."]}', 'To protect and celebrate the unique Sundarban mangrove ecosystem by pioneering zero-emission, safe, and ecologically sensitive expeditions that directly empower local coastal communities and forest rangers.', 'To be India’s premier mangrove wilderness tour operator, renowned globally for conservation ethics, authentic wildlife sightings, world-class hospitality, and sustainable luxury boat travel.', NULL, 'Salt Lake Sector V & Indian Museum Pickup Hub, Kolkata, West Bengal - 700091', 'Godkhali Ferry Ghat, Opposite Gosaba Island, South 24 Parganas, West Bengal - 743370', '24/7 Available (7 Days a Week)', '+91 98300 12345', NULL, NULL, NULL, 1
) ON DUPLICATE KEY UPDATE
    site_title = 'Sundarban Delta Safari - Premier Wildlife & Boat Safaris',
    tagline = 'Experience the Wild Majesty of Royal Bengal Tigers & Mangrove Waters',
    header_logo = 'images/logo_DS.png',
    phone_1 = '+91 98300 12345',
    phone_2 = '+91 98300 54321',
    whatsapp_number = '+91 98300 12345',
    email = 'sundarban@deltasafari.in',
    address = 'Delta Safari Booking Hub: Kolkata & Godkhali Ferry Ghat, Sundarban, West Bengal, India',
    hero_badge = 'Govt. Authorized Sundarban Safari Operator',
    hero_title = 'Discover the Wild Wonders of Sundarban',
    hero_subtitle = 'Customized & All-Inclusive Sundarban Safari Packages. Royal Bengal Tiger spotting, luxury houseboats, mangrove creek cruising, watchtowers, and authentic Bengali cuisine.',
    about_title = 'The Ultimate Sundarban Wildlife Experience',
    about_description = 'Sundarban Delta Safari is dedicated solely to offering breathtaking, safe, and ecologically sustainable expeditions through the UNESCO World Heritage Sundarban Mangrove Forest. From thrilling boat safaris along narrow estuarine creeks to serene sunset cruises and birdwatching, our experienced naturalists and certified captains ensure an unforgettable adventure.',
    about_experience_years = 12,
    about_happy_travelers = 15000,
    facebook_url = 'https://facebook.com',
    instagram_url = 'https://instagram.com',
    youtube_url = 'https://youtube.com',
    tripadvisor_url = 'https://tripadvisor.com',
    meta_title = 'Sundarban Tour Packages 2026 | Best Sundarban Delta Safari Booking',
    meta_description = 'Book official Sundarban tour packages with Delta Safari. 1N/2D, 2N/3D, 3N/4D safari packages with Kolkata pickup, luxury boats, watchtowers, village walks, and tiger tracking.',
    meta_keywords = 'sundarban tour, sundarban delta safari, sundarban package, sundarban boat safari, royal bengal tiger safari, sundarban booking',
    guide_data = VALUES(guide_data),
    about_mission = VALUES(about_mission),
    about_vision = VALUES(about_vision),
    kolkata_office_address = 'Salt Lake Sector V & Indian Museum Pickup Hub, Kolkata, West Bengal - 700091',
    godkhali_office_address = 'Godkhali Ferry Ghat, Opposite Gosaba Island, South 24 Parganas, West Bengal - 743370',
    support_hours = '24/7 Available (7 Days a Week)',
    emergency_contact = '+91 98300 12345',
    google_client_id = NULL,
    google_client_secret = NULL,
    enable_google_login = 1;

-- Seed Page SEO data
INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES 
('home', 'Home Page', '/', 'Sundarban Delta Safari | Official Sundarban Eco Tour & Boat Safari', 'Book official Sundarban tour packages with Delta Safari. 1N/2D, 2N/3D, 3N/4D safari packages with Kolkata pickup, luxury boats, watchtowers, village walks, and tiger tracking.', 'sundarban safari, sundarban package booking, godkhali boat cruise, royal bengal tiger tour, sundarban customized tour', 'Sundarban Delta Safari | Untamed Mangrove Expeditions', 'Witness the Majesty of Royal Bengal Tigers in Untamed Mangroves. Exclusive luxury houseboat cruises and verified naturalists.', NULL, 'https://sundarbandeltasafari.com/', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = VALUES(`page_name`), `meta_title` = VALUES(`meta_title`), `meta_description` = VALUES(`meta_description`);

INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES 
('packages', 'All Tour Packages', '/packages', 'Sundarban Tour Packages | 1 Night 2 Days, 2 Nights 3 Days Safari Deals', 'Browse all-inclusive Sundarban safari tour packages. Daily departures from Kolkata and Godkhali with meals, boat cruise, forest permits, and resort stays.', 'sundarban tour packages, 1 night 2 days sundarban, 2 nights 3 days sundarban tour, godkhali boat safari', 'Sundarban Tour Packages 2026 | Delta Safari', 'All-inclusive packages covering Sajnekhali, Sudhanyakhali, Dobanki canopy walk, and local village experiences.', NULL, 'https://sundarbandeltasafari.com/packages', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = VALUES(`page_name`), `meta_title` = VALUES(`meta_title`), `meta_description` = VALUES(`meta_description`);

INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES 
('guide', 'Safari & Travel Guide', '/guide', 'Sundarban Travel Guide | Watchtowers, Safari Rules & Wildlife Calendar', 'Everything you need to know about visiting the Sundarbans: Sajnekhali, Sudhanyakhali, Dobanki watchtowers, best time for tiger sighting, and travel tips.', 'sundarban travel guide, how to reach sundarban, godkhali ferry ghat, best time to visit sundarbans, tiger sighting rules', 'Complete Sundarban Safari & Travel Guide', 'Essential travel advice on high tides, watchtowers, tiger spotting seasons, and reaching Godkhali from Kolkata.', NULL, 'https://sundarbandeltasafari.com/guide', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = VALUES(`page_name`), `meta_title` = VALUES(`meta_title`), `meta_description` = VALUES(`meta_description`);

INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES 
('gallery', 'Photo & Video Gallery', '/gallery', 'Sundarban Safari Photo & Video Gallery | Sundarban Delta Safari', 'Stunning captures of Royal Bengal Tigers, saltwater crocodiles, kingfishers, luxury safari boats, and mangrove sunsets.', 'sundarban photos, royal bengal tiger photos, sundarban wildlife photography, mangrove images', 'Sundarban Wildlife & River Gallery', 'Explore candid moments captured by our naturalists deep inside the mangrove waterways and watchtowers.', NULL, 'https://sundarbandeltasafari.com/gallery', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = VALUES(`page_name`), `meta_title` = VALUES(`meta_title`), `meta_description` = VALUES(`meta_description`);

INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES 
('about', 'About Us', '/about', 'About Us | Sundarban Delta Safari - Pioneers in Mangrove Ecotourism', 'Learn about Sundarban Delta Safari, our mission for mangrove conservation, seasoned naturalists, and certified green fleet operating in the UNESCO World Heritage site.', 'about sundarban delta safari, delta safari eco tourism, sunderban tour operator, licensed sundarban guide', 'About Sundarban Delta Safari | Ecotourism Specialists', 'Preserving Sundarbans while delivering unforgettable wilderness expeditions with safety, comfort, and authenticity.', NULL, 'https://sundarbandeltasafari.com/about', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = VALUES(`page_name`), `meta_title` = VALUES(`meta_title`), `meta_description` = VALUES(`meta_description`);

INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES 
('faq', 'Sundarban FAQs', '/faq', 'Sundarban Safari FAQ | Permits, Safety, Food, Best Seasons', 'Got questions about your Sundarban trip? Find answers on safety, permits, child friendliness, mobile network, and tiger sighting probabilities.', 'sundarban faq, is sundarban safe for kids, sundarban permit documents, food in sundarban tour', 'Sundarban Safari Frequently Asked Questions', 'Quick answers about tiger spotting chances, boat safety, forest permits, meals & cancellation policies.', NULL, 'https://sundarbandeltasafari.com/faq', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = VALUES(`page_name`), `meta_title` = VALUES(`meta_title`), `meta_description` = VALUES(`meta_description`);

INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES 
('contact', 'Contact Us', '/contact', 'Contact Us | Sundarban Delta Safari - Kolkata & Godkhali Offices', 'Get in touch with our Sundarban tour desk in Kolkata and Godkhali. Reach us via phone, WhatsApp, or instant contact inquiry.', 'sundarban booking phone number, sundarban contact desk, delta safari kolkata office', 'Contact Safari Booking Desk | Sundarban Delta Safari', 'Inquiries about customized boat charters, family trips, or private tiger safaris — available 7 days a week.', NULL, 'https://sundarbandeltasafari.com/contact', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = VALUES(`page_name`), `meta_title` = VALUES(`meta_title`), `meta_description` = VALUES(`meta_description`);

INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES 
('custom_tour', 'Customized Tour Booking', '/custom-tour', 'Plan Your Custom Sundarban Tour | Tailored Houseboats & Group Safaris', 'Customize your dream Sundarban expedition. Choose your dates, boat category, meal preferences, and pickup locations across West Bengal.', 'custom sundarban tour, private houseboat booking sundarban, corporate sundarban tour, customized mangrove safari', 'Customize Your Sundarban Wildlife Trip', 'Design a personalized itinerary with private launch vessels, expert naturalists, and authentic dining.', NULL, 'https://sundarbandeltasafari.com/custom-tour', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = VALUES(`page_name`), `meta_title` = VALUES(`meta_title`), `meta_description` = VALUES(`meta_description`);

-- Seed Photo & Video Gallery
INSERT INTO `sundarban_gallery` (`title`, `caption`, `category`, `image_url`, `sort_order`, `is_active`)
SELECT 'Wild Boar Foraging', 'Indigenous wild boars foraging along muddy creek banks during low tide.', 'Wildlife', '/images/gallery_item_small10_360X240.jpg', 1, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_gallery` WHERE `image_url` = '/images/gallery_item_small10_360X240.jpg' LIMIT 1);

INSERT INTO `sundarban_gallery` (`title`, `caption`, `category`, `image_url`, `sort_order`, `is_active`)
SELECT 'Traditional Riverboat Cruise', 'Navigating tranquil river bends and mangrove tributaries.', 'Boats & Houseboats', '/images/gallery_item_small11_360X240.jpg', 2, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_gallery` WHERE `image_url` = '/images/gallery_item_small11_360X240.jpg' LIMIT 1);

INSERT INTO `sundarban_gallery` (`title`, `caption`, `category`, `image_url`, `sort_order`, `is_active`)
SELECT 'Asian Water Monitor Lizard', 'Giant monitor lizards sunning on fallen mangrove logs.', 'Wildlife', '/images/gallery_item_small12_360X240.jpg', 3, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_gallery` WHERE `image_url` = '/images/gallery_item_small12_360X240.jpg' LIMIT 1);

INSERT INTO `sundarban_gallery` (`title`, `caption`, `category`, `image_url`, `sort_order`, `is_active`)
SELECT 'Sajnekhali Watchtower Vantage', 'Observation platforms overlooking sweet-water ponds deep in the buffer zone.', 'Watchtowers & Villages', '/images/gallery_item_small13_360X240.jpg', 4, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_gallery` WHERE `image_url` = '/images/gallery_item_small13_360X240.jpg' LIMIT 1);

INSERT INTO `sundarban_gallery` (`title`, `caption`, `category`, `image_url`, `sort_order`, `is_active`)
SELECT 'Wildlife Safari Encounter', 'Intimate boat safaris guided by certified naturalists and local forest experts.', 'Wildlife', '/images/gallery_item_small14_360X240.jpg', 5, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_gallery` WHERE `image_url` = '/images/gallery_item_small14_360X240.jpg' LIMIT 1);

INSERT INTO `sundarban_gallery` (`title`, `caption`, `category`, `image_url`, `sort_order`, `is_active`)
SELECT 'Pristine Mangrove Waterways', 'Endless tidal channels stretching towards the Bay of Bengal.', 'River & Mangroves', '/images/gallery_item_small15_360X240.jpg', 6, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_gallery` WHERE `image_url` = '/images/gallery_item_small15_360X240.jpg' LIMIT 1);

INSERT INTO `sundarban_gallery` (`title`, `caption`, `category`, `image_url`, `sort_order`, `is_active`)
SELECT 'Royal Bengal Tiger in Mangroves', 'The elusive apex predator patrolling the edge of the mangrove forest.', 'Wildlife', '/images/banner_sundarban_tiger.jpg', 7, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_gallery` WHERE `image_url` = '/images/banner_sundarban_tiger.jpg' LIMIT 1);

INSERT INTO `sundarban_gallery` (`title`, `caption`, `category`, `image_url`, `sort_order`, `is_active`)
SELECT 'Sunset over Matla River', 'Golden hues reflecting across the wide expanse of estuarine waterways.', 'Sunsets & Landscapes', '/images/banner_sundarban_boat.jpg', 8, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_gallery` WHERE `image_url` = '/images/banner_sundarban_boat.jpg' LIMIT 1);

-- Seed Traveler FAQs
INSERT INTO `sundarban_faqs` (`question`, `answer`, `category`, `sort_order`, `is_active`)
SELECT 'What are the chances of seeing a Royal Bengal Tiger?', 'Sundarban is home to over 100 Royal Bengal Tigers. Since tigers in Sundarbans frequently swim across rivers and drink from sweet-water ponds near watchtowers (Sudhanyakhali, Dobanki, Sajnekhali), sightings are completely wild and natural. Winter months (October to March) offer the highest probability during low tides when tigers sunbathe on open riverbanks.', 'Safari & Wildlife', 1, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_faqs` WHERE `question` = 'What are the chances of seeing a Royal Bengal Tiger?' LIMIT 1);

INSERT INTO `sundarban_faqs` (`question`, `answer`, `category`, `sort_order`, `is_active`)
SELECT 'Are there toilet facilities onboard the safari boats?', 'Yes. All our deluxe safari boats have separate, western-style, hygienically sanitized toilets equipped with running water, handwash, and sanitizers.', 'Boats & Accommodation', 2, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_faqs` WHERE `question` = 'Are there toilet facilities onboard the safari boats?' LIMIT 1);

INSERT INTO `sundarban_faqs` (`question`, `answer`, `category`, `sort_order`, `is_active`)
SELECT 'Is mobile network available in the Sundarbans?', 'Airtel and Jio have good coverage near Godkhali, Gosaba, and Sajnekhali. As your boat enters deeper reserve forest channels and core watchtowers, signals may become intermittent, allowing you to unplug and enjoy pure wilderness.', 'General', 3, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_faqs` WHERE `question` = 'Is mobile network available in the Sundarbans?' LIMIT 1);

INSERT INTO `sundarban_faqs` (`question`, `answer`, `category`, `sort_order`, `is_active`)
SELECT 'What documents are required for the forest permit?', 'Indian nationals must carry any original Government photo ID (Aadhaar Card, Voter ID, Driving License, or Passport). Foreign nationals must carry their original Passport with valid Indian Visa.', 'Permits & Timing', 4, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_faqs` WHERE `question` = 'What documents are required for the forest permit?' LIMIT 1);

INSERT INTO `sundarban_faqs` (`question`, `answer`, `category`, `sort_order`, `is_active`)
SELECT 'Is Sundarban safari safe for elderly people and children?', 'Yes, absolutely. Our safari boats are sturdy, dual-engine vessels with stable flat-bottom designs, high safety railings, and certified life jackets for adults and children. There is minimal walking required, and all watchtowers are connected by fenced wooden or paved pathways.', 'Food & Safety', 5, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_faqs` WHERE `question` = 'Is Sundarban safari safe for elderly people and children?' LIMIT 1);

INSERT INTO `sundarban_faqs` (`question`, `answer`, `category`, `sort_order`, `is_active`)
SELECT 'What type of food is served during the tour?', 'We serve fresh, hygienically prepared traditional Bengali meals cooked on-board the safari boat. This includes morning tea, breakfast (luchi, alur dum/puri sabzi), lavish lunch with local freshwater fish curry, evening tea with hot snacks, and delicious dinner with chicken/paneer.', 'Food & Safety', 6, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_faqs` WHERE `question` = 'What type of food is served during the tour?' LIMIT 1);

INSERT INTO `sundarban_faqs` (`question`, `answer`, `category`, `sort_order`, `is_active`)
SELECT 'What is your booking and cancellation policy?', 'You can book your tour with a partial advance payment. Full refund is provided if cancellation is made at least 7 days before the scheduled travel date. For cancellations made within 3-6 days, 50% refund is processed.', 'Bookings & Cancellation', 7, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_faqs` WHERE `question` = 'What is your booking and cancellation policy?' LIMIT 1);

-- Seed Traveler Reviews
INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Nil Sarkar', 'Google Reviewer', '/images/nil-sarkar.jpg', 5, '15 Jan 2026', 'Service Was Too Awesome', 'Service was too awesome, everything part by part included which they were informed by whatsapp. Management was good. Also nasir vaya behaviour was too good', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Nil Sarkar' AND `review_text` LIKE 'Service was too awesome%' LIMIT 1);

INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Nitish Roy', 'Google Reviewer', '/images/nitish-roy.jpg', 5, '08 Feb 2026', 'Darun Experience!', 'Darun experience khub bhalo bebohar khawa dawa ta to kono kotha hobe na sob kichu time to time sobai aste paren darun poriseba nice hotel everything is very nice and stop behaviour very nice people Thank Delta Tourism ❤️', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 2
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Nitish Roy' AND `review_text` LIKE 'Darun experience%' LIMIT 1);

INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Indranil Halder', 'Google Reviewer', '/images/indranil-halder.jpg', 5, '22 Mar 2026', 'Such A Great Hospitality', 'Such a great hospitality, I will give no 1 rank in case of Sundarban travel packages....I will recommend everyone to make a such trip from delta safari', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 3
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Indranil Halder' AND `review_text` LIKE 'Such a great hospitality%' LIMIT 1);

INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Ayon Mondal', 'Google Reviewer', '/images/ayon-mondal.jpg', 5, '14 Apr 2026', 'Very Good Service 10/10', 'Very good service,,, well maintained.. very polite behaviour,, we enjoyed very much , and have lots of fun and listened so much cool and horrifying stories about sundarban and tiger attacks.. and food also so so good and comfortable.. 10/10', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 4
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Ayon Mondal' AND `review_text` LIKE 'Very good service%' LIMIT 1);

INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Buddhiswar Nayek', 'Google Reviewer', '/images/buddhiswar-nayek.jpg', 5, '05 May 2026', 'Hardworking & Reliable Service', 'Before starting his own travel business, he worked as an employee at Sundarban Bubai Travels. When he left to start his own venture, I initially had some doubts about whether he would be able to organize tours professionally. However, after referring several guests to him, I received excellent feedback from all of them regarding his service, planning, and hospitality.', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 5
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Buddhiswar Nayek' AND `review_text` LIKE 'Before starting his own travel%' LIMIT 1);

INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Santanu Saha', 'Google Reviewer', '/images/santanu-saha.jpg', 5, '18 Jun 2026', 'Truly Memorable Trip!', 'Our Sundarban trip with Delta Safari was truly memorable! The journey was comfortable, the resort was clean, and the food was super tasty — especially the fresh fish dishes. The boat safari was the highlight, and the team made sure we enjoyed every moment. Great hospitality and service! 👍', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 6
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Santanu Saha' AND `review_text` LIKE 'Our Sundarban trip with Delta Safari%' LIMIT 1);

-- ------------------------------------------------------------------------------
-- CLEANUP STORED PROCEDURE
-- ------------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS `ds_add_col`;

SET FOREIGN_KEY_CHECKS = 1;

-- ==============================================================================
-- END OF DELTA SAFARI MASTER SERVER DATABASE UPDATE SCRIPT
-- ==============================================================================

-- ==========================================================
-- Migration: Bookings Table, Booking Columns, CRM Invoices Audit & Invoice Payments
-- Date: 2026-09-11
-- ==========================================================

-- 1. Create bookings table
CREATE TABLE IF NOT EXISTS `bookings` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NULL DEFAULT NULL,
    `package_id` INT NULL DEFAULT NULL,
    `customer_name` VARCHAR(255) NULL,
    `customer_email` VARCHAR(255) NULL,
    `customer_phone` VARCHAR(50) NULL,
    `customer_comment` TEXT NULL,
    `total_travelers` INT DEFAULT 1,
    `travelers` LONGTEXT NULL,
    `departure_date` VARCHAR(100) NULL,
    `actual_price` DECIMAL(10,2) DEFAULT 0.00,
    `total_cost` DECIMAL(10,2) DEFAULT 0.00,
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
    `email_sent_to_user` INT DEFAULT 0,
    `email_sent_to_admin` INT DEFAULT 0,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_package_id` (`package_id`),
    INDEX `idx_razorpay_order_id` (`razorpay_order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Ensure bookings columns exist if table was already present
ALTER TABLE `bookings`
    ADD COLUMN IF NOT EXISTS `user_id` INT NULL DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `package_id` INT NULL DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `customer_name` VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS `customer_email` VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS `customer_phone` VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS `customer_comment` TEXT NULL,
    ADD COLUMN IF NOT EXISTS `total_travelers` INT DEFAULT 1,
    ADD COLUMN IF NOT EXISTS `travelers` LONGTEXT NULL,
    ADD COLUMN IF NOT EXISTS `departure_date` VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS `actual_price` DECIMAL(10,2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS `total_cost` DECIMAL(10,2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS `booking_type` VARCHAR(50) DEFAULT 'DIRECT_RAZORPAY',
    ADD COLUMN IF NOT EXISTS `payment_method` VARCHAR(50) DEFAULT 'RAZORPAY',
    ADD COLUMN IF NOT EXISTS `payment_status` VARCHAR(50) DEFAULT 'PENDING',
    ADD COLUMN IF NOT EXISTS `razorpay_order_id` VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS `razorpay_payment_id` VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS `razorpay_signature` VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS `booking_status` INT DEFAULT 1,
    ADD COLUMN IF NOT EXISTS `invoice_number` VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS `commission_amount` DECIMAL(10,2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS `commission_status` INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS `email_sent_to_user` INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS `email_sent_to_admin` INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS `platform` VARCHAR(100) DEFAULT 'deltasafari';

-- 2. CRM Invoices payment status and audit columns (if crm_invoices exists)
ALTER TABLE `crm_invoices` 
    MODIFY COLUMN `payment_status` ENUM('pending', 'unpaid', 'partial', 'paid') DEFAULT 'pending',
    ADD COLUMN IF NOT EXISTS `payment_method` VARCHAR(50) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `payment_note` TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `payment_proof_file` TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `payment_verified_by` INT(11) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `payment_verified_at` DATETIME DEFAULT NULL;

-- 3. Create crm_invoice_payments table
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
    INDEX `idx_invoice_id` (`invoice_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

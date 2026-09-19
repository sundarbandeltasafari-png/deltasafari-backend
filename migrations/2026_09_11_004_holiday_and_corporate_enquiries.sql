-- ==========================================================
-- Migration: Holiday Enquiries & Corporate Lead Enquiries Tables
-- Date: 2026-09-11
-- ==========================================================

-- 1. Create holiday_enquiries table
CREATE TABLE IF NOT EXISTS `holiday_enquiries` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(255) NULL,
    `email` VARCHAR(255) NULL,
    `phone` VARCHAR(50) NULL,
    `destination` VARCHAR(255) NULL,
    `departure_city` VARCHAR(100) NULL,
    `travel_date` VARCHAR(100) NULL,
    `duration_days` INT DEFAULT 1,
    `duration_nights` INT DEFAULT 0,
    `adults_count` INT DEFAULT 1,
    `children_count` INT DEFAULT 0,
    `infants_count` INT DEFAULT 0,
    `hotel_category` VARCHAR(100) NULL,
    `meal_plan` VARCHAR(100) NULL,
    `cab_type` VARCHAR(100) NULL,
    `include_flights` INT DEFAULT 0,
    `budget` VARCHAR(100) NULL,
    `message` TEXT NULL,
    `status` VARCHAR(50) DEFAULT 'Pending',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Ensure holiday_enquiries columns exist if table was already present
ALTER TABLE `holiday_enquiries`
    ADD COLUMN IF NOT EXISTS `full_name` VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS `name` VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS `email` VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS `phone` VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS `destination` VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS `departure_city` VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS `travel_date` VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS `duration_days` INT DEFAULT 1,
    ADD COLUMN IF NOT EXISTS `duration_nights` INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS `adults_count` INT DEFAULT 1,
    ADD COLUMN IF NOT EXISTS `adults` VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS `children_count` INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS `children` VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS `infants_count` INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS `hotel_category` VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS `meal_plan` VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS `cab_type` VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS `include_flights` INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS `budget` VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS `message` TEXT NULL,
    ADD COLUMN IF NOT EXISTS `status` VARCHAR(50) DEFAULT 'Pending',
    ADD COLUMN IF NOT EXISTS `platform` VARCHAR(100) DEFAULT 'deltasafari',
    ADD COLUMN IF NOT EXISTS `user_id` INT DEFAULT NULL;

-- 2. Create corporate_lead_enquiries table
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
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

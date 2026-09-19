-- ==========================================================
-- Migration: Sundarban DeltaSafari Website Settings Table
-- Date: 2026-09-11
-- ==========================================================

CREATE TABLE IF NOT EXISTS `sundarban_settings` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `site_title` VARCHAR(255) DEFAULT 'Sundarban Delta Safari - Premier Wildlife & Boat Safaris',
    `tagline` VARCHAR(255) DEFAULT 'Experience the Wild Majesty of Royal Bengal Tigers & Mangrove Waters',
    `phone_1` VARCHAR(50) DEFAULT '+91 98300 12345',
    `phone_2` VARCHAR(50) DEFAULT '+91 98300 54321',
    `whatsapp_number` VARCHAR(50) DEFAULT '+91 98300 12345',
    `email` VARCHAR(100) DEFAULT 'sundarban@deltasafari.in',
    `address` TEXT NULL,
    `hero_badge` VARCHAR(100) DEFAULT 'Govt. Authorized Sundarban Safari Operator',
    `hero_title` VARCHAR(255) DEFAULT 'Discover the Wild Wonders of Sundarban',
    `hero_subtitle` TEXT NULL,
    `about_title` VARCHAR(255) DEFAULT 'The Ultimate Sundarban Wildlife Experience',
    `about_description` LONGTEXT NULL,
    `about_experience_years` INT DEFAULT 12,
    `about_happy_travelers` INT DEFAULT 15000,
    `facebook_url` VARCHAR(255) DEFAULT 'https://facebook.com',
    `instagram_url` VARCHAR(255) DEFAULT 'https://instagram.com',
    `youtube_url` VARCHAR(255) DEFAULT 'https://youtube.com',
    `tripadvisor_url` VARCHAR(255) DEFAULT 'https://tripadvisor.com',
    `meta_title` VARCHAR(255) DEFAULT 'Sundarban Tour Packages 2026 | Best Sundarban Delta Safari Booking',
    `meta_description` TEXT NULL,
    `meta_keywords` TEXT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

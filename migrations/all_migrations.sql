-- ==============================================================================
-- DELTASAFARI COMPLETE DATABASE MIGRATION SCRIPT
-- Generated Date: 2026-09-11
-- Description: Consolidated, safe, idempotent migration script for direct import
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. User Master & Site Settings Auth Columns
-- ------------------------------------------------------------------------------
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

ALTER TABLE `site_settings`
    ADD COLUMN IF NOT EXISTS `google_client_id` VARCHAR(255) DEFAULT '',
    ADD COLUMN IF NOT EXISTS `google_client_secret` VARCHAR(255) DEFAULT '',
    ADD COLUMN IF NOT EXISTS `google_auth_token` VARCHAR(255) DEFAULT '',
    ADD COLUMN IF NOT EXISTS `enable_google_login` INT DEFAULT 1;

-- ------------------------------------------------------------------------------
-- 2. Packages Master Commission/Platform & Corporate Destinations
-- ------------------------------------------------------------------------------
ALTER TABLE `packages_master`
    ADD COLUMN IF NOT EXISTS `user_commission` DECIMAL(10,2) DEFAULT 500.00,
    ADD COLUMN IF NOT EXISTS `platform` VARCHAR(50) DEFAULT 'both';

ALTER TABLE `zone`
    ADD COLUMN IF NOT EXISTS `show_in_corporate` INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS `corporate_tag` VARCHAR(255) NULL;

ALTER TABLE `cities`
    ADD COLUMN IF NOT EXISTS `show_in_corporate` INT DEFAULT 0;

-- ------------------------------------------------------------------------------
-- 3. Referral Transactions & Wallet Transactions Tables
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 4. Holiday Enquiries & Corporate Lead Enquiries Tables
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 5. Bookings & Invoice Payments
-- ------------------------------------------------------------------------------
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

ALTER TABLE `crm_invoices` 
    MODIFY COLUMN `payment_status` ENUM('pending', 'unpaid', 'partial', 'paid') DEFAULT 'pending',
    ADD COLUMN IF NOT EXISTS `payment_method` VARCHAR(50) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `payment_note` TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `payment_proof_file` TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `payment_verified_by` INT(11) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `payment_verified_at` DATETIME DEFAULT NULL;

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

-- ------------------------------------------------------------------------------
-- 6. Hotels Master Table & Package Links
-- ------------------------------------------------------------------------------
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
    INDEX `idx_hotel_slug` (`slug`),
    INDEX `idx_hotel_city` (`city_id`),
    INDEX `idx_hotel_zone` (`zone_id`),
    INDEX `idx_hotel_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `package_reference_hotels` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `package_id` INT NOT NULL,
    `hotel_id` INT NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_pkg_id` (`package_id`),
    INDEX `idx_hotel_ref_id` (`hotel_id`),
    UNIQUE KEY `uniq_pkg_hotel` (`package_id`, `hotel_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO `hotels_master` 
(`id`, `name`, `slug`, `star_rating`, `hotel_type`, `city_name`, `zone_name`, `address`, `starting_price`, `main_image`, `amenities`, `room_types`, `description`, `check_in_time`, `check_out_time`, `status`)
VALUES 
(1, 'Sundarban Tiger Camp Eco Resort', 'sundarban-tiger-camp-eco-resort', 4, 'Eco Resort', 'Dayapur', 'Sundarban', 'Dayapur Island, Opp. Sajnekhali Watchtower, Sundarban, West Bengal', 2800.00, '/assets/img/innerpages/hotel-dt-gallery-img1.jpg', 
'[\"Free High-Speed Wi-Fi\",\"Air Conditioned Cottages\",\"Multi-Cuisine Restaurant\",\"24/7 Power Backup\",\"Safari Boat Jetty Transfer\",\"River View Balcony\",\"Campfire & Folk Baul Show\",\"Tea/Coffee Maker\",\"Hot Water Geyser\"]', 
'[{\"name\":\"Deluxe AC Mud Cottage\",\"price\":2800,\"features\":\"King Bed, Riverfront Balcony, Attached Washroom, AC\"},{\"name\":\"Executive Mangrove Suite\",\"price\":4200,\"features\":\"Private Deck, Bathtub, Garden View, Complimentary Breakfast\"}]', 
'Nestled right in the heart of nature across Sajnekhali Tiger Reserve, Sundarban Tiger Camp Eco Resort offers authentic tribal architecture combined with modern comforts.', '12:00 PM', '11:00 AM', 1),

(2, 'Pakhiralay Riverside Retreat & Spa', 'pakhiralay-riverside-retreat-and-spa', 4, 'Resort', 'Pakhiralay', 'Sundarban', 'Pakhiralay Main Road, Near Tourist Jetty, Gosaba, Sundarban', 3200.00, '/assets/img/innerpages/hotel-dt-gallery-img2.jpg', 
'[\"Swimming Pool\",\"Air Conditioned Luxury Rooms\",\"River-Facing Dining Deck\",\"24/7 Room Service\",\"Spa & Wellness Center\",\"Complimentary Breakfast\",\"Free Wi-Fi\",\"Doctor on Call\"]', 
'[{\"name\":\"Luxury Riverfront Room\",\"price\":3500,\"features\":\"Scenic River View, King Bed, Minibar, Smart TV\"},{\"name\":\"Royal Forest Villa\",\"price\":5500,\"features\":\"Jacuzzi, Private Lawn, Butler Service, 24hr In-Room Dining\"}]', 
'A premium riverfront resort located just minutes from the main boat boarding point.', '12:00 PM', '10:30 AM', 1);

INSERT IGNORE INTO `package_reference_hotels` (`package_id`, `hotel_id`)
SELECT p.`id`, 1 FROM `packages_master` p
UNION ALL
SELECT p.`id`, 2 FROM `packages_master` p;

-- ------------------------------------------------------------------------------
-- 7. WhatsApp CRM Tables
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `whatsapp_contacts` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `wa_id` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(255) NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_wa_id` (`wa_id`),
    INDEX `idx_updated_at` (`updated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `whatsapp_contacts`
    ADD COLUMN IF NOT EXISTS `lead_source` VARCHAR(20) DEFAULT 'whatsapp';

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

-- ------------------------------------------------------------------------------
-- 8. Main Routes & Permissions
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `main_routes` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `route` VARCHAR(255) NULL,
    `viewpath` VARCHAR(255) NULL,
    `status` INT DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `uniq_route_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `main_routes`
    ADD COLUMN IF NOT EXISTS `route` VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS `viewpath` VARCHAR(255) NULL;

INSERT IGNORE INTO `main_routes` (`name`, `route`, `viewpath`, `status`) VALUES
('Dashboards', '/dashboard', '/dashboard', 1),
('Cities', '/cities', '/cities', 1),
('Package', '/package', '/package', 1),
('Hotels', '/hotels', '/hotels', 1),
('Calendar', '/calendar', '/calendar', 1),
('Bookings', '/bookings', '/bookings', 1),
('Corporate Lead', '/corporate-lead', '/corporate-lead', 1),
('Custom Package', '/custom-package', '/custom-package', 1),
('Website Settings', '/websitesettings', '/websitesettings', 1),
('General Settings', '/generalsettings', '/generalsettings', 1),
('FAQ Pages', '/faqpages', '/faqpages', 1),
('SEO Pages', '/seopages', '/seopages', 1),
('Common Pages', '/commonpages', '/commonpages', 1),
('Contacts', '/contacts', '/contacts', 1),
('Users', '/users', '/users', 1),
('Permision Group', '/permision', '/permision', 1),
('Admin Users', '/adminusers', '/adminusers', 1),
('Referral Program', '/referrals', '/referrals', 1);

DELETE FROM `main_routes` 
WHERE `name` LIKE '%CRM%' 
   OR `name` LIKE '%WhatsApp%' 
   OR `name` LIKE '%News%' 
   OR `name` LIKE '%Blog%' 
   OR `name` LIKE '%Reporter%' 
   OR `name` LIKE '%Zone%' 
   OR `name` LIKE '%Destination%' 
   OR `viewpath` LIKE '%/crm%' 
   OR `viewpath` LIKE '%/whatsapp%' 
   OR `viewpath` LIKE '%/news%' 
   OR `viewpath` LIKE '%/reporter%' 
   OR `viewpath` LIKE '%/zone%';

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
    INDEX `idx_perm_group_id` (`permision_group_id`),
    INDEX `idx_perm_route` (`route`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------------------------
-- 9. Addresses & Socials
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `addresses` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `street` VARCHAR(255) NULL,
    `city` VARCHAR(100) NULL,
    `state` VARCHAR(100) NULL,
    `zip_code` VARCHAR(50) NULL,
    `country` VARCHAR(100) NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_addr_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `socials` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `platform` VARCHAR(100) NULL,
    `url` TEXT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_soc_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------------------------
-- 10. Sundarban DeltaSafari Website Settings
-- ------------------------------------------------------------------------------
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
-- ==========================================================
-- Migration: Add Destination Route, Permissions & Ensure Tourist Guide Columns
-- Date: 2026-09-11
-- ==========================================================

-- 1. Ensure tourist_guide column exists in zone table
ALTER TABLE `zone` 
    ADD COLUMN IF NOT EXISTS `tourist_guide` LONGTEXT NULL;

-- 2. Ensure tourist_guide column exists in cities table
ALTER TABLE `cities` 
    ADD COLUMN IF NOT EXISTS `tourist_guide` LONGTEXT NULL;

-- 3. Restore Destination (/zone) route into main_routes
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Destination', '/zone', '/zone', 1
WHERE NOT EXISTS (
    SELECT 1 FROM `main_routes` WHERE `route` = '/zone' OR `viewpath` = '/zone' OR `name` = 'Destination'
);

-- 4. Grant full permissions for Destination route to all active permission groups
INSERT INTO `permision_route` (`permision_group_id`, `route`, `view_route`, `add_route`, `edit_route`)
SELECT pg.id, mr.id, 1, 1, 1
FROM `permision_group` pg
CROSS JOIN `main_routes` mr
WHERE mr.viewpath = '/zone'
  AND NOT EXISTS (
      SELECT 1 FROM `permision_route` pr 
      WHERE pr.permision_group_id = pg.id AND (pr.route = mr.id OR pr.route = '/zone')
  );

-- 5. Add Sundarban Delta Safari routes into main_routes
INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Sundarban Delta Safari', '/sundarban', '/sundarban', 1
WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/sundarban' OR `name` = 'Sundarban Delta Safari');

INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Sundarban Dashboard', '/sundarban/dashboard', '/sundarban/dashboard', 1
WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/sundarban/dashboard' OR `name` = 'Sundarban Dashboard');

INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Sundarban Website Settings', '/sundarban/settings', '/sundarban/settings', 1
WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/sundarban/settings' OR `name` = 'Sundarban Website Settings');

INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Sundarban Customized Leads', '/sundarban/leads', '/sundarban/leads', 1
WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/sundarban/leads' OR `name` = 'Sundarban Customized Leads');

INSERT INTO `main_routes` (`name`, `route`, `viewpath`, `status`)
SELECT 'Sundarban Packages', '/sundarban/packages', '/sundarban/packages', 1
WHERE NOT EXISTS (SELECT 1 FROM `main_routes` WHERE `viewpath` = '/sundarban/packages' OR `name` = 'Sundarban Packages');

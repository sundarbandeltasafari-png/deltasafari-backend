-- ==========================================================
-- Migration: Hotels Master Table, Package Reference Hotels & Seed Data
-- Date: 2026-09-11
-- ==========================================================

-- 1. Create hotels_master table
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

-- 2. Create package_reference_hotels junction table
CREATE TABLE IF NOT EXISTS `package_reference_hotels` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `package_id` INT NOT NULL,
    `hotel_id` INT NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_pkg_id` (`package_id`),
    INDEX `idx_hotel_ref_id` (`hotel_id`),
    UNIQUE KEY `uniq_pkg_hotel` (`package_id`, `hotel_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Seed sample initial hotels (only inserted if hotels_master is empty or ignore on unique)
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

-- 4. Associate initial hotels with all existing packages
INSERT IGNORE INTO `package_reference_hotels` (`package_id`, `hotel_id`)
SELECT p.`id`, 1 FROM `packages_master` p
UNION ALL
SELECT p.`id`, 2 FROM `packages_master` p;

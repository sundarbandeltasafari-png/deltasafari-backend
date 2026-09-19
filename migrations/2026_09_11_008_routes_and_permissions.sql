-- ==========================================================
-- Migration: Main Routes, Sidebar Navigation, Permission Group & Routes
-- Date: 2026-09-11
-- ==========================================================

-- 1. Create main_routes table
CREATE TABLE IF NOT EXISTS `main_routes` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `route` VARCHAR(255) NULL,
    `viewpath` VARCHAR(255) NULL,
    `status` INT DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `uniq_route_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Ensure route and viewpath columns exist if table was already present
ALTER TABLE `main_routes`
    ADD COLUMN IF NOT EXISTS `route` VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS `viewpath` VARCHAR(255) NULL;

-- Seed sidebar routes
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

-- Clean up obsolete / deprecated routes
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

-- 2. Create permision_group table
CREATE TABLE IF NOT EXISTS `permision_group` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `status` INT DEFAULT 1,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Create permision_route table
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

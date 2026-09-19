-- ==============================================================================
-- DELTA SAFARI / SUNDARBAN DELTA SAFARI DATABASE UPDATE SCRIPT
-- Generated: 2026-09-18T17:48:41.905Z
-- Description: Complete schema updates, tables, columns, and initial seed data
--              for Safari Guide, Gallery, About Us, FAQs, Contact Info, User Reviews,
--              Page SEO Details, Logo/Favicon Branding, and Google Sign-In OAuth.
--
-- Compatibility: MySQL 5.7+, MySQL 8.0+, MariaDB 10.2+
-- Usage: Run this file directly in phpMyAdmin, MySQL CLI, Navicat, or DBeaver.
-- ==============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- 1. BASE TABLE: sundarban_settings
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 2. SAFELY ADD MISSING COLUMNS TO sundarban_settings IF TABLE ALREADY EXISTS
-- ------------------------------------------------------------------------------
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `header_logo` VARCHAR(500) NULL DEFAULT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `footer_logo` VARCHAR(500) NULL DEFAULT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `mobile_logo` VARCHAR(500) NULL DEFAULT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `favicon` VARCHAR(500) NULL DEFAULT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `apple_touch_icon` VARCHAR(500) NULL DEFAULT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `guide_data` LONGTEXT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `about_mission` TEXT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `about_vision` TEXT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `about_pillars` LONGTEXT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `kolkata_office_address` TEXT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `godkhali_office_address` TEXT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `support_hours` VARCHAR(150) DEFAULT '24/7 Available (7 Days a Week)';
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `emergency_contact` VARCHAR(100) NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `map_embed_url` TEXT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `google_client_id` VARCHAR(255) NULL DEFAULT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `google_client_secret` VARCHAR(255) NULL DEFAULT NULL;
ALTER TABLE `sundarban_settings` ADD COLUMN IF NOT EXISTS `enable_google_login` TINYINT(1) DEFAULT 1;

-- ------------------------------------------------------------------------------
-- 3. TABLE: sundarban_gallery
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 4. TABLE: sundarban_faqs
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 5. TABLE: sundarban_reviews
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 6. TABLE: sundarban_page_seo
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 7. INITIALIZE / UPDATE sundarban_settings ROW 1
-- ------------------------------------------------------------------------------
INSERT INTO `sundarban_settings` (
    `id`, `site_title`, `tagline`, `header_logo`, `footer_logo`, `mobile_logo`, `favicon`, `apple_touch_icon`, `phone_1`, `phone_2`, `whatsapp_number`, `email`, `address`, `hero_badge`, `hero_title`, `hero_subtitle`, `about_title`, `about_description`, `about_experience_years`, `about_happy_travelers`, `facebook_url`, `instagram_url`, `youtube_url`, `tripadvisor_url`, `meta_title`, `meta_description`, `meta_keywords`, `guide_data`, `about_mission`, `about_vision`, `about_pillars`, `kolkata_office_address`, `godkhali_office_address`, `support_hours`, `emergency_contact`, `map_embed_url`, `google_client_id`, `google_client_secret`, `enable_google_login`
) VALUES (
    1, 'Sundarban Delta Safari - Premier Wildlife & Boat Safaris', 'Experience the Wild Majesty of Royal Bengal Tigers & Mangrove Waters', 'images/logo_DS.png', NULL, NULL, NULL, NULL, '+91 98300 12345', '+91 98300 54321', '+91 98300 12345', 'sundarban@deltasafari.in', 'Delta Safari Booking Hub: Kolkata & Godkhali Ferry Ghat, Sundarban, West Bengal, India', 'Govt. Authorized Sundarban Safari Operator', 'Discover the Wild Wonders of Sundarban', 'Customized & All-Inclusive Sundarban Safari Packages. Royal Bengal Tiger spotting, luxury houseboats, mangrove creek cruising, watchtowers, and authentic Bengali cuisine.', 'The Ultimate Sundarban Wildlife Experience', 'Sundarban Delta Safari is dedicated solely to offering breathtaking, safe, and ecologically sustainable expeditions through the UNESCO World Heritage Sundarban Mangrove Forest. From thrilling boat safaris along narrow estuarine creeks to serene sunset cruises and birdwatching, our experienced naturalists and certified captains ensure an unforgettable adventure.', 12, 15000, 'https://facebook.com', 'https://instagram.com', 'https://youtube.com', 'https://tripadvisor.com', 'Sundarban Tour Packages 2026 | Best Sundarban Delta Safari Booking', 'Book official Sundarban tour packages with Delta Safari. 1N/2D, 2N/3D, 3N/4D safari packages with Kolkata pickup, luxury boats, watchtowers, village walks, and tiger tracking.', 'sundarban tour, sundarban delta safari, sundarban package, sundarban boat safari, royal bengal tiger safari, sundarban booking', '{"seasons":[{"badge":"Peak Season","badge_color":"success","title":"October to March (Winter)","description":"Pleasant weather (15°C - 25°C), cool river breezes, and highest tiger basking sightings along muddy riverbanks during sunny low tides. Ideal for birdwatching and wildlife photography."},{"badge":"Shoulder Season","badge_color":"warning","title":"April to June (Summer)","description":"Warmer days, but animals frequently visit sweet-water ponds inside watchtower compounds (Sudhanyakhali, Dobanki) to drink water, providing concentrated sighting opportunities."},{"badge":"Green Season","badge_color":"info","title":"July to September (Monsoon)","description":"The mangroves turn lush and emerald green. The Hilsa (Ilish) fish festival takes place, making it a feast for foodies and lovers of dramatic monsoon photography."}],"ways_to_reach":[{"title":"Way-1: By Road from Kolkata","icon":"ri-car-line","description":"Distance is approx 85 km from Kolkata. Drive via Baruipur - Canning - Basanti highway to Godkhali Ferry Ghat (approx 3 to 3.5 hours)."},{"title":"Way-2: By Local Train","icon":"ri-train-line","description":"Board local Canning suburban trains from Sealdah South Station (approx 1 hr 15 mins). From Canning Station, shared autos and cabs reach Godkhali in 45 mins."},{"title":"Way-3: From Kolkata Airport (CCU)","icon":"ri-flight-takeoff-line","description":"Netaji Subhash Chandra Bose Airport is approx 100 km from Godkhali. Direct AC cab or scheduled package pickup takes you straight to the boarding jetty."}],"watchtowers":[{"name":"Sajnekhali Watchtower","highlight":"Mangrove Interpretation Centre, Crocodile Pond & Sweet-Water Hole"},{"name":"Sudhanyakhali Watchtower","highlight":"Highest tiger sighting rate overlooking sweet-water drinking pond"},{"name":"Dobanki Canopy Walk","highlight":"Elevated 496-meter caged walkway half a kilometer into tree canopy"},{"name":"Burirdabri Watchtower","highlight":"Mud-walk cage trail bordering Bangladesh border with panoramic views"}],"safari_rules":["No single-use plastics allowed inside the forest reserve.","Life jackets are mandatory while navigating in tidal rivers.","Do not play loud music or make disturbing noises inside creeks.","Do not throw food or feed any wild animals from boats.","Smoking or lighting fire onboard safari vessels is strictly prohibited.","Boats cannot navigate after sunset as per Forest Department rules."]}', 'To protect and celebrate the unique Sundarban mangrove ecosystem by pioneering zero-emission, safe, and ecologically sensitive expeditions that directly empower local coastal communities and forest rangers.', 'To be India’s premier mangrove wilderness tour operator, renowned globally for conservation ethics, authentic wildlife sightings, world-class hospitality, and sustainable luxury boat travel.', NULL, 'Salt Lake Sector V & Indian Museum Pickup Hub, Kolkata, West Bengal - 700091', 'Godkhali Ferry Ghat, Opposite Gosaba Island, South 24 Parganas, West Bengal - 743370', '24/7 Available (7 Days a Week)', '+91 98300 12345', NULL, NULL, NULL, 1
) ON DUPLICATE KEY UPDATE
    site_title = 'Sundarban Delta Safari - Premier Wildlife & Boat Safaris',
    tagline = 'Experience the Wild Majesty of Royal Bengal Tigers & Mangrove Waters',
    header_logo = 'images/logo_DS.png',
    footer_logo = NULL,
    mobile_logo = NULL,
    favicon = NULL,
    apple_touch_icon = NULL,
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
    guide_data = '{"seasons":[{"badge":"Peak Season","badge_color":"success","title":"October to March (Winter)","description":"Pleasant weather (15°C - 25°C), cool river breezes, and highest tiger basking sightings along muddy riverbanks during sunny low tides. Ideal for birdwatching and wildlife photography."},{"badge":"Shoulder Season","badge_color":"warning","title":"April to June (Summer)","description":"Warmer days, but animals frequently visit sweet-water ponds inside watchtower compounds (Sudhanyakhali, Dobanki) to drink water, providing concentrated sighting opportunities."},{"badge":"Green Season","badge_color":"info","title":"July to September (Monsoon)","description":"The mangroves turn lush and emerald green. The Hilsa (Ilish) fish festival takes place, making it a feast for foodies and lovers of dramatic monsoon photography."}],"ways_to_reach":[{"title":"Way-1: By Road from Kolkata","icon":"ri-car-line","description":"Distance is approx 85 km from Kolkata. Drive via Baruipur - Canning - Basanti highway to Godkhali Ferry Ghat (approx 3 to 3.5 hours)."},{"title":"Way-2: By Local Train","icon":"ri-train-line","description":"Board local Canning suburban trains from Sealdah South Station (approx 1 hr 15 mins). From Canning Station, shared autos and cabs reach Godkhali in 45 mins."},{"title":"Way-3: From Kolkata Airport (CCU)","icon":"ri-flight-takeoff-line","description":"Netaji Subhash Chandra Bose Airport is approx 100 km from Godkhali. Direct AC cab or scheduled package pickup takes you straight to the boarding jetty."}],"watchtowers":[{"name":"Sajnekhali Watchtower","highlight":"Mangrove Interpretation Centre, Crocodile Pond & Sweet-Water Hole"},{"name":"Sudhanyakhali Watchtower","highlight":"Highest tiger sighting rate overlooking sweet-water drinking pond"},{"name":"Dobanki Canopy Walk","highlight":"Elevated 496-meter caged walkway half a kilometer into tree canopy"},{"name":"Burirdabri Watchtower","highlight":"Mud-walk cage trail bordering Bangladesh border with panoramic views"}],"safari_rules":["No single-use plastics allowed inside the forest reserve.","Life jackets are mandatory while navigating in tidal rivers.","Do not play loud music or make disturbing noises inside creeks.","Do not throw food or feed any wild animals from boats.","Smoking or lighting fire onboard safari vessels is strictly prohibited.","Boats cannot navigate after sunset as per Forest Department rules."]}',
    about_mission = 'To protect and celebrate the unique Sundarban mangrove ecosystem by pioneering zero-emission, safe, and ecologically sensitive expeditions that directly empower local coastal communities and forest rangers.',
    about_vision = 'To be India’s premier mangrove wilderness tour operator, renowned globally for conservation ethics, authentic wildlife sightings, world-class hospitality, and sustainable luxury boat travel.',
    about_pillars = NULL,
    kolkata_office_address = 'Salt Lake Sector V & Indian Museum Pickup Hub, Kolkata, West Bengal - 700091',
    godkhali_office_address = 'Godkhali Ferry Ghat, Opposite Gosaba Island, South 24 Parganas, West Bengal - 743370',
    support_hours = '24/7 Available (7 Days a Week)',
    emergency_contact = '+91 98300 12345',
    map_embed_url = NULL,
    google_client_id = NULL,
    google_client_secret = NULL,
    enable_google_login = 1;


-- ------------------------------------------------------------------------------
-- 8. DEFAULT SEED DATA: sundarban_page_seo
-- ------------------------------------------------------------------------------
INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES ('home', 'Home Page', '/', 'Sundarban Delta Safari | Official Sundarban Eco Tour & Boat Safari', 'Book official Sundarban tour packages with Delta Safari. 1N/2D, 2N/3D, 3N/4D safari packages with Kolkata pickup, luxury boats, watchtowers, village walks, and tiger tracking.', 'sundarban safari, sundarban package booking, godkhali boat cruise, royal bengal tiger tour, sundarban customized tour', 'Sundarban Delta Safari | Untamed Mangrove Expeditions', 'Witness the Majesty of Royal Bengal Tigers in Untamed Mangroves. Exclusive luxury houseboat cruises and verified naturalists.', NULL, 'https://sundarbandeltasafari.com/', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = 'Home Page', `page_url` = '/', `meta_title` = 'Sundarban Delta Safari | Official Sundarban Eco Tour & Boat Safari', `meta_description` = 'Book official Sundarban tour packages with Delta Safari. 1N/2D, 2N/3D, 3N/4D safari packages with Kolkata pickup, luxury boats, watchtowers, village walks, and tiger tracking.', `meta_keywords` = 'sundarban safari, sundarban package booking, godkhali boat cruise, royal bengal tiger tour, sundarban customized tour', `og_title` = 'Sundarban Delta Safari | Untamed Mangrove Expeditions', `og_description` = 'Witness the Majesty of Royal Bengal Tigers in Untamed Mangroves. Exclusive luxury houseboat cruises and verified naturalists.', `og_image` = NULL, `canonical_url` = 'https://sundarbandeltasafari.com/', `robots` = 'index, follow';
INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES ('packages', 'All Tour Packages', '/packages', 'Sundarban Tour Packages | 1 Night 2 Days, 2 Nights 3 Days Safari Deals', 'Browse all-inclusive Sundarban safari tour packages. Daily departures from Kolkata and Godkhali with meals, boat cruise, forest permits, and resort stays.', 'sundarban tour packages, 1 night 2 days sundarban, 2 nights 3 days sundarban tour, godkhali boat safari', 'Sundarban Tour Packages 2026 | Delta Safari', 'All-inclusive packages covering Sajnekhali, Sudhanyakhali, Dobanki canopy walk, and local village experiences.', NULL, 'https://sundarbandeltasafari.com/packages', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = 'All Tour Packages', `page_url` = '/packages', `meta_title` = 'Sundarban Tour Packages | 1 Night 2 Days, 2 Nights 3 Days Safari Deals', `meta_description` = 'Browse all-inclusive Sundarban safari tour packages. Daily departures from Kolkata and Godkhali with meals, boat cruise, forest permits, and resort stays.', `meta_keywords` = 'sundarban tour packages, 1 night 2 days sundarban, 2 nights 3 days sundarban tour, godkhali boat safari', `og_title` = 'Sundarban Tour Packages 2026 | Delta Safari', `og_description` = 'All-inclusive packages covering Sajnekhali, Sudhanyakhali, Dobanki canopy walk, and local village experiences.', `og_image` = NULL, `canonical_url` = 'https://sundarbandeltasafari.com/packages', `robots` = 'index, follow';
INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES ('guide', 'Safari & Travel Guide', '/guide', 'Sundarban Travel Guide | Watchtowers, Safari Rules & Wildlife Calendar', 'Everything you need to know about visiting the Sundarbans: Sajnekhali, Sudhanyakhali, Dobanki watchtowers, best time for tiger sighting, and travel tips.', 'sundarban travel guide, how to reach sundarban, godkhali ferry ghat, best time to visit sundarbans, tiger sighting rules', 'Complete Sundarban Safari & Travel Guide', 'Essential travel advice on high tides, watchtowers, tiger spotting seasons, and reaching Godkhali from Kolkata.', NULL, 'https://sundarbandeltasafari.com/guide', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = 'Safari & Travel Guide', `page_url` = '/guide', `meta_title` = 'Sundarban Travel Guide | Watchtowers, Safari Rules & Wildlife Calendar', `meta_description` = 'Everything you need to know about visiting the Sundarbans: Sajnekhali, Sudhanyakhali, Dobanki watchtowers, best time for tiger sighting, and travel tips.', `meta_keywords` = 'sundarban travel guide, how to reach sundarban, godkhali ferry ghat, best time to visit sundarbans, tiger sighting rules', `og_title` = 'Complete Sundarban Safari & Travel Guide', `og_description` = 'Essential travel advice on high tides, watchtowers, tiger spotting seasons, and reaching Godkhali from Kolkata.', `og_image` = NULL, `canonical_url` = 'https://sundarbandeltasafari.com/guide', `robots` = 'index, follow';
INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES ('gallery', 'Photo & Video Gallery', '/gallery', 'Sundarban Safari Photo & Video Gallery | Sundarban Delta Safari', 'Stunning captures of Royal Bengal Tigers, saltwater crocodiles, kingfishers, luxury safari boats, and mangrove sunsets.', 'sundarban photos, royal bengal tiger photos, sundarban wildlife photography, mangrove images', 'Sundarban Wildlife & River Gallery', 'Explore candid moments captured by our naturalists deep inside the mangrove waterways and watchtowers.', NULL, 'https://sundarbandeltasafari.com/gallery', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = 'Photo & Video Gallery', `page_url` = '/gallery', `meta_title` = 'Sundarban Safari Photo & Video Gallery | Sundarban Delta Safari', `meta_description` = 'Stunning captures of Royal Bengal Tigers, saltwater crocodiles, kingfishers, luxury safari boats, and mangrove sunsets.', `meta_keywords` = 'sundarban photos, royal bengal tiger photos, sundarban wildlife photography, mangrove images', `og_title` = 'Sundarban Wildlife & River Gallery', `og_description` = 'Explore candid moments captured by our naturalists deep inside the mangrove waterways and watchtowers.', `og_image` = NULL, `canonical_url` = 'https://sundarbandeltasafari.com/gallery', `robots` = 'index, follow';
INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES ('about', 'About Us', '/about', 'About Us | Sundarban Delta Safari - Pioneers in Mangrove Ecotourism', 'Learn about Sundarban Delta Safari, our mission for mangrove conservation, seasoned naturalists, and certified green fleet operating in the UNESCO World Heritage site.', 'about sundarban delta safari, delta safari eco tourism, sunderban tour operator, licensed sundarban guide', 'About Sundarban Delta Safari | Ecotourism Specialists', 'Preserving Sundarbans while delivering unforgettable wilderness expeditions with safety, comfort, and authenticity.', NULL, 'https://sundarbandeltasafari.com/about', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = 'About Us', `page_url` = '/about', `meta_title` = 'About Us | Sundarban Delta Safari - Pioneers in Mangrove Ecotourism', `meta_description` = 'Learn about Sundarban Delta Safari, our mission for mangrove conservation, seasoned naturalists, and certified green fleet operating in the UNESCO World Heritage site.', `meta_keywords` = 'about sundarban delta safari, delta safari eco tourism, sunderban tour operator, licensed sundarban guide', `og_title` = 'About Sundarban Delta Safari | Ecotourism Specialists', `og_description` = 'Preserving Sundarbans while delivering unforgettable wilderness expeditions with safety, comfort, and authenticity.', `og_image` = NULL, `canonical_url` = 'https://sundarbandeltasafari.com/about', `robots` = 'index, follow';
INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES ('faq', 'Sundarban FAQs', '/faq', 'Sundarban Safari FAQ | Permits, Safety, Food, Best Seasons', 'Got questions about your Sundarban trip? Find answers on safety, permits, child friendliness, mobile network, and tiger sighting probabilities.', 'sundarban faq, is sundarban safe for kids, sundarban permit documents, food in sundarban tour', 'Sundarban Safari Frequently Asked Questions', 'Quick answers about tiger spotting chances, boat safety, forest permits, meals & cancellation policies.', NULL, 'https://sundarbandeltasafari.com/faq', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = 'Sundarban FAQs', `page_url` = '/faq', `meta_title` = 'Sundarban Safari FAQ | Permits, Safety, Food, Best Seasons', `meta_description` = 'Got questions about your Sundarban trip? Find answers on safety, permits, child friendliness, mobile network, and tiger sighting probabilities.', `meta_keywords` = 'sundarban faq, is sundarban safe for kids, sundarban permit documents, food in sundarban tour', `og_title` = 'Sundarban Safari Frequently Asked Questions', `og_description` = 'Quick answers about tiger spotting chances, boat safety, forest permits, meals & cancellation policies.', `og_image` = NULL, `canonical_url` = 'https://sundarbandeltasafari.com/faq', `robots` = 'index, follow';
INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES ('contact', 'Contact Us', '/contact', 'Contact Us | Sundarban Delta Safari - Kolkata & Godkhali Offices', 'Get in touch with our Sundarban tour desk in Kolkata and Godkhali. Reach us via phone, WhatsApp, or instant contact inquiry.', 'sundarban booking phone number, sundarban contact desk, delta safari kolkata office', 'Contact Safari Booking Desk | Sundarban Delta Safari', 'Inquiries about customized boat charters, family trips, or private tiger safaris — available 7 days a week.', NULL, 'https://sundarbandeltasafari.com/contact', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = 'Contact Us', `page_url` = '/contact', `meta_title` = 'Contact Us | Sundarban Delta Safari - Kolkata & Godkhali Offices', `meta_description` = 'Get in touch with our Sundarban tour desk in Kolkata and Godkhali. Reach us via phone, WhatsApp, or instant contact inquiry.', `meta_keywords` = 'sundarban booking phone number, sundarban contact desk, delta safari kolkata office', `og_title` = 'Contact Safari Booking Desk | Sundarban Delta Safari', `og_description` = 'Inquiries about customized boat charters, family trips, or private tiger safaris — available 7 days a week.', `og_image` = NULL, `canonical_url` = 'https://sundarbandeltasafari.com/contact', `robots` = 'index, follow';
INSERT INTO `sundarban_page_seo` (`page_key`, `page_name`, `page_url`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `robots`)
VALUES ('custom_tour', 'Customized Tour Booking', '/custom-tour', 'Plan Your Custom Sundarban Tour | Tailored Houseboats & Group Safaris', 'Customize your dream Sundarban expedition. Choose your dates, boat category, meal preferences, and pickup locations across West Bengal.', 'custom sundarban tour, private houseboat booking sundarban, corporate sundarban tour, customized mangrove safari', 'Customize Your Sundarban Wildlife Trip', 'Design a personalized itinerary with private launch vessels, expert naturalists, and authentic dining.', NULL, 'https://sundarbandeltasafari.com/custom-tour', 'index, follow')
ON DUPLICATE KEY UPDATE `page_name` = 'Customized Tour Booking', `page_url` = '/custom-tour', `meta_title` = 'Plan Your Custom Sundarban Tour | Tailored Houseboats & Group Safaris', `meta_description` = 'Customize your dream Sundarban expedition. Choose your dates, boat category, meal preferences, and pickup locations across West Bengal.', `meta_keywords` = 'custom sundarban tour, private houseboat booking sundarban, corporate sundarban tour, customized mangrove safari', `og_title` = 'Customize Your Sundarban Wildlife Trip', `og_description` = 'Design a personalized itinerary with private launch vessels, expert naturalists, and authentic dining.', `og_image` = NULL, `canonical_url` = 'https://sundarbandeltasafari.com/custom-tour', `robots` = 'index, follow';

-- ------------------------------------------------------------------------------
-- 9. DEFAULT SEED DATA: sundarban_gallery (Curated wildlife & boat photos)
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 10. DEFAULT SEED DATA: sundarban_faqs (Key traveler FAQs)
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 11. DEFAULT SEED DATA: sundarban_reviews (Verified traveler reviews)
-- ------------------------------------------------------------------------------
INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Nil Sarkar', 'Google Reviewer', '/images/nil-sarkar.jpg', 5, '15 Jan 2026', 'Service Was Too Awesome', 'Service was too awesome, everything part by part included which they were informed by whatsapp. Management was good. Also nasir vaya behaviour was too good', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 1
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Nil Sarkar' AND `review_text` = 'Service was too awesome, everything part by part included which they were informed by whatsapp. Management was good. Also nasir vaya behaviour was too good' LIMIT 1);
INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Nitish Roy', 'Google Reviewer', '/images/nitish-roy.jpg', 5, '08 Feb 2026', 'Darun Experience!', 'Darun experience khub bhalo bebohar khawa dawa ta to kono kotha hobe na sob kichu time to time sobai aste paren darun poriseba nice hotel everything is very nice and stop behaviour very nice people Thank Delta Tourism ❤️', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 2
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Nitish Roy' AND `review_text` = 'Darun experience khub bhalo bebohar khawa dawa ta to kono kotha hobe na sob kichu time to time sobai aste paren darun poriseba nice hotel everything is very nice and stop behaviour very nice people Thank Delta Tourism ❤️' LIMIT 1);
INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Indranil Halder', 'Google Reviewer', '/images/indranil-halder.jpg', 5, '22 Mar 2026', 'Such A Great Hospitality', 'Such a great hospitality, I will give no 1 rank in case of Sundarban travel packages....I will recommend everyone to make a such trip from delta safari', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 3
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Indranil Halder' AND `review_text` = 'Such a great hospitality, I will give no 1 rank in case of Sundarban travel packages....I will recommend everyone to make a such trip from delta safari' LIMIT 1);
INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Ayon Mondal', 'Google Reviewer', '/images/ayon-mondal.jpg', 5, '14 Apr 2026', 'Very Good Service 10/10', 'Very good service,,, well maintained.. very polite behaviour,, we enjoyed very much , and have lots of fun and listened so much cool and horrifying stories about sundarban and tiger attacks.. and food also so so good and comfortable.. 10/10', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 4
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Ayon Mondal' AND `review_text` = 'Very good service,,, well maintained.. very polite behaviour,, we enjoyed very much , and have lots of fun and listened so much cool and horrifying stories about sundarban and tiger attacks.. and food also so so good and comfortable.. 10/10' LIMIT 1);
INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Buddhiswar Nayek', 'Google Reviewer', '/images/buddhiswar-nayek.jpg', 5, '05 May 2026', 'Hardworking & Reliable Service', 'Before starting his own travel business, he worked as an employee at Sundarban Bubai Travels. When he left to start his own venture, I initially had some doubts about whether he would be able to organize tours professionally. However, after referring several guests to him, I received excellent feedback from all of them regarding his service, planning, and hospitality.', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 5
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Buddhiswar Nayek' AND `review_text` = 'Before starting his own travel business, he worked as an employee at Sundarban Bubai Travels. When he left to start his own venture, I initially had some doubts about whether he would be able to organize tours professionally. However, after referring several guests to him, I received excellent feedback from all of them regarding his service, planning, and hospitality.' LIMIT 1);
INSERT INTO `sundarban_reviews` (`author_name`, `author_role`, `author_image`, `rating`, `review_date`, `title`, `review_text`, `google_review_url`, `is_featured`, `is_active`, `sort_order`)
SELECT 'Santanu Saha', 'Google Reviewer', '/images/santanu-saha.jpg', 5, '18 Jun 2026', 'Truly Memorable Trip!', 'Our Sundarban trip with Delta Safari was truly memorable! The journey was comfortable, the resort was clean, and the food was super tasty — especially the fresh fish dishes. The boat safari was the highlight, and the team made sure we enjoyed every moment. Great hospitality and service! 👍', 'https://www.google.com/search?q=Delta+Safari+Reviews', 1, 1, 6
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM `sundarban_reviews` WHERE `author_name` = 'Santanu Saha' AND `review_text` = 'Our Sundarban trip with Delta Safari was truly memorable! The journey was comfortable, the resort was clean, and the food was super tasty — especially the fresh fish dishes. The boat safari was the highlight, and the team made sure we enjoyed every moment. Great hospitality and service! 👍' LIMIT 1);

SET FOREIGN_KEY_CHECKS = 1;

-- ==============================================================================
-- END OF SUNDARBAN DELTA SAFARI DATABASE UPDATE SCRIPT
-- ==============================================================================

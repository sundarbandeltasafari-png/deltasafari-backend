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

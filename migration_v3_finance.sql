-- =============================================
-- TRUCK KOI — V3 MIGRATION: Financial Fields
-- =============================================
-- Run once: http://localhost/tracker/run_migration_v3.php

USE `tracker`;

-- 1. Add toll_fee column
ALTER TABLE `journeys` ADD COLUMN `toll_fee` DECIMAL(10,2) DEFAULT 0 AFTER `helper_bill`;

-- 2. Add trip_income (maps to user's spec; keeps rent_amount for backward compat)
ALTER TABLE `journeys` ADD COLUMN `trip_income` DECIMAL(10,2) DEFAULT 0 AFTER `toll_fee`;

-- 3. Add total_expense (auto-calculated)
ALTER TABLE `journeys` ADD COLUMN `total_expense` DECIMAL(10,2) DEFAULT 0 AFTER `trip_income`;

-- 4. Add revenue (auto-calculated: trip_income - total_expense)
ALTER TABLE `journeys` ADD COLUMN `revenue` DECIMAL(10,2) DEFAULT 0 AFTER `total_expense`;

-- 5. Add completed_at timestamp
ALTER TABLE `journeys` ADD COLUMN `completed_at` DATETIME DEFAULT NULL AFTER `revenue`;

-- 6. Backfill existing data: copy rent_amount → trip_income, net_revenue → revenue
UPDATE `journeys`
SET trip_income = COALESCE(rent_amount, 0),
    total_expense = COALESCE(fuel_cost, 0) + COALESCE(driver_bill, 0) + COALESCE(helper_bill, 0),
    revenue = COALESCE(net_revenue, 0),
    completed_at = end_time
WHERE status = 'completed';

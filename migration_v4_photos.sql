-- Migration: Add photo columns for users, trucks, and drivers
-- Run this if you haven't already

USE `tracker`;

-- Add profile_image to users table
ALTER TABLE `users` 
ADD COLUMN IF NOT EXISTS `profile_image` VARCHAR(255) DEFAULT NULL AFTER `role`;

-- trucks table already has truck_image column from previous migration
-- If not exists, uncomment below:
-- ALTER TABLE `trucks` ADD COLUMN IF NOT EXISTS `truck_image` VARCHAR(255) DEFAULT NULL;

-- drivers table already has driver_image column from database.sql
-- If not exists, uncomment below:
-- ALTER TABLE `drivers` ADD COLUMN IF NOT EXISTS `driver_image` VARCHAR(255) DEFAULT NULL;

-- Migration script for Subscription and Super Admin features

-- 1. Add role to users table
ALTER TABLE `users` ADD COLUMN `role` ENUM('user', 'admin', 'super_admin') DEFAULT 'user' AFTER `password`;

-- 2. Create devices table
CREATE TABLE IF NOT EXISTS `devices` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `device_id` VARCHAR(50) UNIQUE NOT NULL,
  `user_id` INT DEFAULT NULL,
  `truck_id` INT DEFAULT NULL,
  `expiry_date` DATETIME NOT NULL,
  `payment_status` ENUM('paid', 'unpaid', 'pending') DEFAULT 'unpaid',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_device_user` (`user_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`truck_id`) REFERENCES `trucks`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Update existing trucks table if needed (optional, keeping it for backward compatibility)
-- ALTER TABLE `trucks` ADD COLUMN `device_link_id` INT DEFAULT NULL AFTER `gps_device_id`;

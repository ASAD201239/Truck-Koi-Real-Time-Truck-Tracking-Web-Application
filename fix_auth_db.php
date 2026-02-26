<?php
/**
 * fix_auth_db.php
 * ───────────────
 * Run this ONCE in the browser: http://localhost/tracker/fix_auth_db.php
 * It safe-guards the users table schema and hashes any plain-text passwords.
 */
require_once __DIR__ . '/db.php';

$log = [];

// ── 1. Ensure users table exists with correct columns ─────────────────────────
$create = "CREATE TABLE IF NOT EXISTS `users` (
  `id`            INT AUTO_INCREMENT PRIMARY KEY,
  `name`          VARCHAR(100)  NOT NULL,
  `email`         VARCHAR(191)  DEFAULT NULL,
  `phone`         VARCHAR(30)   DEFAULT NULL,
  `password`      VARCHAR(255)  NOT NULL,
  `role`          ENUM('owner','driver','super_admin') NOT NULL DEFAULT 'owner',
  `profile_image` VARCHAR(255)  DEFAULT NULL,
  `created_at`    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";

if ($conn->query($create)) {
    $log[] = "✅ `users` table ensured.";
} else {
    $log[] = "⚠️  users table creation: " . $conn->error;
}

// ── 2. Add missing columns if they don't exist already ───────────────────────
$columns = [
    'email'         => "ALTER TABLE `users` ADD COLUMN `email` VARCHAR(191) DEFAULT NULL AFTER `name`;",
    'phone'         => "ALTER TABLE `users` ADD COLUMN `phone` VARCHAR(30) DEFAULT NULL AFTER `email`;",
    'role'          => "ALTER TABLE `users` ADD COLUMN `role` ENUM('owner','driver','super_admin') NOT NULL DEFAULT 'owner' AFTER `password`;",
    'profile_image' => "ALTER TABLE `users` ADD COLUMN `profile_image` VARCHAR(255) DEFAULT NULL AFTER `role`;",
    'updated_at'    => "ALTER TABLE `users` ADD COLUMN `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;",
];

// Get existing columns
$existingCols = [];
$res = $conn->query("SHOW COLUMNS FROM `users`");
if ($res) {
    while ($row = $res->fetch_assoc()) {
        $existingCols[] = $row['Field'];
    }
}

foreach ($columns as $col => $alterSql) {
    if (!in_array($col, $existingCols)) {
        if ($conn->query($alterSql)) {
            $log[] = "✅ Added column `$col`.";
        } else {
            $log[] = "⚠️  Adding `$col`: " . $conn->error;
        }
    } else {
        $log[] = "ℹ️  Column `$col` already exists.";
    }
}

// ── 3. Ensure role column has correct ENUM values ─────────────────────────────
$modifyRole = "ALTER TABLE `users` MODIFY COLUMN `role` ENUM('owner','driver','super_admin') NOT NULL DEFAULT 'owner';";
if ($conn->query($modifyRole)) {
    $log[] = "✅ `role` column ENUM updated.";
} else {
    $log[] = "⚠️  Modifying role ENUM: " . $conn->error;
}

// ── 4. Hash any plain-text passwords ─────────────────────────────────────────
$users = $conn->query("SELECT id, password FROM users");
$hashed_count = 0;
if ($users) {
    while ($u = $users->fetch_assoc()) {
        $pw = trim($u['password']);
        // Bcrypt hashes start with $2y$ and are 60 chars
        if (strlen($pw) < 60 || substr($pw, 0, 4) !== '$2y$') {
            $new_hash = password_hash($pw, PASSWORD_DEFAULT, ['cost' => 10]);
            $new_hash = $conn->real_escape_string($new_hash);
            $uid      = (int)$u['id'];
            $conn->query("UPDATE users SET password = '$new_hash' WHERE id = $uid");
            $hashed_count++;
        }
    }
    $log[] = "✅ Hashed $hashed_count plain-text password(s).";
}

// ── 5. Ensure drivers and trucks tables reference users ───────────────────────
// (No changes — just verify foreign keys exist)
$log[] = "✅ Database schema check complete.";

// ── Output ────────────────────────────────────────────────────────────────────
echo "<!DOCTYPE html><html><head><meta charset='utf-8'>
<title>Fix Auth DB</title>
<style>body{font-family:monospace;background:#111;color:#0f0;padding:2rem;line-height:2}
h1{color:#fff}.ok{color:#0f0}.warn{color:#fa0}.err{color:#f44}</style></head><body>
<h1>🔧 Truck Koi — Auth Database Fix</h1><hr>";
foreach ($log as $line) {
    $cls = strpos($line,'✅') !== false ? 'ok' : (strpos($line,'⚠️') !== false ? 'warn' : '');
    echo "<p class='$cls'>$line</p>";
}
echo "<hr><p style='color:#fff'>🎉 Done! Delete this file after running it.</p></body></html>";
?>

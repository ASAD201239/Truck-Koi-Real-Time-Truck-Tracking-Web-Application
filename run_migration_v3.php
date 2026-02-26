<?php
/**
 * run_migration_v3.php
 * Run ONCE: http://localhost/tracker/run_migration_v3.php
 * Adds financial fields to journeys table.
 */
require_once __DIR__ . '/db.php';

$log = [];

$statements = [
    "ALTER TABLE `journeys` ADD COLUMN `toll_fee` DECIMAL(10,2) DEFAULT 0 AFTER `helper_bill`",
    "ALTER TABLE `journeys` ADD COLUMN `trip_income` DECIMAL(10,2) DEFAULT 0 AFTER `toll_fee`",
    "ALTER TABLE `journeys` ADD COLUMN `total_expense` DECIMAL(10,2) DEFAULT 0 AFTER `trip_income`",
    "ALTER TABLE `journeys` ADD COLUMN `revenue` DECIMAL(10,2) DEFAULT 0 AFTER `total_expense`",
    "ALTER TABLE `journeys` ADD COLUMN `completed_at` DATETIME DEFAULT NULL AFTER `revenue`",
];

foreach ($statements as $sql) {
    if ($conn->query($sql)) {
        $log[] = "✅ " . substr($sql, 0, 70) . "...";
    } else {
        // Duplicate column = already migrated, not an error
        if (strpos($conn->error, 'Duplicate') !== false) {
            $log[] = "ℹ️  Column already exists — skipped.";
        } else {
            $log[] = "⚠️  " . $conn->error;
        }
    }
}

// Backfill existing completed trips
$backfill = "UPDATE journeys SET
    trip_income = COALESCE(rent_amount, 0),
    total_expense = COALESCE(fuel_cost, 0) + COALESCE(driver_bill, 0) + COALESCE(helper_bill, 0),
    revenue = COALESCE(net_revenue, 0),
    completed_at = COALESCE(completed_at, end_time)
WHERE status = 'completed' AND (trip_income = 0 OR trip_income IS NULL)";

if ($conn->query($backfill)) {
    $log[] = "✅ Backfilled " . $conn->affected_rows . " existing trips.";
} else {
    $log[] = "⚠️  Backfill: " . $conn->error;
}

echo "<!DOCTYPE html><html><head><meta charset='utf-8'>
<title>Migration V3</title>
<style>body{font-family:monospace;background:#111;color:#0f0;padding:2rem;line-height:2}h1{color:#fff}</style></head><body>
<h1>🔧 Truck Koi — Migration V3 (Finance)</h1><hr>";
foreach ($log as $line) echo "<p>$line</p>";
echo "<hr><p style='color:#fff'>🎉 Done! Delete this file after running.</p></body></html>";
?>

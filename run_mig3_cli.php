<?php
require_once __DIR__ . '/db.php';
$stmts = [
    "ALTER TABLE journeys ADD COLUMN toll_fee DECIMAL(10,2) DEFAULT 0 AFTER helper_bill",
    "ALTER TABLE journeys ADD COLUMN trip_income DECIMAL(10,2) DEFAULT 0 AFTER toll_fee",
    "ALTER TABLE journeys ADD COLUMN total_expense DECIMAL(10,2) DEFAULT 0 AFTER trip_income",
    "ALTER TABLE journeys ADD COLUMN revenue DECIMAL(10,2) DEFAULT 0 AFTER total_expense",
    "ALTER TABLE journeys ADD COLUMN completed_at DATETIME DEFAULT NULL AFTER revenue",
];
foreach ($stmts as $s) {
    if ($conn->query($s)) { echo "OK\n"; } 
    else { echo "SKIP: " . $conn->error . "\n"; }
}
$conn->query("UPDATE journeys SET trip_income=COALESCE(rent_amount,0), total_expense=COALESCE(fuel_cost,0)+COALESCE(driver_bill,0)+COALESCE(helper_bill,0), revenue=COALESCE(net_revenue,0), completed_at=COALESCE(completed_at,end_time) WHERE status='completed' AND (trip_income=0 OR trip_income IS NULL)");
echo "BACKFILL: " . $conn->affected_rows . " rows\n";
echo "DONE\n";

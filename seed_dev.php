<?php
require_once 'init.php';

// 1. Promote User 1 to super_admin
$conn->query("UPDATE users SET role = 'super_admin' WHERE id = 1");
echo "✅ User 1 promoted to super_admin\n";

// 2. Add dummy devices if they don't exist
$devices = [
    ['device_id' => 'GPS-001', 'expiry_date' => date('Y-m-d H:i:s', strtotime('+30 days')), 'payment_status' => 'paid'],
    ['device_id' => 'GPS-002', 'expiry_date' => date('Y-m-d H:i:s', strtotime('+5 days')), 'payment_status' => 'paid'],
    ['device_id' => 'GPS-003', 'expiry_date' => date('Y-m-d H:i:s', strtotime('-1 days')), 'payment_status' => 'unpaid'],
    ['device_id' => 'GPS-004', 'expiry_date' => date('Y-m-d H:i:s', strtotime('+60 days')), 'payment_status' => 'pending'],
];

foreach ($devices as $d) {
    $did = $d['device_id'];
    $exp = $d['expiry_date'];
    $pay = $d['payment_status'];
    
    $check = $conn->query("SELECT id FROM devices WHERE device_id = '$did'");
    if ($check->num_rows == 0) {
        $conn->query("INSERT INTO devices (device_id, expiry_date, payment_status) VALUES ('$did', '$exp', '$pay')");
        echo "✅ Added device $did\n";
    }
}

// 3. Assign one device to user 1 for testing
$conn->query("UPDATE devices SET user_id = 1 WHERE device_id = 'GPS-001'");
echo "✅ Assigned GPS-001 to User 1\n";
?>

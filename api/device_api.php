<?php
header('Content-Type: application/json');
require_once '../init.php';

if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$user_id = $_SESSION['user_id'];
$method = $_SERVER['REQUEST_METHOD'];
$is_admin = (isset($_SESSION['user_role']) && ($_SESSION['user_role'] === 'admin' || $_SESSION['user_role'] === 'super_admin'));

if ($method === 'GET') {
    $action = $_GET['action'] ?? 'list';
    
    if ($action === 'list') {
        // List devices for the current user
        $sql = "SELECT d.*, t.name as truck_name 
                FROM devices d 
                LEFT JOIN trucks t ON d.truck_id = t.id 
                WHERE d.user_id = $user_id";
        
        $result = $conn->query($sql);
        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
        echo json_encode(['success' => true, 'data' => $data]);
    } 
    elseif ($action === 'check_subscription') {
        $sql = "SELECT expiry_date, payment_status FROM devices WHERE user_id = $user_id ORDER BY expiry_date ASC LIMIT 1";
        $result = $conn->query($sql);
        if ($result && $row = $result->fetch_assoc()) {
            echo json_encode(['success' => true, 'data' => $row]);
        } else {
            echo json_encode(['success' => false, 'message' => 'No subscription found']);
        }
    }
    exit();
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    $action = $input['action'] ?? '';

    if ($action === 'assign_device') {
        $device_id = $conn->real_escape_string($input['device_id'] ?? '');
        
        if (empty($device_id)) {
            echo json_encode(['success' => false, 'message' => 'Device ID required']);
            exit();
        }

        // Check if device exists and is unassigned (security check)
        $check = $conn->query("SELECT id FROM devices WHERE device_id = '$device_id' AND user_id IS NULL");
        if ($check->num_rows > 0) {
            $sql = "UPDATE devices SET user_id = $user_id WHERE device_id = '$device_id'";
            if ($conn->query($sql)) {
                echo json_encode(['success' => true, 'message' => 'Device assigned successfully']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to assign device']);
            }
        } else {
            echo json_encode(['success' => false, 'message' => 'Device not found or already assigned. Please contact support.']);
        }
    }
    exit();
}
?>

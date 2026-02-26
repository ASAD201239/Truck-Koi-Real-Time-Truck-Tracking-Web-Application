<?php
header('Content-Type: application/json');
require_once '../init.php';

if (!isLoggedIn() || $_SESSION['user_role'] !== 'super_admin') {
    echo json_encode(['success' => false, 'message' => 'Unauthorized: Super Admin access required']);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $action = $_GET['action'] ?? 'stats';
    
    if ($action === 'stats') {
        $user_count = $conn->query("SELECT COUNT(*) FROM users")->fetch_row()[0];
        $truck_count = $conn->query("SELECT COUNT(*) FROM trucks")->fetch_row()[0];
        $device_count = $conn->query("SELECT COUNT(*) FROM devices")->fetch_row()[0];
        $expired_count = $conn->query("SELECT COUNT(*) FROM devices WHERE expiry_date < NOW()")->fetch_row()[0];
        
        echo json_encode([
            'success' => true,
            'stats' => [
                'users' => $user_count,
                'trucks' => $truck_count,
                'devices' => $device_count,
                'expired' => $expired_count
            ]
        ]);
    }
    elseif ($action === 'list_users') {
        $result = $conn->query("SELECT id, name, phone, role, created_at FROM users ORDER BY created_at DESC");
        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
        echo json_encode(['success' => true, 'data' => $data]);
    }
    elseif ($action === 'list_all_devices') {
        $sql = "SELECT d.*, u.name as owner_name 
                FROM devices d 
                LEFT JOIN users u ON d.user_id = u.id 
                ORDER BY d.created_at DESC";
        $result = $conn->query($sql);
        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
        echo json_encode(['success' => true, 'data' => $data]);
    }
    exit();
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    $action = $input['action'] ?? '';
    
    if ($action === 'delete_user') {
        $uid = (int)$input['user_id'];
        if ($uid === 1 || $uid === $_SESSION['user_id']) {
            echo json_encode(['success' => false, 'message' => 'Cannot delete primary admin or yourself']);
            exit();
        }
        if ($conn->query("DELETE FROM users WHERE id = $uid")) {
            echo json_encode(['success' => true, 'message' => 'User deleted successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Delete failed: ' . $conn->error]);
        }
    }
    elseif ($action === 'update_expiry') {
        $did = (int)$input['id'];
        $new_date = $conn->real_escape_string($input['expiry_date']);
        if ($conn->query("UPDATE devices SET expiry_date = '$new_date' WHERE id = $did")) {
            echo json_encode(['success' => true, 'message' => 'Expiry updated']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Update failed']);
        }
    }
    exit();
}
?>

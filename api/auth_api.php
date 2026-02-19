<?php
header('Content-Type: application/json');
require_once '../init.php';

$input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
$action = $input['action'] ?? '';

if ($action === 'login') {
    $phone = $conn->real_escape_string($input['email'] ?? $input['phone'] ?? ''); // Map email/phone for convenience
    $password = $input['password'] ?? '';
    
    if (!empty($phone) && !empty($password)) {
        // Robust phone matching: strip everything but digits and match last 10 digits
        $digits = preg_replace('/[^0-9]/', '', $phone);
        $search_condition = "email = '$phone' OR username = '$phone'";
        
        if (strlen($digits) >= 10) {
            $last10 = substr($digits, -10);
            $search_condition .= " OR phone LIKE '%$last10'";
        } else {
            $search_condition .= " OR phone = '$phone'";
        }
        
        $sql = "SELECT * FROM users WHERE $search_condition LIMIT 1";
        $result = $conn->query($sql);
        
        if ($result && $result->num_rows > 0) {
            $user = $result->fetch_assoc();
            
            // Allow both hashed passwords (password_verify) AND plain-text passwords (direct comparison)
            $is_match = false;
            if (password_verify($password, $user['password'])) {
                $is_match = true;
            } elseif ($password === $user['password']) {
                $is_match = true;
                // Proactively hash the password for security if it was plain-text
                $new_hash = password_hash($password, PASSWORD_DEFAULT);
                $conn->query("UPDATE users SET password = '$new_hash' WHERE id = {$user['id']}");
            }

            if ($is_match) {
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['user_name'] = $user['name'] ?? 'User';
                
                echo json_encode([
                    'success' => true,
                    'user' => [
                        'id' => $user['id'],
                        'name' => $user['name'] ?? 'User',
                        'phone' => $user['phone'] ?? '',
                        'avatar' => $user['profile_image'] ?? null
                    ]
                ]);
            } else {
                echo json_encode(['success' => false, 'message' => 'পাসওয়ার্ড সঠিক নয়']);
            }
        } else {
            echo json_encode(['success' => false, 'message' => 'ব্যবহারকারী পাওয়া যায়নি']);
        }

    } else {
        echo json_encode(['success' => false, 'message' => 'Please fill all fields']);
    }
}

elseif ($action === 'check_session') {
    if (isLoggedIn()) {
        echo json_encode([
            'success' => true,
            'user' => [
                'id' => $_SESSION['user_id'],
                'name' => $_SESSION['user_name'] ?? 'Admin',
                'avatar' => $_SESSION['user_avatar'] ?? null
            ]
        ]);
    } else {
        echo json_encode(['success' => false]);
    }
}

elseif ($action === 'logout') {
    session_destroy();
    echo json_encode(['success' => true]);
}
?>

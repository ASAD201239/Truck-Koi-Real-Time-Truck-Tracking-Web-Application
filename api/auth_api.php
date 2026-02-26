<?php
header('Content-Type: application/json');
require_once '../init.php';

$input  = json_decode(file_get_contents('php://input'), true) ?? [];
$input  = array_merge($_POST, $input); // merge form-data fallback
$action = $input['action'] ?? $_GET['action'] ?? '';

// ─── LOGIN ────────────────────────────────────────────────────────────────────
if ($action === 'login') {

    $identifier = trim($input['identifier'] ?? $input['email'] ?? $input['phone'] ?? $input['user_login'] ?? '');
    $password   = $input['user_pass'] ?? $input['password'] ?? $input['pass'] ?? '';
    $login_role = trim($input['role'] ?? '');

    $identifier = trim($identifier);
    $password   = trim($password);

    if (empty($identifier)) {
        echo json_encode(['success' => false, 'message' => 'ইমেইল বা ফোন নম্বর দিন']);
        exit;
    }
    if (empty($password)) {
        echo json_encode(['success' => false, 'message' => 'পাসওয়ার্ড দিন']);
        exit;
    }

    // Convert Bengali digits → English digits
    $bnDigits   = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    $enDigits   = ['0','1','2','3','4','5','6','7','8','9'];
    $identEn    = str_replace($bnDigits, $enDigits, $identifier);
    $cleanPhone = preg_replace('/[^0-9]/', '', $identEn);

    $esc_id    = $conn->real_escape_string($identifier);
    $esc_idEn  = $conn->real_escape_string($identEn);

    // Build WHERE clause: match email OR phone OR name
    $where = "(email = '$esc_id' OR email = '$esc_idEn'";
    if (!empty($cleanPhone)) {
        $esc_phone = $conn->real_escape_string($cleanPhone);
        $where .= " OR phone = '$esc_phone'";
        if (strlen($cleanPhone) >= 6) {
            $suffix = $conn->real_escape_string(substr($cleanPhone, -10));
            $where .= " OR phone LIKE '%$suffix'";
        }
    }
    $where .= " OR name = '$esc_id')";

    // Optional role filter
    $role_filter = '';
    if (!empty($login_role) && in_array($login_role, ['owner', 'driver'])) {
        $esc_role    = $conn->real_escape_string($login_role);
        $role_filter = " AND role = '$esc_role'";
    }

    $sql    = "SELECT * FROM users WHERE $where $role_filter LIMIT 1";
    $result = $conn->query($sql);

    if (!$result) {
        echo json_encode(['success' => false, 'message' => 'ডাটাবেজ ত্রুটি: ' . $conn->error]);
        exit;
    }

    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'ব্যবহারকারী পাওয়া যায়নি']);
        exit;
    }

    $user    = $result->fetch_assoc();
    $db_pass = trim($user['password'] ?? '');

    // Verify password (bcrypt or plain-text auto-upgrade)
    $is_match = false;
    if (!empty($db_pass)) {
        if (password_verify($password, $db_pass)) {
            $is_match = true;
        } elseif ($password === $db_pass) {
            // Plain-text password stored — hash it now
            $new_hash = password_hash($password, PASSWORD_DEFAULT, ['cost' => 10]);
            $uid_safe = (int)$user['id'];
            $conn->query("UPDATE users SET password = '$new_hash' WHERE id = $uid_safe");
            $is_match = true;
        }
    }

    if (!$is_match) {
        echo json_encode(['success' => false, 'message' => 'পাসওয়ার্ড সঠিক নয়']);
        exit;
    }

    // ── Success: set session + generate JWT ────────────────────────────────
    $_SESSION['user_id']    = $user['id'];
    $_SESSION['user_name']  = $user['name']          ?? 'User';
    $_SESSION['user_phone'] = $user['phone']          ?? '';
    $_SESSION['user_email'] = $user['email']          ?? '';
    $_SESSION['user_avatar']= $user['profile_image']  ?? null;
    $_SESSION['user_role']  = $user['role']           ?? 'owner';

    $token = generateJWT($user['id'], $user['role']);

    echo json_encode([
        'success' => true,
        'token'   => $token,
        'user'    => [
            'id'           => (int)$user['id'],
            'name'         => $user['name']         ?? 'User',
            'email'        => $user['email']         ?? '',
            'role'         => $user['role']          ?? 'owner',
            'profileImage' => $user['profile_image'] ?? null,
        ],
    ]);
}

// ─── REGISTER ─────────────────────────────────────────────────────────────────
elseif ($action === 'register') {

    $name     = trim($input['name']     ?? '');
    $phone    = trim($input['phone']    ?? '');
    $email    = trim($input['email']    ?? '');
    $password = $input['password']      ?? '';
    $role     = trim($input['role']     ?? 'owner');

    // ── Validation ────────────────────────────────────────────────────────
    if (empty($name)) {
        echo json_encode(['success' => false, 'message' => 'নাম দিন']); exit;
    }
    if (strlen($name) < 3) {
        echo json_encode(['success' => false, 'message' => 'নাম কমপক্ষে ৩ অক্ষর হতে হবে']); exit;
    }
    if (empty($phone) && empty($email)) {
        echo json_encode(['success' => false, 'message' => 'ফোন নম্বর বা ইমেইল দিন']); exit;
    }
    if (!empty($email) && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'ইমেইল ঠিকানা সঠিক নয়']); exit;
    }
    if (empty($password)) {
        echo json_encode(['success' => false, 'message' => 'পাসওয়ার্ড দিন']); exit;
    }
    if (strlen($password) < 6) {
        echo json_encode(['success' => false, 'message' => 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে']); exit;
    }
    if (!in_array($role, ['owner', 'driver'])) {
        $role = 'owner';
    }

    $esc_name  = $conn->real_escape_string($name);
    $esc_phone = $conn->real_escape_string($phone);
    $esc_email = $conn->real_escape_string($email);

    // ── Duplicate check ───────────────────────────────────────────────────
    if (!empty($phone)) {
        $c = $conn->query("SELECT id FROM users WHERE phone = '$esc_phone' LIMIT 1");
        if ($c && $c->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'এই ফোন নম্বরটি আগে থেকেই নিবন্ধিত']); exit;
        }
    }
    if (!empty($email)) {
        $c = $conn->query("SELECT id FROM users WHERE email = '$esc_email' LIMIT 1");
        if ($c && $c->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'এই ইমেইলটি আগে থেকেই নিবন্ধিত']); exit;
        }
    }

    // ── Hash password & insert ────────────────────────────────────────────
    $hashed = password_hash($password, PASSWORD_DEFAULT, ['cost' => 10]);

    $sql = "INSERT INTO users (name, phone, email, password, role)
            VALUES ('$esc_name', '$esc_phone', '$esc_email', '$hashed', '$role')";

    if ($conn->query($sql)) {
        $new_id = $conn->insert_id;

        $_SESSION['user_id']    = $new_id;
        $_SESSION['user_name']  = $name;
        $_SESSION['user_phone'] = $phone;
        $_SESSION['user_email'] = $email;
        $_SESSION['user_role']  = $role;

        $token = generateJWT($new_id, $role);

        echo json_encode([
            'success' => true,
            'message' => 'অ্যাকাউন্ট তৈরি হয়েছে',
            'token'   => $token,
            'user'    => [
                'id'           => (int)$new_id,
                'name'         => $name,
                'email'        => $email,
                'role'         => $role,
                'profileImage' => null,
            ],
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'নিবন্ধন ব্যর্থ হয়েছে: ' . $conn->error]);
    }
}

// ─── CHECK SESSION / TOKEN ────────────────────────────────────────────────────
elseif ($action === 'check_session') {
    $authUser = getAuthUser();
    if ($authUser) {
        echo json_encode([
            'success' => true,
            'user'    => [
                'id'           => (int)$authUser['id'],
                'name'         => $authUser['name']          ?? 'User',
                'email'        => $authUser['email']         ?? '',
                'role'         => $authUser['role']          ?? 'owner',
                'profileImage' => $authUser['profile_image'] ?? null,
            ],
        ]);
    } else {
        echo json_encode(['success' => false]);
    }
}

// ─── LOGOUT ───────────────────────────────────────────────────────────────────
elseif ($action === 'logout') {
    session_destroy();
    echo json_encode(['success' => true, 'message' => 'লগআউট সফল হয়েছে']);
}

// ─── UPDATE PROFILE ────────────────────────────────────────────────────────────
elseif ($action === 'update_profile') {
    $authUser = getAuthUser();
    if (!$authUser) {
        echo json_encode(['success' => false, 'message' => 'অননুমোদিত অ্যাক্সেস']); exit;
    }

    $name  = trim($input['name']  ?? '');
    $email = trim($input['email'] ?? '');
    $phone = trim($input['phone'] ?? '');
    $uid   = (int)$authUser['id'];

    if (empty($name)) {
        echo json_encode(['success' => false, 'message' => 'নাম দিন']); exit;
    }
    if (strlen($name) < 3) {
        echo json_encode(['success' => false, 'message' => 'নাম কমপক্ষে ৩ অক্ষর হতে হবে']); exit;
    }

    $esc_name  = $conn->real_escape_string($name);
    $esc_email = $conn->real_escape_string($email);
    $esc_phone = $conn->real_escape_string($phone);

    // Check for duplicate email
    if (!empty($email)) {
        $check = $conn->query("SELECT id FROM users WHERE email = '$esc_email' AND id != $uid LIMIT 1");
        if ($check && $check->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'এই ইমেইলটি অন্য একজন ব্যবহার করছেন']); exit;
        }
    }

    // Check for duplicate phone
    if (!empty($phone)) {
        $check = $conn->query("SELECT id FROM users WHERE phone = '$esc_phone' AND id != $uid LIMIT 1");
        if ($check && $check->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'এই ফোন নম্বরটি অন্য একজন ব্যবহার করছেন']); exit;
        }
    }

    $update_sql = "UPDATE users SET name = '$esc_name', email = '$esc_email', phone = '$esc_phone' WHERE id = $uid";

    if ($conn->query($update_sql)) {
        echo json_encode([
            'success' => true,
            'message' => 'প্রোফাইল আপডেট সফল হয়েছে',
            'user'    => [
                'id'    => $uid,
                'name'  => $name,
                'email' => $email,
                'phone' => $phone,
                'role'  => $authUser['role'],
                'profileImage' => $authUser['profile_image'] ?? null,
            ]
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'আপডেট ব্যর্থ হয়েছে: ' . $conn->error]);
    }
}

// ─── UPDATE PASSWORD ───────────────────────────────────────────────────────────
elseif ($action === 'update_password') {
    $authUser = getAuthUser();
    if (!$authUser) {
        echo json_encode(['success' => false, 'message' => 'অননুমোদিত অ্যাক্সেস']); exit;
    }

    $current_password = $input['current_password'] ?? '';
    $new_password     = $input['new_password']     ?? '';

    if (empty($current_password) || empty($new_password)) {
        echo json_encode(['success' => false, 'message' => 'সবগুলো ফিল্ড পূরণ করুন']); exit;
    }
    if (strlen($new_password) < 6) {
        echo json_encode(['success' => false, 'message' => 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে']); exit;
    }

    $uid  = (int)$authUser['id'];
    $sql  = "SELECT password FROM users WHERE id = $uid";
    $res  = $conn->query($sql);
    $user = $res->fetch_assoc();

    if (!password_verify($current_password, $user['password'])) {
        echo json_encode(['success' => false, 'message' => 'বর্তমান পাসওয়ার্ডটি ভুল']); exit;
    }

    $hashed = password_hash($new_password, PASSWORD_DEFAULT, ['cost' => 10]);
    if ($conn->query("UPDATE users SET password = '$hashed' WHERE id = $uid")) {
        echo json_encode(['success' => true, 'message' => 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে']);
    } else {
        echo json_encode(['success' => false, 'message' => 'পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে']);
    }
}

// ─── UNKNOWN ACTION ───────────────────────────────────────────────────────────
else {
    echo json_encode(['success' => false, 'message' => 'Invalid action: ' . htmlspecialchars($action)]);
}
?>

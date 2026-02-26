<?php
/**
 * auth_middleware.php
 * ──────────────────
 * Reusable JWT & role-based access control middleware for Truck Koi API.
 *
 * Usage:
 *   require_once '../api/middleware.php';
 *   $user = requireAuth();       // Any logged-in user
 *   $user = requireOwner();      // Only owners
 *   $user = requireDriver();     // Only drivers
 */

require_once __DIR__ . '/../init.php';

/**
 * Require a valid JWT token or active session.
 * Returns the user row array on success, or sends 401 JSON and exits.
 */
function requireAuth() {
    $user = getAuthUser();
    if (!$user) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'অনুগ্রহ করে লগইন করুন']);
        exit;
    }
    return $user;
}

/**
 * Only allow users with role === "owner".
 * Drivers are blocked with 403.
 */
function requireOwner() {
    $user = requireAuth();
    if ($user['role'] !== 'owner') {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'শুধুমাত্র মালিকরা এই কাজ করতে পারবেন']);
        exit;
    }
    return $user;
}

/**
 * Only allow users with role === "driver".
 * Owners are blocked with 403.
 */
function requireDriver() {
    $user = requireAuth();
    if ($user['role'] !== 'driver') {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'শুধুমাত্র ড্রাইভাররা এই কাজ করতে পারবেন']);
        exit;
    }
    return $user;
}
?>

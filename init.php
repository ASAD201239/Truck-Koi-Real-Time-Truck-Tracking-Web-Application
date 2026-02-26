<?php
error_reporting(E_ALL);
ini_set('display_errors', 0); // Don't expose errors in JSON API responses

// ─── JWT Secret ───────────────────────────────────────────────────────────────
define('JWT_SECRET', 'TruckKoi_2024_Super_Secret_JWT_Key_XyZ!@#');

// ─── CORS ─────────────────────────────────────────────────────────────────────
// Must send explicit origin (not wildcard) when withCredentials: true
$allowed_origins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost',
    'http://127.0.0.1:5173',
    'http://127.0.0.1',
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    // Fallback for same-origin or unknown — allow localhost dev
    header("Access-Control-Allow-Origin: http://localhost:5173");
}
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Max-Age: 86400');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

session_start();

require_once __DIR__ . '/db.php';

// ─── Session Helpers ──────────────────────────────────────────────────────────
function isLoggedIn() {
    return isset($_SESSION['user_id']) && !empty($_SESSION['user_id']);
}

function requireLogin() {
    if (!isLoggedIn()) {
        header('Location: login.php');
        exit();
    }
}

// ─── JWT Functions ────────────────────────────────────────────────────────────
/**
 * Generate a signed JWT with userId and role.
 * Expires in 7 days.
 */
function generateJWT($userId, $role) {
    $secret = JWT_SECRET;

    $header  = rtrim(base64_encode('{"alg":"HS256","typ":"JWT"}'), '=');
    $payload = rtrim(base64_encode(json_encode([
        'userId' => (int)$userId,
        'role'   => $role,
        'iat'    => time(),
        'exp'    => time() + (7 * 24 * 3600), // 7 days
    ])), '=');

    $sig = rtrim(base64_encode(hash_hmac('sha256', "$header.$payload", $secret, true)), '=');

    return "$header.$payload.$sig";
}

/**
 * Verify a JWT token. Returns the payload array on success, null on failure.
 */
function verifyJWT($token) {
    $secret = JWT_SECRET;
    $parts  = explode('.', $token);
    if (count($parts) !== 3) return null;

    [$header, $payload, $sig] = $parts;

    $expected = rtrim(base64_encode(hash_hmac('sha256', "$header.$payload", $secret, true)), '=');
    if (!hash_equals($expected, $sig)) return null;

    // Decode payload (pad base64 if needed)
    $padded = $payload . str_repeat('=', (4 - strlen($payload) % 4) % 4);
    $data   = json_decode(base64_decode($padded), true);

    if (!$data || !isset($data['exp']) || $data['exp'] < time()) return null;

    return $data;
}

/**
 * Get the authenticated user from JWT (Authorization header) or PHP session.
 * Returns a user row array or null.
 */
function getAuthUser() {
    global $conn;

    // 1. Try JWT from Authorization header
    $headers = [];
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
    }
    // Also check apache_request_headers and manual fallback
    $authHeader = $headers['Authorization']
        ?? $headers['authorization']
        ?? $_SERVER['HTTP_AUTHORIZATION']
        ?? '';

    if (strpos($authHeader, 'Bearer ') === 0) {
        $token   = substr($authHeader, 7);
        $payload = verifyJWT($token);
        if ($payload && isset($payload['userId'])) {
            $uid    = (int)$payload['userId'];
            $result = $conn->query(
                "SELECT id, name, email, phone, role, profile_image FROM users WHERE id = $uid LIMIT 1"
            );
            if ($result && $result->num_rows > 0) {
                return $result->fetch_assoc();
            }
        }
    }

    // 2. Fall back to PHP session
    if (isLoggedIn()) {
        $uid    = (int)$_SESSION['user_id'];
        $result = $conn->query(
            "SELECT id, name, email, phone, role, profile_image FROM users WHERE id = $uid LIMIT 1"
        );
        if ($result && $result->num_rows > 0) {
            return $result->fetch_assoc();
        }
    }

    return null;
}
?>

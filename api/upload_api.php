<?php
header('Content-Type: application/json');
require_once '../init.php';

$authUser = getAuthUser();
if (!$authUser) {
    echo json_encode(['success' => false, 'message' => 'অননুমোদিত অ্যাক্সেস']);
    exit;
}

$uid    = (int)$authUser['id'];
$type   = $_POST['type']   ?? ''; // 'owner', 'truck', 'driver'
$target = (int)($_POST['id'] ?? 0);

if (!isset($_FILES['photo']) || $_FILES['photo']['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(['success' => false, 'message' => 'ফাইল আপলোড ব্যর্থ হয়েছে']);
    exit;
}

$file     = $_FILES['photo'];
$maxSize  = 5 * 1024 * 1024; // 5 MB
$allowed  = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
$finfo    = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

if ($file['size'] > $maxSize) {
    echo json_encode(['success' => false, 'message' => 'ফাইলের আকার ৫ MB এর বেশি হতে পারবে না']);
    exit;
}
if (!in_array($mimeType, $allowed)) {
    echo json_encode(['success' => false, 'message' => 'শুধুমাত্র JPG, PNG, WEBP বা GIF ফাইল আপলোড করুন']);
    exit;
}

// Build upload directory
$uploadDir = __DIR__ . '/../uploads/';
if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

$ext      = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = uniqid($type . '_', true) . '.' . strtolower($ext);
$dest     = $uploadDir . $filename;
$url      = '/tracker/uploads/' . $filename;

if (!move_uploaded_file($file['tmp_name'], $dest)) {
    echo json_encode(['success' => false, 'message' => 'ফাইল সংরক্ষণে সমস্যা হয়েছে']);
    exit;
}

// ── Update DB depending on type ─────────────────────────────────────────────
if ($type === 'owner') {
    // Fetch old image to delete
    $old = @$conn->query("SELECT profile_image FROM users WHERE id = $uid")->fetch_assoc();
    @$conn->query("UPDATE users SET profile_image = '{$conn->real_escape_string($url)}' WHERE id = $uid");
    _deleteOld($old['profile_image'] ?? null);
    echo json_encode(['success' => true, 'url' => $url, 'message' => 'প্রোফাইল ছবি আপডেট হয়েছে']);

} elseif ($type === 'truck') {
    if (!$target) { echo json_encode(['success' => false, 'message' => 'ট্রাক আইডি প্রয়োজন']); exit; }
    $old = $conn->query("SELECT truck_image FROM trucks WHERE id = $target AND user_id = $uid")->fetch_assoc();
    if ($old === false || $old === null) { echo json_encode(['success' => false, 'message' => 'ট্রাক পাওয়া যায়নি']); exit; }
    $conn->query("UPDATE trucks SET truck_image = '{$conn->real_escape_string($url)}' WHERE id = $target AND user_id = $uid");
    _deleteOld($old['truck_image'] ?? null);
    echo json_encode(['success' => true, 'url' => $url, 'message' => 'ট্রাকের ছবি আপডেট হয়েছে']);

} elseif ($type === 'driver') {
    if (!$target) { echo json_encode(['success' => false, 'message' => 'ড্রাইভার আইডি প্রয়োজন']); exit; }
    $old = $conn->query("SELECT driver_image FROM drivers WHERE id = $target AND user_id = $uid")->fetch_assoc();
    if (!$old) { echo json_encode(['success' => false, 'message' => 'ড্রাইভার পাওয়া যায়নি']); exit; }
    $conn->query("UPDATE drivers SET driver_image = '{$conn->real_escape_string($url)}' WHERE id = $target AND user_id = $uid");
    _deleteOld($old['driver_image'] ?? null);
    echo json_encode(['success' => true, 'url' => $url, 'message' => 'ড্রাইভারের ছবি আপডেট হয়েছে']);

} elseif ($type === 'delete_owner') {
    $old = $conn->query("SELECT profile_image FROM users WHERE id = $uid")->fetch_assoc();
    $conn->query("UPDATE users SET profile_image = NULL WHERE id = $uid");
    _deleteOld($old['profile_image'] ?? null);
    echo json_encode(['success' => true, 'message' => 'ছবি মুছে ফেলা হয়েছে']);

} elseif ($type === 'delete_truck') {
    if (!$target) { echo json_encode(['success' => false, 'message' => 'ট্রাক আইডি প্রয়োজন']); exit; }
    $old = $conn->query("SELECT truck_image FROM trucks WHERE id = $target AND user_id = $uid")->fetch_assoc();
    $conn->query("UPDATE trucks SET truck_image = NULL WHERE id = $target AND user_id = $uid");
    _deleteOld($old['truck_image'] ?? null);
    echo json_encode(['success' => true, 'message' => 'ট্রাকের ছবি মুছে ফেলা হয়েছে']);

} elseif ($type === 'delete_driver') {
    if (!$target) { echo json_encode(['success' => false, 'message' => 'ড্রাইভার আইডি প্রয়োজন']); exit; }
    $old = $conn->query("SELECT driver_image FROM drivers WHERE id = $target AND user_id = $uid")->fetch_assoc();
    $conn->query("UPDATE drivers SET driver_image = NULL WHERE id = $target AND user_id = $uid");
    _deleteOld($old['driver_image'] ?? null);
    echo json_encode(['success' => true, 'message' => 'ড্রাইভারের ছবি মুছে ফেলা হয়েছে']);

} else {
    echo json_encode(['success' => false, 'message' => 'অবৈধ আপলোড ধরন']);
}

function _deleteOld($path) {
    if (!$path) return;
    $abs = __DIR__ . '/../' . ltrim(str_replace('/tracker/', '', $path), '/');
    if (file_exists($abs)) @unlink($abs);
}
?>

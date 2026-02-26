<?php
header('Content-Type: application/json');
require_once '../init.php';

// ── Auth: JWT or session ──────────────────────────────────────────────────────
$authUser = getAuthUser();
if (!$authUser) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'অনুগ্রহ করে লগইন করুন']);
    exit();
}

$user_id = (int)$authUser['id'];
$user_role = $authUser['role'];
$method = $_SERVER['REQUEST_METHOD'];

// ═══════════════════════════════════════════════════════════════════════════════
// GET ACTIONS
// ═══════════════════════════════════════════════════════════════════════════════
if ($method === 'GET') {
    $action = $_GET['action'] ?? '';

    // ── Check active journey ──────────────────────────────────────────────
    if ($action === 'check_active') {
        $truck_id = (int)$_GET['truck_id'];
        $sql = "SELECT id, start_time FROM journeys WHERE truck_id = $truck_id AND user_id = $user_id AND status = 'active' LIMIT 1";
        $result = $conn->query($sql);
        if ($result && $result->num_rows > 0) {
            echo json_encode(['success' => true, 'active' => true, 'journey' => $result->fetch_assoc()]);
        } else {
            echo json_encode(['success' => true, 'active' => false]);
        }
    }

    // ── Get journey history for a truck ────────────────────────────────────
    elseif ($action === 'get_history') {
        $truck_id = (int)$_GET['truck_id'];
        $sql = "SELECT * FROM journeys WHERE truck_id = $truck_id AND user_id = $user_id ORDER BY start_time DESC";
        $result = $conn->query($sql);
        $data = [];
        while ($row = $result->fetch_assoc()) $data[] = $row;
        echo json_encode(['success' => true, 'data' => $data]);
    }

    // ── Get journey path (location points) ────────────────────────────────
    elseif ($action === 'get_path') {
        $journey_id = (int)$_GET['journey_id'];
        $sql = "SELECT lat, lng, created_at, speed FROM location_history WHERE journey_id = $journey_id ORDER BY created_at ASC";
        $result = $conn->query($sql);
        $data = [];
        while ($row = $result->fetch_assoc()) $data[] = $row;
        echo json_encode(['success' => true, 'data' => $data]);
    }

    // ── 30-Day Finance Summary (Owner only) ───────────────────────────────
    elseif ($action === 'get_finance_summary') {
        if ($user_role === 'driver') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'শুধুমাত্র মালিক']);
            exit();
        }

        $sql_30 = "SELECT 
                COUNT(*) as total_trips,
                SUM(COALESCE(trip_income, rent_amount, 0)) as total_income,
                SUM(COALESCE(total_expense, 0)) as total_expense,
                SUM(COALESCE(revenue, net_revenue, 0)) as total_revenue
            FROM journeys 
            WHERE user_id = $user_id 
              AND status = 'completed' 
              AND COALESCE(completed_at, end_time) >= DATE_SUB(NOW(), INTERVAL 30 DAY)";

        $sql_today = "SELECT 
                SUM(COALESCE(revenue, net_revenue, 0)) as today_profit
            FROM journeys 
            WHERE user_id = $user_id 
              AND status = 'completed' 
              AND DATE(COALESCE(completed_at, end_time)) = CURDATE()";

        $m = $conn->query($sql_30)->fetch_assoc();
        $t = $conn->query($sql_today)->fetch_assoc();

        $total_income = (float)($m['total_income'] ?? 0);
        $total_expense = (float)($m['total_expense'] ?? 0);
        $total_revenue = (float)($m['total_revenue'] ?? 0);

        echo json_encode([
            'success' => true,
            'total_trips' => (int)($m['total_trips'] ?? 0),
            'total_income' => $total_income,
            'total_expense' => $total_expense,
            'total_revenue' => $total_revenue,
            'profit_status' => $total_revenue >= 0 ? 'profit' : 'loss',
            'today_profit' => (float)($t['today_profit'] ?? 0),
        ]);
    }

    // ── All trips with finance (Owner only, filterable) ───────────────────
    elseif ($action === 'get_all_trips') {
        if ($user_role === 'driver') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'শুধুমাত্র মালিক']);
            exit();
        }

        $where = "j.user_id = $user_id";

        // Optional truck filter
        if (!empty($_GET['truck_id'])) {
            $tid = (int)$_GET['truck_id'];
            $where .= " AND j.truck_id = $tid";
        }
        // Optional date range
        if (!empty($_GET['date_from'])) {
            $df = $conn->real_escape_string($_GET['date_from']);
            $where .= " AND DATE(COALESCE(j.completed_at, j.start_time)) >= '$df'";
        }
        if (!empty($_GET['date_to'])) {
            $dt = $conn->real_escape_string($_GET['date_to']);
            $where .= " AND DATE(COALESCE(j.completed_at, j.start_time)) <= '$dt'";
        }
        // Optional status filter
        if (!empty($_GET['status'])) {
            $st = $conn->real_escape_string($_GET['status']);
            $where .= " AND j.status = '$st'";
        }

        $limit = min((int)($_GET['limit'] ?? 100), 500);

        $sql = "SELECT j.*, t.name as truck_name, t.plate_number, d.driver_name
                FROM journeys j 
                LEFT JOIN trucks t ON j.truck_id = t.id 
                LEFT JOIN drivers d ON t.driver_id = d.id
                WHERE $where 
                ORDER BY j.start_time DESC 
                LIMIT $limit";

        $result = $conn->query($sql);
        $data = [];
        if ($result) {
            while ($row = $result->fetch_assoc()) $data[] = $row;
        }
        echo json_encode(['success' => true, 'data' => $data]);
    }

    // ── Location History for a truck (with date filter) ───────────────────
    elseif ($action === 'get_location_history') {
        $truck_id = (int)($_GET['truck_id'] ?? 0);
        if (!$truck_id) {
            echo json_encode(['success' => false, 'message' => 'truck_id required']);
            exit();
        }

        $where = "lh.truck_id = $truck_id";

        // Driver can only see own truck
        if ($user_role === 'driver') {
            $where .= " AND EXISTS (
                SELECT 1 FROM trucks t 
                JOIN drivers dr ON t.driver_id = dr.id 
                WHERE t.id = $truck_id AND dr.phone_number = '" . $conn->real_escape_string($authUser['phone'] ?? '') . "'
            )";
        } else {
            // Owner must own the truck
            $where .= " AND EXISTS (SELECT 1 FROM trucks WHERE id = $truck_id AND user_id = $user_id)";
        }

        // Date filter
        if (!empty($_GET['date'])) {
            $date = $conn->real_escape_string($_GET['date']);
            $where .= " AND DATE(lh.created_at) = '$date'";
        }

        $sql = "SELECT lh.lat, lh.lng, lh.speed, lh.location_name, lh.created_at, lh.status
                FROM location_history lh
                WHERE $where
                ORDER BY lh.created_at ASC
                LIMIT 2000";

        $result = $conn->query($sql);
        $data = [];
        if ($result) {
            while ($row = $result->fetch_assoc()) $data[] = $row;
        }
        echo json_encode(['success' => true, 'data' => $data]);
    }

    // ── Get truck info with latest location for live tracking ─────────────
    elseif ($action === 'get_truck_live') {
        $truck_id = (int)($_GET['truck_id'] ?? 0);

        $sql = "SELECT t.*, d.driver_name, d.phone_number as driver_phone,
                    (SELECT MAX(lh.created_at) FROM location_history lh WHERE lh.truck_id = t.id) as last_updated
                FROM trucks t
                LEFT JOIN drivers d ON t.driver_id = d.id
                WHERE t.id = $truck_id AND t.user_id = $user_id";

        $result = $conn->query($sql);
        if ($result && $result->num_rows > 0) {
            echo json_encode(['success' => true, 'data' => $result->fetch_assoc()]);
        } else {
            echo json_encode(['success' => false, 'message' => 'ট্রাক পাওয়া যায়নি']);
        }
    }

    exit();
}

// ═══════════════════════════════════════════════════════════════════════════════
// POST ACTIONS
// ═══════════════════════════════════════════════════════════════════════════════
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) $input = $_POST;
    $action = $input['action'] ?? '';

    // ── Start Journey ─────────────────────────────────────────────────────
    if ($action === 'start_journey') {
        $truck_id = (int)$input['truck_id'];
        $start_loc = $conn->real_escape_string($input['start_location'] ?? 'Unknown');

        // Ensure no other active journey for this truck
        $conn->query("UPDATE journeys SET status = 'completed', end_time = NOW(), completed_at = NOW() WHERE truck_id = $truck_id AND user_id = $user_id AND status = 'active'");

        $sql = "INSERT INTO journeys (truck_id, user_id, status, start_location) VALUES ($truck_id, $user_id, 'active', '$start_loc')";
        if ($conn->query($sql)) {
            $journey_id = $conn->insert_id;
            $conn->query("UPDATE trucks SET status = 'running' WHERE id = $truck_id AND user_id = $user_id");
            echo json_encode(['success' => true, 'message' => 'যাত্রা শুরু হয়েছে', 'journey_id' => $journey_id]);
        } else {
            echo json_encode(['success' => false, 'message' => $conn->error]);
        }
    }

    // ── End Journey (with financial data) ──────────────────────────────────
    elseif ($action === 'end_journey') {
        $journey_id = (int)$input['journey_id'];
        $truck_id = (int)$input['truck_id'];
        $end_loc = $conn->real_escape_string($input['end_location'] ?? 'Unknown');

        // Financial fields
        $trip_income = (float)($input['trip_income'] ?? $input['rent_amount'] ?? 0);
        $fuel_cost = (float)($input['fuel_cost'] ?? 0);
        $helper_cost = (float)($input['helper_cost'] ?? $input['helper_bill'] ?? 0);
        $driver_cost = (float)($input['driver_cost'] ?? $input['driver_bill'] ?? 0);
        $toll_fee = (float)($input['toll_fee'] ?? 0);

        // Auto-calculate
        $total_expense = $fuel_cost + $helper_cost + $driver_cost + $toll_fee;
        $revenue = $trip_income - $total_expense;

        $sql = "UPDATE journeys SET 
                status = 'completed', 
                end_time = NOW(), 
                completed_at = NOW(),
                end_location = '$end_loc',
                trip_income = $trip_income,
                rent_amount = $trip_income,
                fuel_cost = $fuel_cost, 
                helper_bill = $helper_cost,
                driver_bill = $driver_cost, 
                toll_fee = $toll_fee,
                total_expense = $total_expense,
                revenue = $revenue,
                net_revenue = $revenue
                WHERE id = $journey_id AND user_id = $user_id";

        if ($conn->query($sql)) {
            $conn->query("UPDATE trucks SET status = 'idle' WHERE id = $truck_id AND user_id = $user_id");
            echo json_encode([
                'success' => true, 
                'message' => 'যাত্রা শেষ হয়েছে',
                'breakdown' => [
                    'trip_income' => $trip_income,
                    'fuel_cost' => $fuel_cost,
                    'helper_cost' => $helper_cost,
                    'driver_cost' => $driver_cost,
                    'toll_fee' => $toll_fee,
                    'total_expense' => $total_expense,
                    'revenue' => $revenue,
                ]
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => $conn->error]);
        }
    }

    // ── Update Finance (standalone, for editing) ──────────────────────────
    elseif ($action === 'update_finance') {
        if ($user_role === 'driver') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'শুধুমাত্র মালিক']);
            exit();
        }

        $journey_id = (int)$input['journey_id'];
        $trip_income = (float)($input['trip_income'] ?? $input['rent_amount'] ?? 0);
        $fuel_cost = (float)($input['fuel_cost'] ?? 0);
        $driver_cost = (float)($input['driver_cost'] ?? $input['driver_bill'] ?? 0);
        $helper_cost = (float)($input['helper_cost'] ?? $input['helper_bill'] ?? 0);
        $toll_fee = (float)($input['toll_fee'] ?? 0);

        $total_expense = $fuel_cost + $driver_cost + $helper_cost + $toll_fee;
        $revenue = $trip_income - $total_expense;

        $sql = "UPDATE journeys SET 
                trip_income = $trip_income,
                rent_amount = $trip_income,
                fuel_cost = $fuel_cost, 
                driver_bill = $driver_cost, 
                helper_bill = $helper_cost, 
                toll_fee = $toll_fee,
                total_expense = $total_expense,
                revenue = $revenue,
                net_revenue = $revenue
                WHERE id = $journey_id AND user_id = $user_id";

        if ($conn->query($sql)) {
            echo json_encode(['success' => true, 'message' => 'আয়-ব্যয় আপডেট হয়েছে']);
        } else {
            echo json_encode(['success' => false, 'message' => $conn->error]);
        }
    }

    // ── Update Location ───────────────────────────────────────────────────
    elseif ($action === 'update_location') {
        $journey_id = (int)$input['journey_id'];
        $truck_id = (int)$input['truck_id'];
        $lat = (float)$input['lat'];
        $lng = (float)$input['lng'];
        $speed = (int)($input['speed'] ?? 0);
        $loc_name = $conn->real_escape_string($input['location_name'] ?? '');

        $sql = "INSERT INTO location_history (journey_id, truck_id, lat, lng, location_name, speed, status) 
                VALUES ($journey_id, $truck_id, $lat, $lng, '$loc_name', $speed, 'running')";

        $conn->query("UPDATE trucks SET lat = $lat, lng = $lng, speed = $speed, location = '$loc_name' WHERE id = $truck_id AND user_id = $user_id");

        if ($conn->query($sql)) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => $conn->error]);
        }
    }

    // ── Delete Trip ───────────────────────────────────────────────────────
    elseif ($action === 'delete_trip') {
        $journey_id = (int)$input['journey_id'];

        $conn->begin_transaction();
        try {
            $conn->query("DELETE FROM location_history WHERE journey_id = $journey_id");
            $conn->query("DELETE FROM journeys WHERE id = $journey_id AND user_id = $user_id");
            $conn->commit();
            echo json_encode(['success' => true, 'message' => 'ট্রিপটি মুছে ফেলা হয়েছে']);
        } catch (Exception $e) {
            $conn->rollback();
            echo json_encode(['success' => false, 'message' => 'মুছে ফেলা সম্ভব হয়নি']);
        }
    }

    exit();
}
?>

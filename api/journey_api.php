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

    // ── Finance Summary (Owner only) — supports ?month=YYYY-MM or last 30 days ─
    elseif ($action === 'get_finance_summary') {
        if ($user_role === 'driver') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'শুধুমাত্র মালিক']);
            exit();
        }

        // Build date condition
        $month_param = $_GET['month'] ?? '';
        if (!empty($month_param) && preg_match('/^\d{4}-\d{2}$/', $month_param)) {
            $month_safe = $conn->real_escape_string($month_param);
            $date_cond = "DATE_FORMAT(COALESCE(j.completed_at, j.start_time), '%Y-%m') = '$month_safe'";
        } else {
            // Default: last 30 days
            $date_cond = "COALESCE(j.completed_at, j.start_time) >= DATE_SUB(NOW(), INTERVAL 30 DAY)";
        }

        $sql_period = "SELECT 
                COUNT(*) as total_trips,
                SUM(COALESCE(j.trip_income, j.rent_amount, 0)) as total_income,
                SUM(COALESCE(j.total_expense, 0)) as total_expense,
                SUM(COALESCE(j.revenue, j.net_revenue, 0)) as total_revenue
            FROM journeys j
            WHERE j.user_id = $user_id 
              AND j.status = 'completed' 
              AND $date_cond";

        $sql_today = "SELECT 
                SUM(COALESCE(revenue, net_revenue, 0)) as today_profit
            FROM journeys 
            WHERE user_id = $user_id 
              AND status = 'completed' 
              AND DATE(COALESCE(completed_at, start_time)) = CURDATE()";

        $m = $conn->query($sql_period)->fetch_assoc();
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
            'month_profit' => $total_revenue,
            'month_expense' => $total_expense,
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
        // Optional month filter (YYYY-MM)
        if (!empty($_GET['month']) && preg_match('/^\d{4}-\d{2}$/', $_GET['month'])) {
            $m_safe = $conn->real_escape_string($_GET['month']);
            $where .= " AND DATE_FORMAT(COALESCE(j.completed_at, j.start_time), '%Y-%m') = '$m_safe'";
        } else {
            // Optional date range
            if (!empty($_GET['date_from'])) {
                $df = $conn->real_escape_string($_GET['date_from']);
                $where .= " AND DATE(COALESCE(j.completed_at, j.start_time)) >= '$df'";
            }
            if (!empty($_GET['date_to'])) {
                $dt = $conn->real_escape_string($_GET['date_to']);
                $where .= " AND DATE(COALESCE(j.completed_at, j.start_time)) <= '$dt'";
            }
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

    // ── Create Standalone Trip (manual entry, immediately 'completed') ──────
    elseif ($action === 'create_standalone_trip') {
        if ($user_role === 'driver') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'শুধুমাত্র মালিক']);
            exit();
        }

        $truck_id    = (int)($input['truck_id'] ?? 0);
        $start_loc   = $conn->real_escape_string($input['start_location'] ?? '');
        $end_loc     = $conn->real_escape_string($input['end_location'] ?? '');
        $trip_date   = $conn->real_escape_string($input['trip_date'] ?? date('Y-m-d'));
        $trip_income = (float)($input['trip_income'] ?? 0);
        $fuel_cost   = (float)($input['fuel_cost'] ?? 0);
        $driver_bill = (float)($input['driver_bill'] ?? 0);
        $helper_bill = (float)($input['helper_bill'] ?? 0);
        $toll_fee    = (float)($input['toll_fee'] ?? 0);
        $notes       = $conn->real_escape_string($input['notes'] ?? '');

        if (!$truck_id) {
            echo json_encode(['success' => false, 'message' => 'গাড়ি নির্বাচন করুন']);
            exit();
        }
        if (empty($start_loc) || empty($end_loc)) {
            echo json_encode(['success' => false, 'message' => 'যাত্রা স্থান ও গন্তব্য প্রয়োজন']);
            exit();
        }

        $total_expense = $fuel_cost + $driver_bill + $helper_bill + $toll_fee;
        $revenue       = $trip_income - $total_expense;
        $trip_datetime = $trip_date . ' 08:00:00';

        // Verify truck belongs to this user
        $truck_check = $conn->query("SELECT id FROM trucks WHERE id = $truck_id AND user_id = $user_id");
        if (!$truck_check || $truck_check->num_rows === 0) {
            echo json_encode(['success' => false, 'message' => 'গাড়িটি পাওয়া যায়নি']);
            exit();
        }

        $sql = "INSERT INTO journeys 
            (truck_id, user_id, status, start_location, end_location,
             start_time, end_time, completed_at,
             trip_income, rent_amount, fuel_cost, driver_bill, helper_bill,
             toll_fee, total_expense, revenue, net_revenue)
            VALUES 
            ($truck_id, $user_id, 'completed', '$start_loc', '$end_loc',
             '$trip_datetime', '$trip_datetime', '$trip_datetime',
             $trip_income, $trip_income, $fuel_cost, $driver_bill, $helper_bill,
             $toll_fee, $total_expense, $revenue, $revenue)";

        if ($conn->query($sql)) {
            $new_id = $conn->insert_id;
            echo json_encode([
                'success'   => true,
                'message'   => 'ট্রিপ সফলভাবে যোগ হয়েছে',
                'journey_id' => $new_id,
                'revenue'   => $revenue,
                'total_expense' => $total_expense,
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'ট্রিপ যোগ করতে সমস্যা: ' . $conn->error]);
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

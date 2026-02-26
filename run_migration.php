<?php
require_once 'init.php';

$sql = file_get_contents('migration_v2.sql');

if ($conn->multi_query($sql)) {
    do {
        if ($res = $conn->store_result()) {
            $res->free();
        }
    } while ($conn->more_results() && $conn->next_result());
    echo "✅ Migration successful!";
} else {
    echo "❌ Migration failed: " . $conn->error;
}
?>

<?php
require_once 'db.php';

$database = new Database();
$db = $database->getConnection();

function runQuery($db, $sql)
{
    try {
        $db->exec($sql);
        echo "Success: $sql\n";
    } catch (PDOException $e) {
        echo "Error: $sql - " . $e->getMessage() . "\n";
    }
}

// 1. Add 'team' to problems
runQuery($db, "ALTER TABLE problems ADD COLUMN team VARCHAR(255)");

// 2. Rename 'description' to 'reason' in root_causes
// Check if 'reason' already exists to avoid error, or just try rename
runQuery($db, "ALTER TABLE root_causes CHANGE description reason VARCHAR(255) NOT NULL");

// 3. Rename 'action_plan' to 'action' in root_causes
runQuery($db, "ALTER TABLE root_causes CHANGE action_plan action TEXT DEFAULT NULL");

echo "Migration attempt completed.\n";
?>
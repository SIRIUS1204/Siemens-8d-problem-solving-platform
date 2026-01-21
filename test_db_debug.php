<?php
require_once 'api/db.php';

$database = new Database();
$db = $database->getConnection();

echo "Type of db: " . gettype($db) . "\n";
if ($db === null) {
    echo "db is NULL\n";
} else {
    echo "db is NOT NULL\n";
}
?>
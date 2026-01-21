<?php
require_once 'db.php';

$database = new Database();
$db = $database->getConnection();

function getColumns($db, $table)
{
    echo "Columns for table '$table':\n";
    $query = "SHOW COLUMNS FROM $table";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($columns as $col) {
        echo "- " . $col['Field'] . " (" . $col['Type'] . ")\n";
    }
    echo "\n";
}

getColumns($db, 'problems');
getColumns($db, 'root_causes');
?>
<?php
require_once 'api/db.php';
$db = (new Database())->getConnection();
if ($db) {
    $stmt = $db->query("SELECT * FROM root_causes ORDER BY id DESC LIMIT 5");
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $json = json_encode($rows, JSON_PRETTY_PRINT);
    file_put_contents('db_dump.json', $json);
    echo "Dumped to db_dump.json\n";
} else {
    echo "Connection failed.\n";
}
?>
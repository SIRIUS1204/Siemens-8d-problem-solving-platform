<?php
require_once 'api/db.php';
$db = (new Database())->getConnection();
$stmt = $db->query("DESCRIBE root_causes");
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
echo json_encode($rows, JSON_PRETTY_PRINT);
?>
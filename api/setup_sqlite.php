<?php
require_once 'db.php';

$database = new Database();
$db = $database->getConnection();

if ($db) {
    try {
        // Create 'problems' table
        $sqlProblems = "CREATE TABLE IF NOT EXISTS problems (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            team TEXT,
            status TEXT DEFAULT 'Open',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )";
        $db->exec($sqlProblems);
        echo "Table 'problems' created/checked.\n";

        // Create 'root_causes' table
        $sqlRootCauses = "CREATE TABLE IF NOT EXISTS root_causes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            problem_id INTEGER NOT NULL,
            parent_id INTEGER DEFAULT NULL,
            reason TEXT NOT NULL,
            action TEXT DEFAULT NULL,
            is_root_cause INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE,
            FOREIGN KEY (parent_id) REFERENCES root_causes(id) ON DELETE CASCADE
        )";
        $db->exec($sqlRootCauses);
        echo "Table 'root_causes' created/checked.\n";

        echo "Database setup completed successfully using SQLite.\n";
    } catch (PDOException $e) {
        echo "Error in setup: " . $e->getMessage() . "\n";
    }
} else {
    echo "Could not connect to database.\n";
}
?>
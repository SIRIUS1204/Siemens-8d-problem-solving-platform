<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PATCH");

class Database
{
    private $host = "localhost";
    private $db_name = "siemens_8d";
    private $username = "root";
    private $password = ""; // Default XAMPP/WAMP password is empty
    public $conn;

    /**
     * Get the database connection
     * 
     * @return PDO|null
     */
    public function getConnection(): ?PDO
    {
        $this->conn = null;
        try {
            // Use SQLite file database in the project root
            $dbPath = __DIR__ . '/../database.sqlite';
            $this->conn = new PDO("sqlite:" . $dbPath);
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            // Enable foreign keys
            $this->conn->exec("PRAGMA foreign_keys = ON;");
        } catch (PDOException $exception) {
            error_log("Connection error: " . $exception->getMessage());
            // Create the file if it doesn't exist (PDO usually does, but just in case)
        }
        return $this->conn;
    }
}
?>
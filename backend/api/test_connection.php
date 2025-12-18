<?php
/**
 * Database Connection Test
 * Tests remote MySQL connection and returns JSON result
 */

// Include global bootstrap for error handling
require_once __DIR__ . '/bootstrap.php';

// Database configuration - Local MySQL on Hostinger
$host = 'localhost';
$dbname = 'u897936987_magical';
$username = 'u897936987_magical';
$password = 'SalonMagical2025';

ob_clean();

try {
    // Create PDO connection
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    
    // Test query
    $stmt = $pdo->query("SELECT 1 as test");
    $result = $stmt->fetch();
    
    // Get database info
    $stmt = $pdo->query("SELECT DATABASE() as db_name, VERSION() as db_version");
    $dbInfo = $stmt->fetch();
    
    http_response_code(200);
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode([
        'success' => true,
        'message' => 'Database connection successful',
        'data' => [
            'host' => $host,
            'database' => $dbInfo['db_name'],
            'version' => $dbInfo['db_version'],
            'test_query' => $result['test']
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed',
        'error' => $e->getMessage(),
        'code' => $e->getCode(),
        'errorInfo' => $e->errorInfo ?? null,
        'connection_details' => [
            'host' => $host,
            'dbname' => $dbname,
            'username' => $username,
            'password_length' => strlen($password)
        ]
    ]);
} catch (Exception $e) {
    http_response_code(500);
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode([
        'success' => false,
        'message' => 'Connection test failed',
        'error' => $e->getMessage()
    ]);
}
?>

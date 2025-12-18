<?php
/**
 * Debug: Read Data from Database
 * Shows detailed information about data reading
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
    
    $result = [
        'success' => true,
        'message' => 'Database read successful',
        'connection' => 'OK',
        'tables' => []
    ];
    
    // Test reading from each table
    $tables = ['customers', 'staff', 'services', 'appointments', 'expenses', 'transactions'];
    
    foreach ($tables as $table) {
        try {
            // Get count
            $stmt = $pdo->query("SELECT COUNT(*) as count FROM $table");
            $count = $stmt->fetch();
            
            // Get sample data
            $stmt = $pdo->query("SELECT * FROM `$table` ORDER BY id DESC LIMIT 3");
            $sample = $stmt->fetchAll();
            
            $result['tables'][$table] = [
                'count' => (int)$count['count'],
                'sample_data' => $sample,
                'read_status' => 'OK'
            ];
        } catch (Exception $e) {
            $result['tables'][$table] = [
                'count' => 0,
                'sample_data' => [],
                'read_status' => 'ERROR',
                'error' => $e->getMessage()
            ];
        }
    }
    
    http_response_code(200);
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode($result, JSON_PRETTY_PRINT);
    
} catch (PDOException $e) {
    http_response_code(500);
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed',
        'error' => $e->getMessage(),
        'code' => $e->getCode()
    ], JSON_PRETTY_PRINT);
} catch (Exception $e) {
    http_response_code(500);
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode([
        'success' => false,
        'message' => 'Error',
        'error' => $e->getMessage()
    ], JSON_PRETTY_PRINT);
}
?>

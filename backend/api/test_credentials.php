<?php
/**
 * Test Multiple Credential Combinations
 * Helps identify the correct username/password
 */

// Start output buffering
if (!ob_get_level()) {
    ob_start();
}

// Suppress error display
ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
error_reporting(E_ALL);
ini_set('log_errors', 1);

// Set headers
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: https://magical.logozodev.com');
header('Access-Control-Allow-Credentials: true');

$host = 'localhost';
$dbname = 'u897936987_magical';

// Test different credential combinations
$testCredentials = [
    [
        'username' => 'u897936987_magical',
        'password' => 'SalonMagical2025',
        'description' => 'Current credentials'
    ],
    [
        'username' => 'u897936987_salonmagic',
        'password' => 'Salon-magical@#!132',
        'description' => 'Alternative credentials from config.php'
    ],
    [
        'username' => 'u897936987_magical',
        'password' => 'Salon-magical@#!132',
        'description' => 'Username from panel, password from config'
    ],
    [
        'username' => 'u897936987_salonmagic',
        'password' => 'SalonMagical2025',
        'description' => 'Username from config, password from panel'
    ]
];

$results = [];

foreach ($testCredentials as $cred) {
    $result = [
        'username' => $cred['username'],
        'password_length' => strlen($cred['password']),
        'description' => $cred['description'],
        'success' => false,
        'error' => null
    ];
    
    try {
        $dsn = "mysql:host=$host;dbname=$dbname;charset=utf8mb4";
        $pdo = new PDO($dsn, $cred['username'], $cred['password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_TIMEOUT => 5
        ]);
        
        // Test query
        $stmt = $pdo->query("SELECT 1 as test, DATABASE() as db_name");
        $testResult = $stmt->fetch();
        
        $result['success'] = true;
        $result['message'] = 'Connection successful!';
        $result['database'] = $testResult['db_name'];
        
    } catch (PDOException $e) {
        $result['error'] = $e->getMessage();
        $result['error_code'] = $e->getCode();
    } catch (Exception $e) {
        $result['error'] = $e->getMessage();
    }
    
    $results[] = $result;
}

ob_clean();
echo json_encode([
    'success' => true,
    'message' => 'Credential test completed',
    'tests' => $results,
    'note' => 'Check which combination shows success: true'
], JSON_PRETTY_PRINT);
?>

<?php
/**
 * Test Reading Data from Database
 * Verifies all tables can be read correctly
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
        'message' => 'Database read test successful',
        'data' => []
    ];
    
    // Test 1: Read customers
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM customers");
    $customersCount = $stmt->fetch();
    $result['data']['customers_count'] = (int)$customersCount['count'];
    
    // Read actual customers (first 5)
    $stmt = $pdo->query("SELECT id, name, phone, email FROM customers ORDER BY id DESC LIMIT 5");
    $result['data']['customers'] = $stmt->fetchAll();
    
    // Test 2: Read staff
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM staff");
    $staffCount = $stmt->fetch();
    $result['data']['staff_count'] = (int)$staffCount['count'];
    
    // Read actual staff (first 5)
    $stmt = $pdo->query("SELECT id, name, phone, email FROM staff ORDER BY id DESC LIMIT 5");
    $result['data']['staff'] = $stmt->fetchAll();
    
    // Test 3: Read services
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM services");
    $servicesCount = $stmt->fetch();
    $result['data']['services_count'] = (int)$servicesCount['count'];
    
    // Read actual services (first 5)
    $stmt = $pdo->query("SELECT id, name, price, category FROM services ORDER BY id DESC LIMIT 5");
    $result['data']['services'] = $stmt->fetchAll();
    
    // Test 4: Read appointments
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM appointments");
    $appointmentsCount = $stmt->fetch();
    $result['data']['appointments_count'] = (int)$appointmentsCount['count'];
    
    // Read actual appointments (first 5)
    $stmt = $pdo->query("SELECT id, customer_name, phone, date, time, status FROM appointments ORDER BY id DESC LIMIT 5");
    $result['data']['appointments'] = $stmt->fetchAll();
    
    // Test 5: Read expenses
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM expenses");
    $expensesCount = $stmt->fetch();
    $result['data']['expenses_count'] = (int)$expensesCount['count'];
    
    // Read actual expenses (first 5)
    $stmt = $pdo->query("SELECT id, date, description, category, amount FROM expenses ORDER BY id DESC LIMIT 5");
    $result['data']['expenses'] = $stmt->fetchAll();
    
    // Test 6: Read transactions
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM transactions");
    $transactionsCount = $stmt->fetch();
    $result['data']['transactions_count'] = (int)$transactionsCount['count'];
    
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
        'message' => 'Database read error',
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
        'message' => 'Error reading data',
        'error' => $e->getMessage()
    ], JSON_PRETTY_PRINT);
}
?>

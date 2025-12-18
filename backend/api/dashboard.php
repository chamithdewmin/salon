<?php
// Include global bootstrap for error handling
require_once __DIR__ . '/bootstrap.php';

// Database configuration - Local MySQL on Hostinger
$host = 'localhost';
$dbname = 'u897936987_magical';
$username = 'u897936987_magical';
$password = 'SalonMagical2025';

try {
    // Create PDO connection
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    if ($method === 'GET') {
        handleGetDashboard($pdo);
    } else {
        ob_clean();
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        exit();
    }
    
} catch (PDOException $e) {
    ob_clean();
    error_log("Dashboard API Database Error: " . $e->getMessage());
    http_response_code(500);
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode([
        'success' => false, 
        'message' => 'Database connection error'
    ]);
    exit();
} catch (Exception $e) {
    ob_clean();
    error_log("Dashboard API Error: " . $e->getMessage());
    http_response_code(500);
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode([
        'success' => false, 
        'message' => 'An error occurred'
    ]);
    exit();
} catch (Error $e) {
    ob_clean();
    error_log("Dashboard API Fatal Error: " . $e->getMessage());
    http_response_code(500);
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode([
        'success' => false, 
        'message' => 'Server error'
    ]);
    exit();
}

function handleGetDashboard($pdo) {
    ob_clean();
    
    try {
        // Get today's date
        $today = date('Y-m-d');
        $thisMonth = date('Y-m');
        
        // Total Revenue (This Month)
        $stmt = $pdo->prepare("SELECT COALESCE(SUM(amount), 0) as total 
            FROM transactions 
            WHERE type = 'income' AND DATE_FORMAT(created_at, '%Y-%m') = ?");
        $stmt->execute([$thisMonth]);
        $monthlyRevenue = $stmt->fetch()['total'];
        
        // Total Expenses (This Month)
        $stmt = $pdo->prepare("SELECT COALESCE(SUM(amount), 0) as total 
            FROM expenses 
            WHERE DATE_FORMAT(date, '%Y-%m') = ?");
        $stmt->execute([$thisMonth]);
        $monthlyExpenses = $stmt->fetch()['total'];
        
        // Net Income
        $netIncome = $monthlyRevenue - $monthlyExpenses;
        
        // Today's Appointments
        $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM appointments WHERE date = ?");
        $stmt->execute([$today]);
        $todayAppointments = $stmt->fetch()['count'];
        
        // Total Customers
        $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM customers");
        $stmt->execute();
        $totalCustomers = $stmt->fetch()['count'];
        
        // Total Staff
        $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM staff WHERE is_active = 1");
        $stmt->execute();
        $totalStaff = $stmt->fetch()['count'];
        
        // Weekly Revenue (Last 7 days)
        $stmt = $pdo->prepare("SELECT DATE(created_at) as date, COALESCE(SUM(amount), 0) as revenue
            FROM transactions 
            WHERE type = 'income' AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
            GROUP BY DATE(created_at)
            ORDER BY date ASC");
        $stmt->execute();
        $weeklyRevenue = $stmt->fetchAll();
        
        // Service Distribution
        $stmt = $pdo->prepare("SELECT s.name, COUNT(a.id) as count
            FROM services s
            LEFT JOIN appointments a ON s.id = a.service_id
            WHERE a.date >= DATE_SUB(NOW(), INTERVAL 30 DAY)
            GROUP BY s.id, s.name
            ORDER BY count DESC
            LIMIT 5");
        $stmt->execute();
        $serviceDistribution = $stmt->fetchAll();
        
        http_response_code(200);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode([
            'success' => true,
            'data' => [
                'monthlyRevenue' => (float)$monthlyRevenue,
                'monthlyExpenses' => (float)$monthlyExpenses,
                'netIncome' => (float)$netIncome,
                'todayAppointments' => (int)$todayAppointments,
                'totalCustomers' => (int)$totalCustomers,
                'totalStaff' => (int)$totalStaff,
                'weeklyRevenue' => $weeklyRevenue,
                'serviceDistribution' => $serviceDistribution
            ]
        ]);
    } catch (Exception $e) {
        ob_clean();
        error_log("Get Dashboard Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to retrieve dashboard data']);
    }
}
?>

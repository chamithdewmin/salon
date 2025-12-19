<?php
/**
 * Dashboard Endpoint - Standalone PHP
 * No framework dependencies, direct SQL queries
 */

header('Content-Type: application/json; charset=utf-8');

$host = 'localhost';
$dbname = 'u897936987_magical';
$username = 'u897936987_magical';
$password = 'SalonMagical2025';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

    $method = $_SERVER['REQUEST_METHOD'];

    if ($method === 'GET') {
        try {
            $today = date('Y-m-d');
            $thisMonth = date('Y-m');

            // Monthly Revenue
            $stmt = $pdo->prepare("SELECT COALESCE(SUM(amount), 0) as total FROM transactions 
                                   WHERE type = 'income' AND DATE_FORMAT(created_at, '%Y-%m') = ?");
            $stmt->execute([$thisMonth]);
            $monthlyRevenue = (float)$stmt->fetch()['total'];

            // Monthly Expenses
            $stmt = $pdo->prepare("SELECT COALESCE(SUM(amount), 0) as total FROM expenses 
                                   WHERE DATE_FORMAT(date, '%Y-%m') = ?");
            $stmt->execute([$thisMonth]);
            $monthlyExpenses = (float)$stmt->fetch()['total'];

            $netIncome = $monthlyRevenue - $monthlyExpenses;

            // Today's Appointments
            $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM appointments WHERE date = ?");
            $stmt->execute([$today]);
            $todayAppointments = (int)$stmt->fetch()['count'];

            // Total Customers
            $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM customers");
            $stmt->execute();
            $totalCustomers = (int)$stmt->fetch()['count'];

            // Total Staff
            $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM staff WHERE is_active = 1");
            $stmt->execute();
            $totalStaff = (int)$stmt->fetch()['count'];

            // Weekly Revenue
            $stmt = $pdo->prepare("SELECT DATE(created_at) as date, COALESCE(SUM(amount), 0) as revenue
                                   FROM transactions WHERE type = 'income' AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
                                   GROUP BY DATE(created_at) ORDER BY date ASC");
            $stmt->execute();
            $weeklyRevenue = $stmt->fetchAll();

            // Service Distribution
            $stmt = $pdo->prepare("SELECT s.name, COUNT(a.id) as count FROM services s
                                   LEFT JOIN appointments a ON s.id = a.service_id
                                   WHERE a.date >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                                   GROUP BY s.id, s.name ORDER BY count DESC LIMIT 5");
            $stmt->execute();
            $serviceDistribution = $stmt->fetchAll();

            http_response_code(200);
            echo json_encode([
                'success' => true,
                'data' => [
                    'monthlyRevenue' => $monthlyRevenue,
                    'monthlyExpenses' => $monthlyExpenses,
                    'netIncome' => $netIncome,
                    'todayAppointments' => $todayAppointments,
                    'totalCustomers' => $totalCustomers,
                    'totalStaff' => $totalStaff,
                    'weeklyRevenue' => $weeklyRevenue,
                    'serviceDistribution' => $serviceDistribution
                ]
            ]);
        } catch (Exception $e) {
            error_log("Dashboard Error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to retrieve dashboard data']);
        }
    } else {
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }

} catch (PDOException $e) {
    error_log("Dashboard Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error']);
} catch (Exception $e) {
    error_log("Dashboard Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error']);
}
?>

<?php
/**
 * API Test Script - Use this to test if your API endpoints are returning valid JSON
 * 
 * Usage: Visit https://magical.logozodev.com/backend/test_api.php
 */

// Start output buffering
ob_start();

header('Content-Type: application/json; charset=utf-8');

$results = [
    'timestamp' => date('Y-m-d H:i:s'),
    'tests' => []
];

// Test 1: Check if config.php loads without errors
ob_start();
try {
    require_once 'config.php';
    $output = ob_get_clean();
    if (empty($output)) {
        $results['tests']['config'] = ['status' => 'PASS', 'message' => 'config.php loads correctly'];
    } else {
        $results['tests']['config'] = ['status' => 'FAIL', 'message' => 'config.php outputs: ' . substr($output, 0, 200)];
    }
} catch (Exception $e) {
    ob_end_clean();
    $results['tests']['config'] = ['status' => 'FAIL', 'message' => 'Error: ' . $e->getMessage()];
}

// Test 2: Check database connection
ob_start();
try {
    require_once 'database.php';
    $db = getDB();
    $stmt = $db->query("SELECT 1");
    $output = ob_get_clean();
    if (empty($output)) {
        $results['tests']['database'] = ['status' => 'PASS', 'message' => 'Database connection successful'];
    } else {
        $results['tests']['database'] = ['status' => 'FAIL', 'message' => 'Database outputs: ' . substr($output, 0, 200)];
    }
} catch (Exception $e) {
    ob_end_clean();
    $results['tests']['database'] = ['status' => 'FAIL', 'message' => 'Error: ' . $e->getMessage()];
}

// Test 3: Check if API files exist and are readable
$apiFiles = [
    'api/auth.php',
    'api/customers.php',
    'api/services.php',
    'api/staff.php',
    'api/appointments.php',
    'api/expenses.php',
    'api/transactions.php',
    'api/dashboard.php'
];

foreach ($apiFiles as $file) {
    if (file_exists($file)) {
        // Check for BOM or whitespace at start
        $content = file_get_contents($file);
        if (substr($content, 0, 3) === "\xEF\xBB\xBF") {
            $results['tests'][$file] = ['status' => 'WARNING', 'message' => 'File has BOM (Byte Order Mark)'];
        } elseif (substr(trim($content), 0, 5) !== '<?php') {
            $results['tests'][$file] = ['status' => 'WARNING', 'message' => 'File may have whitespace before <?php'];
        } else {
            $results['tests'][$file] = ['status' => 'PASS', 'message' => 'File exists and looks good'];
        }
    } else {
        $results['tests'][$file] = ['status' => 'FAIL', 'message' => 'File does not exist'];
    }
}

// Test 4: Check if tables exist
try {
    $db = getDB();
    $tables = ['users', 'customers', 'services', 'staff', 'appointments', 'transactions', 'expenses'];
    foreach ($tables as $table) {
        $stmt = $db->query("SHOW TABLES LIKE '$table'");
        if ($stmt->rowCount() > 0) {
            $results['tests']["table_$table"] = ['status' => 'PASS', 'message' => "Table '$table' exists"];
        } else {
            $results['tests']["table_$table"] = ['status' => 'FAIL', 'message' => "Table '$table' does not exist"];
        }
    }
} catch (Exception $e) {
    $results['tests']['tables'] = ['status' => 'FAIL', 'message' => 'Error checking tables: ' . $e->getMessage()];
}

// Clear any output and return JSON
ob_clean();
echo json_encode($results, JSON_PRETTY_PRINT);


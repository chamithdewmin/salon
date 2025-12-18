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
    
    switch ($method) {
        case 'GET':
            handleGetTransactions($pdo);
            break;
            
        case 'POST':
            handleCreateTransaction($pdo);
            break;
            
        case 'PUT':
            handleUpdateTransaction($pdo);
            break;
            
        case 'DELETE':
            handleDeleteTransaction($pdo);
            break;
            
        default:
            ob_clean();
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
            exit();
    }
    
} catch (PDOException $e) {
    ob_clean();
    error_log("Transactions API Database Error: " . $e->getMessage());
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
    error_log("Transactions API Error: " . $e->getMessage());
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
    error_log("Transactions API Fatal Error: " . $e->getMessage());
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

function handleGetTransactions($pdo) {
    ob_clean();
    
    $type = $_GET['type'] ?? '';
    $startDate = $_GET['start_date'] ?? null;
    $endDate = $_GET['end_date'] ?? null;
    $search = $_GET['search'] ?? '';
    
    try {
        $sql = "SELECT t.*, 
                c.name as customer_name, c.phone as customer_phone,
                s.name as service_name,
                st.name as staff_name
                FROM transactions t
                LEFT JOIN customers c ON t.customer_id = c.id
                LEFT JOIN services s ON t.service_id = s.id
                LEFT JOIN staff st ON t.staff_id = st.id
                WHERE 1=1";
        
        $params = [];
        
        if ($type && $type !== 'all') {
            $sql .= " AND t.type = ?";
            $params[] = $type;
        }
        
        if ($startDate) {
            $sql .= " AND DATE(t.created_at) >= ?";
            $params[] = $startDate;
        }
        
        if ($endDate) {
            $sql .= " AND DATE(t.created_at) <= ?";
            $params[] = $endDate;
        }
        
        if ($search) {
            $sql .= " AND (t.transaction_id LIKE ? OR t.description LIKE ? OR t.customer_name LIKE ?)";
            $searchTerm = "%$search%";
            $params = array_merge($params, [$searchTerm, $searchTerm, $searchTerm]);
        }
        
        $sql .= " ORDER BY t.created_at DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $transactions = $stmt->fetchAll();
        
        http_response_code(200);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => true, 'data' => $transactions]);
        exit();
    } catch (Exception $e) {
        ob_clean();
        error_log("Get Transactions Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to retrieve transactions', 'error' => $e->getMessage()]);
        exit();
    }
}

function handleCreateTransaction($pdo) {
    ob_clean();
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    // Validate required fields
    if (empty($data['type']) || !isset($data['amount'])) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Type and amount are required']);
        exit();
    }
    
    try {
        // Generate transaction ID
        $transactionId = 'TXN' . date('Ymd') . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
        
        // Sanitize input
        $type = htmlspecialchars(trim($data['type']));
        $customer_id = isset($data['customer_id']) ? (int)$data['customer_id'] : null;
        $customer_name = !empty($data['customer_name']) ? htmlspecialchars(trim($data['customer_name'])) : null;
        $customer_phone = !empty($data['customer_phone']) ? htmlspecialchars(trim($data['customer_phone'])) : null;
        $staff_id = isset($data['staff_id']) ? (int)$data['staff_id'] : null;
        $staff_name = !empty($data['staff_name']) ? htmlspecialchars(trim($data['staff_name'])) : null;
        $service_id = isset($data['service_id']) ? (int)$data['service_id'] : null;
        $service_name = !empty($data['service_name']) ? htmlspecialchars(trim($data['service_name'])) : null;
        $description = !empty($data['description']) ? htmlspecialchars(trim($data['description'])) : null;
        $amount = (float)$data['amount'];
        $payment_method = !empty($data['payment_method']) ? htmlspecialchars(trim($data['payment_method'])) : 'cash';
        $appointment_id = isset($data['appointment_id']) ? (int)$data['appointment_id'] : null;
        
        // Validate type
        $validTypes = ['income', 'expense'];
        if (!in_array($type, $validTypes)) {
            http_response_code(400);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Invalid transaction type']);
            exit();
        }
        
        // Validate payment method
        $validPaymentMethods = ['cash', 'card', 'online'];
        if (!in_array($payment_method, $validPaymentMethods)) {
            $payment_method = 'cash';
        }
        
        // Prepare SQL statement
        $sql = "INSERT INTO transactions 
                (transaction_id, type, customer_id, customer_name, customer_phone, staff_id, staff_name, 
                 service_id, service_name, description, amount, payment_method, appointment_id)
                VALUES (:transaction_id, :type, :customer_id, :customer_name, :customer_phone, :staff_id, :staff_name, 
                        :service_id, :service_name, :description, :amount, :payment_method, :appointment_id)";
        
        $stmt = $pdo->prepare($sql);
        
        // Bind parameters
        $stmt->bindParam(':transaction_id', $transactionId);
        $stmt->bindParam(':type', $type);
        $stmt->bindParam(':customer_id', $customer_id);
        $stmt->bindParam(':customer_name', $customer_name);
        $stmt->bindParam(':customer_phone', $customer_phone);
        $stmt->bindParam(':staff_id', $staff_id);
        $stmt->bindParam(':staff_name', $staff_name);
        $stmt->bindParam(':service_id', $service_id);
        $stmt->bindParam(':service_name', $service_name);
        $stmt->bindParam(':description', $description);
        $stmt->bindParam(':amount', $amount);
        $stmt->bindParam(':payment_method', $payment_method);
        $stmt->bindParam(':appointment_id', $appointment_id);
        
        // Execute query
        if ($stmt->execute()) {
            $transactionDbId = $pdo->lastInsertId();
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode([
                'success' => true,
                'message' => 'Transaction created successfully',
                'id' => $transactionDbId
            ]);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to create transaction']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Create Transaction Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to create transaction']);
        exit();
    }
}

function handleUpdateTransaction($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Transaction ID required']);
        exit();
    }
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    try {
        $updates = [];
        $params = [];
        
        $allowedFields = ['description', 'amount', 'payment_method'];
        foreach ($allowedFields as $field) {
            if (isset($data[$field])) {
                $updates[] = "$field = :$field";
                $params[$field] = $data[$field];
            }
        }
        
        if (empty($updates)) {
            http_response_code(400);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'No fields to update']);
            exit();
        }
        
        $params['id'] = $id;
        $sql = "UPDATE transactions SET " . implode(', ', $updates) . " WHERE id = :id";
        $stmt = $pdo->prepare($sql);
        
        foreach ($params as $key => $value) {
            $stmt->bindValue(":$key", $value);
        }
        
        if ($stmt->execute()) {
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Transaction updated successfully']);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to update transaction']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Update Transaction Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to update transaction']);
        exit();
    }
}

function handleDeleteTransaction($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Transaction ID required']);
        exit();
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM transactions WHERE id = ?");
        
        if ($stmt->execute([$id])) {
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Transaction deleted successfully']);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to delete transaction']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Delete Transaction Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to delete transaction']);
        exit();
    }
}
?>

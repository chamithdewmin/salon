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
            handleGetExpenses($pdo);
            break;
            
        case 'POST':
            handleCreateExpense($pdo);
            break;
            
        case 'PUT':
            handleUpdateExpense($pdo);
            break;
            
        case 'DELETE':
            handleDeleteExpense($pdo);
            break;
            
        default:
            ob_clean();
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
            exit();
    }
    
} catch (PDOException $e) {
    ob_clean();
    error_log("Expenses API Database Error: " . $e->getMessage());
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
    error_log("Expenses API Error: " . $e->getMessage());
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
    error_log("Expenses API Fatal Error: " . $e->getMessage());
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

function handleGetExpenses($pdo) {
    ob_clean();
    
    $startDate = $_GET['start_date'] ?? null;
    $endDate = $_GET['end_date'] ?? null;
    $category = $_GET['category'] ?? '';
    
    try {
        $sql = "SELECT * FROM expenses WHERE 1=1";
        $params = [];
        
        if ($startDate) {
            $sql .= " AND date >= ?";
            $params[] = $startDate;
        }
        
        if ($endDate) {
            $sql .= " AND date <= ?";
            $params[] = $endDate;
        }
        
        if ($category) {
            $sql .= " AND category = ?";
            $params[] = $category;
        }
        
        $sql .= " ORDER BY date DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $expenses = $stmt->fetchAll();
        
        http_response_code(200);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => true, 'data' => $expenses]);
        exit();
    } catch (Exception $e) {
        ob_clean();
        error_log("Get Expenses Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to retrieve expenses', 'error' => $e->getMessage()]);
        exit();
    }
}

function handleCreateExpense($pdo) {
    ob_clean();
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    // Validate required fields
    if (empty($data['date']) || empty($data['description']) || !isset($data['amount'])) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Date, description, and amount are required']);
        exit();
    }
    
    try {
        // Sanitize input
        $date = htmlspecialchars(trim($data['date']));
        $description = htmlspecialchars(trim($data['description']));
        $category = !empty($data['category']) ? htmlspecialchars(trim($data['category'])) : 'Needs';
        $amount = (float)$data['amount'];
        $notes = !empty($data['notes']) ? htmlspecialchars(trim($data['notes'])) : null;
        
        // Validate category
        $validCategories = ['Needs', 'Wants', 'Savings'];
        if (!in_array($category, $validCategories)) {
            $category = 'Needs';
        }
        
        // Prepare SQL statement
        $sql = "INSERT INTO expenses (date, description, category, amount, notes) 
                VALUES (:date, :description, :category, :amount, :notes)";
        
        $stmt = $pdo->prepare($sql);
        
        // Bind parameters
        $stmt->bindParam(':date', $date);
        $stmt->bindParam(':description', $description);
        $stmt->bindParam(':category', $category);
        $stmt->bindParam(':amount', $amount);
        $stmt->bindParam(':notes', $notes);
        
        // Execute query
        if ($stmt->execute()) {
            $expenseId = $pdo->lastInsertId();
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode([
                'success' => true,
                'message' => 'Expense created successfully',
                'id' => $expenseId
            ]);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to create expense']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Create Expense Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to create expense']);
        exit();
    }
}

function handleUpdateExpense($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Expense ID required']);
        exit();
    }
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    try {
        $updates = [];
        $params = [];
        
        $allowedFields = ['date', 'description', 'category', 'amount', 'notes'];
        foreach ($allowedFields as $field) {
            if (isset($data[$field])) {
                if ($field === 'category') {
                    $validCategories = ['Needs', 'Wants', 'Savings'];
                    if (!in_array($data[$field], $validCategories)) {
                        continue;
                    }
                }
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
        $sql = "UPDATE expenses SET " . implode(', ', $updates) . " WHERE id = :id";
        $stmt = $pdo->prepare($sql);
        
        foreach ($params as $key => $value) {
            $stmt->bindValue(":$key", $value);
        }
        
        if ($stmt->execute()) {
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Expense updated successfully']);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to update expense']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Update Expense Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to update expense']);
        exit();
    }
}

function handleDeleteExpense($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Expense ID required']);
        exit();
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM expenses WHERE id = ?");
        
        if ($stmt->execute([$id])) {
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Expense deleted successfully']);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to delete expense']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Delete Expense Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to delete expense']);
        exit();
    }
}
?>

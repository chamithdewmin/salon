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
            handleGetCustomers($pdo);
            break;
            
        case 'POST':
            handleCreateCustomer($pdo);
            break;
            
        case 'PUT':
            handleUpdateCustomer($pdo);
            break;
            
        case 'DELETE':
            handleDeleteCustomer($pdo);
            break;
            
        default:
            ob_clean();
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
            exit();
    }
    
} catch (PDOException $e) {
    ob_clean();
    error_log("Customers API Database Error: " . $e->getMessage());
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
    error_log("Customers API Error: " . $e->getMessage());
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
    error_log("Customers API Fatal Error: " . $e->getMessage());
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

function handleGetCustomers($pdo) {
    ob_clean();
    
    $search = $_GET['search'] ?? '';
    $id = $_GET['id'] ?? null;
    
    try {
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM customers WHERE id = ?");
            $stmt->execute([$id]);
            $customer = $stmt->fetch();
            
            if ($customer) {
                // Get customer history
                $stmt = $pdo->prepare("SELECT * FROM appointments WHERE customer_id = ? ORDER BY date DESC, time DESC LIMIT 10");
                $stmt->execute([$id]);
                $customer['history'] = $stmt->fetchAll();
                
                http_response_code(200);
                if (!headers_sent()) {
                    header('Content-Type: application/json; charset=utf-8');
                }
                echo json_encode(['success' => true, 'data' => $customer]);
                exit();
            } else {
                http_response_code(404);
                if (!headers_sent()) {
                    header('Content-Type: application/json; charset=utf-8');
                }
                echo json_encode(['success' => false, 'message' => 'Customer not found']);
                exit();
            }
        } else {
            $sql = "SELECT id, name, phone, email, address, loyalty_points, total_visits, total_spent, created_at, updated_at 
                    FROM customers WHERE 1=1";
            $params = [];
            
            if ($search) {
                $sql .= " AND (name LIKE ? OR phone LIKE ? OR email LIKE ?)";
                $searchTerm = "%$search%";
                $params = [$searchTerm, $searchTerm, $searchTerm];
            }
            
            $sql .= " ORDER BY name ASC";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $customers = $stmt->fetchAll();
            
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'data' => $customers]);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Get Customers Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to retrieve customers', 'error' => $e->getMessage()]);
        exit();
    }
}

function handleCreateCustomer($pdo) {
    ob_clean();
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    // Validate required fields
    if (empty($data['name']) || empty($data['phone'])) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Name and phone are required']);
        exit();
    }
    
    try {
        // Check if phone already exists
        $stmt = $pdo->prepare("SELECT id FROM customers WHERE phone = ?");
        $stmt->execute([$data['phone']]);
        if ($stmt->fetch()) {
            http_response_code(400);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Customer with this phone number already exists']);
            exit();
        }
        
        // Sanitize input
        $name = htmlspecialchars(trim($data['name']));
        $phone = htmlspecialchars(trim($data['phone']));
        $email = !empty($data['email']) ? filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL) : null;
        $address = !empty($data['address']) ? htmlspecialchars(trim($data['address'])) : null;
        $loyalty_points = isset($data['loyalty_points']) ? (int)$data['loyalty_points'] : 0;
        $total_visits = isset($data['total_visits']) ? (int)$data['total_visits'] : 0;
        $total_spent = isset($data['total_spent']) ? (float)$data['total_spent'] : 0.00;
        
        // Validate email if provided
        if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Invalid email address']);
            exit();
        }
        
        // Prepare SQL statement
        $sql = "INSERT INTO customers (name, phone, email, address, loyalty_points, total_visits, total_spent) 
                VALUES (:name, :phone, :email, :address, :loyalty_points, :total_visits, :total_spent)";
        
        $stmt = $pdo->prepare($sql);
        
        // Bind parameters
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':phone', $phone);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':address', $address);
        $stmt->bindParam(':loyalty_points', $loyalty_points);
        $stmt->bindParam(':total_visits', $total_visits);
        $stmt->bindParam(':total_spent', $total_spent);
        
        // Execute query
        if ($stmt->execute()) {
            $customerId = $pdo->lastInsertId();
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode([
                'success' => true,
                'message' => 'Customer created successfully',
                'id' => $customerId
            ]);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to create customer']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Create Customer Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to create customer']);
        exit();
    }
}

function handleUpdateCustomer($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Customer ID required']);
        exit();
    }
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    try {
        $updates = [];
        $params = [];
        
        $allowedFields = ['name', 'phone', 'email', 'address', 'loyalty_points', 'total_visits', 'total_spent'];
        foreach ($allowedFields as $field) {
            if (isset($data[$field])) {
                if ($field === 'email' && $data[$field]) {
                    if (!filter_var($data[$field], FILTER_VALIDATE_EMAIL)) {
                        http_response_code(400);
                        if (!headers_sent()) {
                            header('Content-Type: application/json; charset=utf-8');
                        }
                        echo json_encode(['success' => false, 'message' => 'Invalid email address']);
                        exit();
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
        $sql = "UPDATE customers SET " . implode(', ', $updates) . " WHERE id = :id";
        $stmt = $pdo->prepare($sql);
        
        foreach ($params as $key => $value) {
            $stmt->bindValue(":$key", $value);
        }
        
        if ($stmt->execute()) {
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Customer updated successfully']);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to update customer']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Update Customer Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to update customer']);
        exit();
    }
}

function handleDeleteCustomer($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Customer ID required']);
        exit();
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM customers WHERE id = ?");
        
        if ($stmt->execute([$id])) {
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Customer deleted successfully']);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to delete customer']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Delete Customer Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to delete customer']);
        exit();
    }
}
?>

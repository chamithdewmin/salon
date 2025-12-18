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
            handleGetStaff($pdo);
            break;
            
        case 'POST':
            handleCreateStaff($pdo);
            break;
            
        case 'PUT':
            handleUpdateStaff($pdo);
            break;
            
        case 'DELETE':
            handleDeleteStaff($pdo);
            break;
            
        default:
            ob_clean();
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
            exit();
    }
    
} catch (PDOException $e) {
    ob_clean();
    error_log("Staff API Database Error: " . $e->getMessage());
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
    error_log("Staff API Error: " . $e->getMessage());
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
    error_log("Staff API Fatal Error: " . $e->getMessage());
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

function handleGetStaff($pdo) {
    ob_clean();
    
    $search = $_GET['search'] ?? '';
    $id = $_GET['id'] ?? null;
    
    try {
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM staff WHERE id = ?");
            $stmt->execute([$id]);
            $staff = $stmt->fetch();
            
            if ($staff) {
                http_response_code(200);
                if (!headers_sent()) {
                    header('Content-Type: application/json; charset=utf-8');
                }
                echo json_encode(['success' => true, 'data' => $staff]);
                exit();
            } else {
                http_response_code(404);
                if (!headers_sent()) {
                    header('Content-Type: application/json; charset=utf-8');
                }
                echo json_encode(['success' => false, 'message' => 'Staff not found']);
                exit();
            }
        } else {
            $sql = "SELECT * FROM staff WHERE 1=1";
            $params = [];
            
            if ($search) {
                $sql .= " AND (name LIKE ? OR phone LIKE ? OR email LIKE ?)";
                $searchTerm = "%$search%";
                $params = [$searchTerm, $searchTerm, $searchTerm];
            }
            
            $sql .= " ORDER BY name ASC";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $staff = $stmt->fetchAll();
            
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'data' => $staff]);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Get Staff Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to retrieve staff', 'error' => $e->getMessage()]);
        exit();
    }
}

function handleCreateStaff($pdo) {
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
        // Sanitize input
        $name = htmlspecialchars(trim($data['name']));
        $phone = htmlspecialchars(trim($data['phone']));
        $email = !empty($data['email']) ? filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL) : null;
        $role = !empty($data['role']) ? htmlspecialchars(trim($data['role'])) : null;
        $nic = !empty($data['nic']) ? htmlspecialchars(trim($data['nic'])) : null;
        $address = !empty($data['address']) ? htmlspecialchars(trim($data['address'])) : null;
        $commission = isset($data['commission']) ? (float)$data['commission'] : 0.00;
        $is_active = isset($data['is_active']) ? (bool)$data['is_active'] : true;
        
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
        $sql = "INSERT INTO staff (name, phone, email, role, nic, address, commission, is_active) 
                VALUES (:name, :phone, :email, :role, :nic, :address, :commission, :is_active)";
        
        $stmt = $pdo->prepare($sql);
        
        // Bind parameters
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':phone', $phone);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':role', $role);
        $stmt->bindParam(':nic', $nic);
        $stmt->bindParam(':address', $address);
        $stmt->bindParam(':commission', $commission);
        $stmt->bindParam(':is_active', $is_active, PDO::PARAM_BOOL);
        
        // Execute query
        if ($stmt->execute()) {
            $staffId = $pdo->lastInsertId();
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode([
                'success' => true,
                'message' => 'Staff created successfully',
                'id' => $staffId
            ]);
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to create staff']);
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Create Staff Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to create staff']);
    }
}

function handleUpdateStaff($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Staff ID required']);
        exit();
    }
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    try {
        $updates = [];
        $params = [];
        
        $allowedFields = ['name', 'phone', 'email', 'role', 'nic', 'address', 'commission', 'is_active'];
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
        $sql = "UPDATE staff SET " . implode(', ', $updates) . " WHERE id = :id";
        $stmt = $pdo->prepare($sql);
        
        foreach ($params as $key => $value) {
            if ($key === 'is_active') {
                $stmt->bindValue(":$key", $value, PDO::PARAM_BOOL);
            } else {
                $stmt->bindValue(":$key", $value);
            }
        }
        
        if ($stmt->execute()) {
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Staff updated successfully']);
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to update staff']);
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Update Staff Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to update staff']);
    }
}

function handleDeleteStaff($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Staff ID required']);
        exit();
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM staff WHERE id = ?");
        
        if ($stmt->execute([$id])) {
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Staff deleted successfully']);
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to delete staff']);
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Delete Staff Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to delete staff']);
    }
}
?>

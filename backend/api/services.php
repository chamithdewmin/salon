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
            handleGetServices($pdo);
            break;
            
        case 'POST':
            handleCreateService($pdo);
            break;
            
        case 'PUT':
            handleUpdateService($pdo);
            break;
            
        case 'DELETE':
            handleDeleteService($pdo);
            break;
            
        default:
            ob_clean();
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
            exit();
    }
    
} catch (PDOException $e) {
    ob_clean();
    error_log("Services API Database Error: " . $e->getMessage());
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
    error_log("Services API Error: " . $e->getMessage());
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
    error_log("Services API Fatal Error: " . $e->getMessage());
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

function handleGetServices($pdo) {
    ob_clean();
    
    $search = $_GET['search'] ?? '';
    $category = $_GET['category'] ?? '';
    
    try {
        $sql = "SELECT * FROM services WHERE 1=1";
        $params = [];
        
        if ($search) {
            $sql .= " AND (name LIKE ? OR description LIKE ?)";
            $searchTerm = "%$search%";
            $params = [$searchTerm, $searchTerm];
        }
        
        if ($category) {
            $sql .= " AND category = ?";
            $params[] = $category;
        }
        
        $sql .= " ORDER BY name ASC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $services = $stmt->fetchAll();
        
        http_response_code(200);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => true, 'data' => $services]);
        exit();
    } catch (Exception $e) {
        ob_clean();
        error_log("Get Services Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to retrieve services', 'error' => $e->getMessage()]);
        exit();
    }
}

function handleCreateService($pdo) {
    ob_clean();
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    // Validate required fields
    if (empty($data['name']) || !isset($data['price'])) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Name and price are required']);
        exit();
    }
    
    try {
        // Sanitize input
        $name = htmlspecialchars(trim($data['name']));
        $price = (float)$data['price'];
        $category = !empty($data['category']) ? htmlspecialchars(trim($data['category'])) : null;
        $duration = isset($data['duration']) ? (int)$data['duration'] : 30;
        $description = !empty($data['description']) ? htmlspecialchars(trim($data['description'])) : null;
        $is_active = isset($data['is_active']) ? (bool)$data['is_active'] : true;
        
        // Prepare SQL statement
        $sql = "INSERT INTO services (name, price, category, duration, description, is_active) 
                VALUES (:name, :price, :category, :duration, :description, :is_active)";
        
        $stmt = $pdo->prepare($sql);
        
        // Bind parameters
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':price', $price);
        $stmt->bindParam(':category', $category);
        $stmt->bindParam(':duration', $duration);
        $stmt->bindParam(':description', $description);
        $stmt->bindParam(':is_active', $is_active, PDO::PARAM_BOOL);
        
        // Execute query
        if ($stmt->execute()) {
            $serviceId = $pdo->lastInsertId();
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode([
                'success' => true,
                'message' => 'Service created successfully',
                'id' => $serviceId
            ]);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to create service']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Create Service Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to create service']);
        exit();
    }
}

function handleUpdateService($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Service ID required']);
        exit();
    }
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    try {
        $updates = [];
        $params = [];
        
        $allowedFields = ['name', 'price', 'category', 'duration', 'description', 'is_active'];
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
        $sql = "UPDATE services SET " . implode(', ', $updates) . " WHERE id = :id";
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
            echo json_encode(['success' => true, 'message' => 'Service updated successfully']);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to update service']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Update Service Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to update service']);
        exit();
    }
}

function handleDeleteService($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Service ID required']);
        exit();
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM services WHERE id = ?");
        
        if ($stmt->execute([$id])) {
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Service deleted successfully']);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to delete service']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Delete Service Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to delete service']);
        exit();
    }
}
?>

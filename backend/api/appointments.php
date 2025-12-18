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
            handleGetAppointments($pdo);
            break;
            
        case 'POST':
            handleCreateAppointment($pdo);
            break;
            
        case 'PUT':
            handleUpdateAppointment($pdo);
            break;
            
        case 'DELETE':
            handleDeleteAppointment($pdo);
            break;
            
        default:
            ob_clean();
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
            exit();
    }
    
} catch (PDOException $e) {
    ob_clean();
    error_log("Appointments API Database Error: " . $e->getMessage());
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
    error_log("Appointments API Error: " . $e->getMessage());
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
    error_log("Appointments API Fatal Error: " . $e->getMessage());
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

function handleGetAppointments($pdo) {
    ob_clean();
    
    $date = $_GET['date'] ?? null;
    $filter = $_GET['filter'] ?? 'all';
    $status = $_GET['status'] ?? null;
    
    try {
        $sql = "SELECT a.id, a.customer_id, a.customer_name, a.phone, 
                a.service_id, a.service_name, a.staff_id, a.staff_name,
                a.date, a.time, a.status, a.notes, a.created_at, a.updated_at
                FROM appointments a
                WHERE 1=1";
        $params = [];
        
        if ($date) {
            $sql .= " AND a.date = ?";
            $params[] = $date;
        }
        
        if ($status) {
            $sql .= " AND a.status = ?";
            $params[] = $status;
        }
        
        if ($filter === 'today') {
            $sql .= " AND a.date = CURDATE()";
        } elseif ($filter === 'upcoming') {
            $sql .= " AND a.date >= CURDATE() AND a.status IN ('pending', 'confirmed')";
        } elseif ($filter === 'completed') {
            $sql .= " AND a.status = 'completed'";
        }
        
        $sql .= " ORDER BY a.date DESC, a.time ASC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $appointments = $stmt->fetchAll();
        
        http_response_code(200);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => true, 'data' => $appointments]);
        exit();
    } catch (Exception $e) {
        ob_clean();
        error_log("Get Appointments Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to retrieve appointments', 'error' => $e->getMessage()]);
        exit();
    }
}

function handleCreateAppointment($pdo) {
    ob_clean();
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    // Validate required fields
    $required = ['clientName', 'phone', 'date', 'time', 'service', 'staff', 'status'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            http_response_code(400);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => "Missing required field: $field"]);
            exit();
        }
    }
    
    try {
        // Find or create customer
        $customerId = findOrCreateCustomer($pdo, $data['clientName'], $data['phone']);
        
        // Find service
        $serviceId = findServiceByName($pdo, $data['service']);
        
        // Find staff
        $staffId = findStaffByName($pdo, $data['staff']);
        
        // Sanitize input
        $customer_name = htmlspecialchars(trim($data['clientName']));
        $phone = htmlspecialchars(trim($data['phone']));
        $service_name = htmlspecialchars(trim($data['service']));
        $staff_name = htmlspecialchars(trim($data['staff']));
        $date = htmlspecialchars(trim($data['date']));
        $time = htmlspecialchars(trim($data['time']));
        $status = htmlspecialchars(trim($data['status']));
        $notes = !empty($data['notes']) ? htmlspecialchars(trim($data['notes'])) : null;
        
        // Validate status
        $validStatuses = ['pending', 'confirmed', 'updated', 'completed', 'cancelled'];
        if (!in_array($status, $validStatuses)) {
            $status = 'pending';
        }
        
        // Prepare SQL statement
        $sql = "INSERT INTO appointments 
                (customer_id, customer_name, phone, service_id, service_name, staff_id, staff_name, date, time, status, notes) 
                VALUES (:customer_id, :customer_name, :phone, :service_id, :service_name, :staff_id, :staff_name, :date, :time, :status, :notes)";
        
        $stmt = $pdo->prepare($sql);
        
        // Bind parameters
        $stmt->bindParam(':customer_id', $customerId);
        $stmt->bindParam(':customer_name', $customer_name);
        $stmt->bindParam(':phone', $phone);
        $stmt->bindParam(':service_id', $serviceId);
        $stmt->bindParam(':service_name', $service_name);
        $stmt->bindParam(':staff_id', $staffId);
        $stmt->bindParam(':staff_name', $staff_name);
        $stmt->bindParam(':date', $date);
        $stmt->bindParam(':time', $time);
        $stmt->bindParam(':status', $status);
        $stmt->bindParam(':notes', $notes);
        
        // Execute query
        if ($stmt->execute()) {
            $appointmentId = $pdo->lastInsertId();
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode([
                'success' => true,
                'message' => 'Appointment created successfully',
                'id' => $appointmentId
            ]);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to create appointment']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Create Appointment Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to create appointment']);
        exit();
    }
}

function handleUpdateAppointment($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Appointment ID required']);
        exit();
    }
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    try {
        $updates = [];
        $params = [];
        
        $allowedFields = ['clientName', 'phone', 'date', 'time', 'service', 'staff', 'status', 'notes'];
        foreach ($allowedFields as $field) {
            if (isset($data[$field])) {
                if ($field === 'service') {
                    $serviceId = findServiceByName($pdo, $data[$field]);
                    $updates[] = "service_id = :service_id";
                    $updates[] = "service_name = :service_name";
                    $params['service_id'] = $serviceId;
                    $params['service_name'] = htmlspecialchars(trim($data[$field]));
                } elseif ($field === 'staff') {
                    $staffId = findStaffByName($pdo, $data[$field]);
                    $updates[] = "staff_id = :staff_id";
                    $updates[] = "staff_name = :staff_name";
                    $params['staff_id'] = $staffId;
                    $params['staff_name'] = htmlspecialchars(trim($data[$field]));
                } elseif ($field === 'clientName') {
                    $customerId = findOrCreateCustomer($pdo, $data[$field], $data['phone'] ?? '');
                    $updates[] = "customer_id = :customer_id";
                    $updates[] = "customer_name = :customer_name";
                    $params['customer_id'] = $customerId;
                    $params['customer_name'] = htmlspecialchars(trim($data[$field]));
                } else {
                    $dbField = $field;
                    $updates[] = "$dbField = :$dbField";
                    $params[$field] = htmlspecialchars(trim($data[$field]));
                }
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
        $sql = "UPDATE appointments SET " . implode(', ', $updates) . " WHERE id = :id";
        $stmt = $pdo->prepare($sql);
        
        foreach ($params as $key => $value) {
            $stmt->bindValue(":$key", $value);
        }
        
        if ($stmt->execute()) {
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Appointment updated successfully']);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to update appointment']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Update Appointment Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to update appointment']);
        exit();
    }
}

function handleDeleteAppointment($pdo) {
    ob_clean();
    
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Appointment ID required']);
        exit();
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM appointments WHERE id = ?");
        
        if ($stmt->execute([$id])) {
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Appointment deleted successfully']);
            exit();
        } else {
            http_response_code(500);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Failed to delete appointment']);
            exit();
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Delete Appointment Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to delete appointment']);
        exit();
    }
}

function findOrCreateCustomer($pdo, $name, $phone) {
    if (empty($phone)) {
        return null;
    }
    
    try {
        $stmt = $pdo->prepare("SELECT id FROM customers WHERE phone = ?");
        $stmt->execute([$phone]);
        $customer = $stmt->fetch();
        
        if ($customer) {
            return $customer['id'];
        }
        
        // Create new customer with default values matching table structure
        $stmt = $pdo->prepare("INSERT INTO customers (name, phone, loyalty_points, total_visits, total_spent) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$name, $phone, 0, 0, 0.00]);
        return $pdo->lastInsertId();
    } catch (Exception $e) {
        error_log("Find/Create Customer Error: " . $e->getMessage());
        return null;
    }
}

function findServiceByName($pdo, $name) {
    try {
        $stmt = $pdo->prepare("SELECT id FROM services WHERE name = ?");
        $stmt->execute([$name]);
        $service = $stmt->fetch();
        return $service ? $service['id'] : null;
    } catch (Exception $e) {
        error_log("Find Service Error: " . $e->getMessage());
        return null;
    }
}

function findStaffByName($pdo, $name) {
    try {
        $stmt = $pdo->prepare("SELECT id FROM staff WHERE name = ?");
        $stmt->execute([$name]);
        $staff = $stmt->fetch();
        return $staff ? $staff['id'] : null;
    } catch (Exception $e) {
        error_log("Find Staff Error: " . $e->getMessage());
        return null;
    }
}
?>

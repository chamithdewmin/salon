<?php
/**
 * Appointments Endpoint - Standalone PHP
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

    switch ($method) {
        case 'GET':
            $date = $_GET['date'] ?? null;
            $filter = $_GET['filter'] ?? 'all';
            $status = $_GET['status'] ?? null;
            $id = $_GET['id'] ?? null;

            if ($id) {
                $stmt = $pdo->prepare("SELECT * FROM appointments WHERE id = ?");
                $stmt->execute([$id]);
                $appointment = $stmt->fetch();

                if (!$appointment) {
                    http_response_code(404);
                    echo json_encode(['success' => false, 'message' => 'Appointment not found']);
                    exit;
                }

                echo json_encode(['success' => true, 'data' => $appointment]);
            } else {
                $sql = "SELECT a.id, a.customer_id, a.customer_name, a.phone, 
                        a.service_id, a.service_name, a.staff_id, a.staff_name,
                        a.date, a.time, a.status, a.notes, a.created_at, a.updated_at
                        FROM appointments a WHERE 1=1";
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

                echo json_encode(['success' => true, 'data' => $appointments]);
            }
            break;

        case 'POST':
            $input = file_get_contents('php://input');
            $data = json_decode($input, true);

            $required = ['clientName', 'phone', 'date', 'time', 'service', 'staff', 'status'];
            foreach ($required as $field) {
                if (empty($data[$field])) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => "Missing: $field"]);
                    exit;
                }
            }

            // Find or create customer
            $customerId = findOrCreateCustomer($pdo, $data['clientName'], $data['phone']);
            $serviceId = findServiceByName($pdo, $data['service']);
            $staffId = findStaffByName($pdo, $data['staff']);

            $customer_name = htmlspecialchars(trim($data['clientName']));
            $phone = htmlspecialchars(trim($data['phone']));
            $service_name = htmlspecialchars(trim($data['service']));
            $staff_name = htmlspecialchars(trim($data['staff']));
            $date = htmlspecialchars(trim($data['date']));
            $time = htmlspecialchars(trim($data['time']));
            $status = htmlspecialchars(trim($data['status']));
            $notes = !empty($data['notes']) ? htmlspecialchars(trim($data['notes'])) : null;

            $validStatuses = ['pending', 'confirmed', 'updated', 'completed', 'cancelled'];
            if (!in_array($status, $validStatuses)) {
                $status = 'pending';
            }

            $sql = "INSERT INTO appointments 
                    (customer_id, customer_name, phone, service_id, service_name, staff_id, staff_name, date, time, status, notes) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$customerId, $customer_name, $phone, $serviceId, $service_name, $staffId, $staff_name, $date, $time, $status, $notes]);

            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Appointment created',
                'id' => $pdo->lastInsertId()
            ]);
            break;

        case 'PUT':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Appointment ID required']);
                exit;
            }

            $input = file_get_contents('php://input');
            $data = json_decode($input, true);

            $updates = [];
            $params = [];

            if (isset($data['clientName'])) {
                $customerId = findOrCreateCustomer($pdo, $data['clientName'], $data['phone'] ?? '');
                $updates[] = "customer_id = ?";
                $updates[] = "customer_name = ?";
                $params[] = $customerId;
                $params[] = htmlspecialchars(trim($data['clientName']));
            }

            if (isset($data['phone'])) {
                $updates[] = "phone = ?";
                $params[] = htmlspecialchars(trim($data['phone']));
            }

            if (isset($data['service'])) {
                $serviceId = findServiceByName($pdo, $data['service']);
                $updates[] = "service_id = ?";
                $updates[] = "service_name = ?";
                $params[] = $serviceId;
                $params[] = htmlspecialchars(trim($data['service']));
            }

            if (isset($data['staff'])) {
                $staffId = findStaffByName($pdo, $data['staff']);
                $updates[] = "staff_id = ?";
                $updates[] = "staff_name = ?";
                $params[] = $staffId;
                $params[] = htmlspecialchars(trim($data['staff']));
            }

            if (isset($data['date'])) {
                $updates[] = "date = ?";
                $params[] = htmlspecialchars(trim($data['date']));
            }

            if (isset($data['time'])) {
                $updates[] = "time = ?";
                $params[] = htmlspecialchars(trim($data['time']));
            }

            if (isset($data['status'])) {
                $updates[] = "status = ?";
                $params[] = htmlspecialchars(trim($data['status']));
            }

            if (isset($data['notes'])) {
                $updates[] = "notes = ?";
                $params[] = htmlspecialchars(trim($data['notes']));
            }

            if (empty($updates)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'No fields to update']);
                exit;
            }

            $params[] = $id;
            $sql = "UPDATE appointments SET " . implode(', ', $updates) . " WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);

            echo json_encode(['success' => true, 'message' => 'Appointment updated']);
            break;

        case 'DELETE':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Appointment ID required']);
                exit;
            }

            $stmt = $pdo->prepare("DELETE FROM appointments WHERE id = ?");
            $stmt->execute([$id]);

            echo json_encode(['success' => true, 'message' => 'Appointment deleted']);
            break;

        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }

} catch (PDOException $e) {
    error_log("Appointments Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error']);
} catch (Exception $e) {
    error_log("Appointments Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error']);
}

function findOrCreateCustomer($pdo, $name, $phone) {
    if (empty($phone)) return null;

    try {
        $stmt = $pdo->prepare("SELECT id FROM customers WHERE phone = ?");
        $stmt->execute([$phone]);
        $customer = $stmt->fetch();

        if ($customer) return $customer['id'];

        $stmt = $pdo->prepare("INSERT INTO customers (name, phone, loyalty_points, total_visits, total_spent) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$name, $phone, 0, 0, 0.00]);
        return $pdo->lastInsertId();
    } catch (Exception $e) {
        error_log("Customer Error: " . $e->getMessage());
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
        error_log("Service Error: " . $e->getMessage());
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
        error_log("Staff Error: " . $e->getMessage());
        return null;
    }
}
?>

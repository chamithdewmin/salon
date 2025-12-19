<?php
/**
 * Staff Endpoint - Standalone PHP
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
            $search = $_GET['search'] ?? '';
            $id = $_GET['id'] ?? null;

            if ($id) {
                $stmt = $pdo->prepare("SELECT * FROM staff WHERE id = ?");
                $stmt->execute([$id]);
                $staff = $stmt->fetch();

                if (!$staff) {
                    http_response_code(404);
                    echo json_encode(['success' => false, 'message' => 'Staff not found']);
                    exit;
                }

                echo json_encode(['success' => true, 'data' => $staff]);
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

                echo json_encode(['success' => true, 'data' => $staff]);
            }
            break;

        case 'POST':
            $input = file_get_contents('php://input');
            $data = json_decode($input, true);

            if (empty($data['name']) || empty($data['phone'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Name and phone are required']);
                exit;
            }

            $name = htmlspecialchars(trim($data['name']));
            $phone = htmlspecialchars(trim($data['phone']));
            $email = !empty($data['email']) ? filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL) : null;
            $role = !empty($data['role']) ? htmlspecialchars(trim($data['role'])) : null;
            $nic = !empty($data['nic']) ? htmlspecialchars(trim($data['nic'])) : null;
            $address = !empty($data['address']) ? htmlspecialchars(trim($data['address'])) : null;
            $commission = isset($data['commission']) ? (float)$data['commission'] : 0.00;
            $is_active = isset($data['is_active']) ? (bool)$data['is_active'] : true;

            if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Invalid email']);
                exit;
            }

            $sql = "INSERT INTO staff (name, phone, email, role, nic, address, commission, is_active) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$name, $phone, $email, $role, $nic, $address, $commission, $is_active]);

            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Staff created',
                'id' => $pdo->lastInsertId()
            ]);
            break;

        case 'PUT':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Staff ID required']);
                exit;
            }

            $input = file_get_contents('php://input');
            $data = json_decode($input, true);

            $updates = [];
            $params = [];
            $allowedFields = ['name', 'phone', 'email', 'role', 'nic', 'address', 'commission', 'is_active'];

            foreach ($allowedFields as $field) {
                if (isset($data[$field])) {
                    if ($field === 'email' && $data[$field] && !filter_var($data[$field], FILTER_VALIDATE_EMAIL)) {
                        http_response_code(400);
                        echo json_encode(['success' => false, 'message' => 'Invalid email']);
                        exit;
                    }
                    $updates[] = "$field = ?";
                    $params[] = $data[$field];
                }
            }

            if (empty($updates)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'No fields to update']);
                exit;
            }

            $params[] = $id;
            $sql = "UPDATE staff SET " . implode(', ', $updates) . " WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);

            echo json_encode(['success' => true, 'message' => 'Staff updated']);
            break;

        case 'DELETE':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Staff ID required']);
                exit;
            }

            $stmt = $pdo->prepare("DELETE FROM staff WHERE id = ?");
            $stmt->execute([$id]);

            echo json_encode(['success' => true, 'message' => 'Staff deleted']);
            break;

        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }

} catch (PDOException $e) {
    error_log("Staff Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error']);
} catch (Exception $e) {
    error_log("Staff Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error']);
}
?>

<?php
/**
 * Customers Endpoint - Standalone PHP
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
                $stmt = $pdo->prepare("SELECT * FROM customers WHERE id = ?");
                $stmt->execute([$id]);
                $customer = $stmt->fetch();

                if (!$customer) {
                    http_response_code(404);
                    echo json_encode(['success' => false, 'message' => 'Customer not found']);
                    exit;
                }

                // Get customer history
                $stmt = $pdo->prepare("SELECT * FROM appointments WHERE customer_id = ? ORDER BY date DESC LIMIT 10");
                $stmt->execute([$id]);
                $customer['history'] = $stmt->fetchAll();

                echo json_encode(['success' => true, 'data' => $customer]);
            } else {
                $sql = "SELECT id, name, phone, email, address, loyalty_points, total_visits, total_spent, created_at, updated_at FROM customers WHERE 1=1";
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

                echo json_encode(['success' => true, 'data' => $customers]);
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

            // Check if phone exists
            $stmt = $pdo->prepare("SELECT id FROM customers WHERE phone = ?");
            $stmt->execute([$data['phone']]);
            if ($stmt->fetch()) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Customer with this phone already exists']);
                exit;
            }

            $name = htmlspecialchars(trim($data['name']));
            $phone = htmlspecialchars(trim($data['phone']));
            $email = !empty($data['email']) ? filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL) : null;
            $address = !empty($data['address']) ? htmlspecialchars(trim($data['address'])) : null;
            $loyalty_points = isset($data['loyalty_points']) ? (int)$data['loyalty_points'] : 0;
            $total_visits = isset($data['total_visits']) ? (int)$data['total_visits'] : 0;
            $total_spent = isset($data['total_spent']) ? (float)$data['total_spent'] : 0.00;

            if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Invalid email']);
                exit;
            }

            $sql = "INSERT INTO customers (name, phone, email, address, loyalty_points, total_visits, total_spent) 
                    VALUES (:name, :phone, :email, :address, :loyalty_points, :total_visits, :total_spent)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':name' => $name,
                ':phone' => $phone,
                ':email' => $email,
                ':address' => $address,
                ':loyalty_points' => $loyalty_points,
                ':total_visits' => $total_visits,
                ':total_spent' => $total_spent
            ]);

            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Customer created',
                'id' => $pdo->lastInsertId()
            ]);
            break;

        case 'PUT':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Customer ID required']);
                exit;
            }

            $input = file_get_contents('php://input');
            $data = json_decode($input, true);

            $updates = [];
            $params = [];
            $allowedFields = ['name', 'phone', 'email', 'address', 'loyalty_points', 'total_visits', 'total_spent'];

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
            $sql = "UPDATE customers SET " . implode(', ', $updates) . " WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);

            echo json_encode(['success' => true, 'message' => 'Customer updated']);
            break;

        case 'DELETE':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Customer ID required']);
                exit;
            }

            $stmt = $pdo->prepare("DELETE FROM customers WHERE id = ?");
            $stmt->execute([$id]);

            echo json_encode(['success' => true, 'message' => 'Customer deleted']);
            break;

        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }

} catch (PDOException $e) {
    error_log("Customers Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error']);
} catch (Exception $e) {
    error_log("Customers Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error']);
}
?>

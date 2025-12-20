<?php
/**
 * Customers Endpoint - Standalone PHP (UI-SAFE VERSION)
 */

header('Content-Type: application/json; charset=utf-8');

$host = 'localhost';
$dbname = 'u897936987_magical';
$username = 'u897936987_magical';
$password = 'SalonMagical2025';

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );

    $method = $_SERVER['REQUEST_METHOD'];

    switch ($method) {

        /* ================= GET ================= */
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

                echo json_encode(['success' => true, 'data' => $customer]);
                exit;
            }

            $sql = "SELECT * FROM customers WHERE 1=1";
            $params = [];

            if ($search) {
                $sql .= " AND (name LIKE ? OR phone LIKE ? OR email LIKE ?)";
                $term = "%$search%";
                $params = [$term, $term, $term];
            }

            $sql .= " ORDER BY name ASC";

            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);

            echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);
            exit;


        /* ================= POST ================= */
        case 'POST':

            $data = json_decode(file_get_contents('php://input'), true);

            if (empty($data['name']) || empty($data['phone'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Name and phone are required']);
                exit;
            }

            $stmt = $pdo->prepare("SELECT id FROM customers WHERE phone = ?");
            $stmt->execute([$data['phone']]);
            if ($stmt->fetch()) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Customer already exists']);
                exit;
            }

            $stmt = $pdo->prepare("
                INSERT INTO customers (name, phone, email, address, loyalty_points, total_visits, total_spent)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");

            $stmt->execute([
                trim($data['name']),
                trim($data['phone']),
                $data['email'] ?? null,
                $data['address'] ?? null,
                $data['loyalty_points'] ?? 0,
                $data['total_visits'] ?? 0,
                $data['total_spent'] ?? 0
            ]);

            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Customer created',
                'id' => $pdo->lastInsertId()
            ]);
            exit;


        /* ================= PUT ================= */
        case 'PUT':

            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Customer ID required']);
                exit;
            }

            $data = json_decode(file_get_contents('php://input'), true);

            $updates = [];
            $params = [];
            $fields = ['name','phone','email','address','loyalty_points','total_visits','total_spent'];

            foreach ($fields as $field) {
                if (isset($data[$field])) {
                    $updates[] = "$field = ?";
                    $params[] = $data[$field];
                }
            }

            if (!$updates) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'No fields to update']);
                exit;
            }

            $params[] = $id;
            $stmt = $pdo->prepare(
                "UPDATE customers SET " . implode(', ', $updates) . " WHERE id = ?"
            );
            $stmt->execute($params);

            echo json_encode(['success' => true, 'message' => 'Customer updated']);
            exit;


        /* ================= DELETE ================= */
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
            exit;


        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }

} catch (PDOException $e) {
    error_log('Customers API Error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error']);
}

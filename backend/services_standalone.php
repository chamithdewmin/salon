<?php
/**
 * Services Endpoint - Standalone PHP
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
            $category = $_GET['category'] ?? '';
            $id = $_GET['id'] ?? null;

            if ($id) {
                $stmt = $pdo->prepare("SELECT * FROM services WHERE id = ?");
                $stmt->execute([$id]);
                $service = $stmt->fetch();

                if (!$service) {
                    http_response_code(404);
                    echo json_encode(['success' => false, 'message' => 'Service not found']);
                    exit;
                }

                echo json_encode(['success' => true, 'data' => $service]);
            } else {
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

                echo json_encode(['success' => true, 'data' => $services]);
            }
            break;

        case 'POST':
            $input = file_get_contents('php://input');
            $data = json_decode($input, true);

            if (empty($data['name']) || !isset($data['price'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Name and price are required']);
                exit;
            }

            $name = htmlspecialchars(trim($data['name']));
            $price = (float)$data['price'];
            $category = !empty($data['category']) ? htmlspecialchars(trim($data['category'])) : null;
            $duration = isset($data['duration']) ? (int)$data['duration'] : 30;
            $description = !empty($data['description']) ? htmlspecialchars(trim($data['description'])) : null;
            $is_active = isset($data['is_active']) ? (bool)$data['is_active'] : true;

            $sql = "INSERT INTO services (name, price, category, duration, description, is_active) 
                    VALUES (?, ?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$name, $price, $category, $duration, $description, $is_active]);

            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Service created',
                'id' => $pdo->lastInsertId()
            ]);
            break;

        case 'PUT':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Service ID required']);
                exit;
            }

            $input = file_get_contents('php://input');
            $data = json_decode($input, true);

            $updates = [];
            $params = [];
            $allowedFields = ['name', 'price', 'category', 'duration', 'description', 'is_active'];

            foreach ($allowedFields as $field) {
                if (isset($data[$field])) {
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
            $sql = "UPDATE services SET " . implode(', ', $updates) . " WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);

            echo json_encode(['success' => true, 'message' => 'Service updated']);
            break;

        case 'DELETE':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Service ID required']);
                exit;
            }

            $stmt = $pdo->prepare("DELETE FROM services WHERE id = ?");
            $stmt->execute([$id]);

            echo json_encode(['success' => true, 'message' => 'Service deleted']);
            break;

        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }

} catch (PDOException $e) {
    error_log("Services Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error']);
} catch (Exception $e) {
    error_log("Services Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error']);
}
?>

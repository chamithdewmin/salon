<?php
/**
 * Expenses Endpoint - Standalone PHP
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
            $startDate = $_GET['start_date'] ?? null;
            $endDate = $_GET['end_date'] ?? null;
            $category = $_GET['category'] ?? '';
            $id = $_GET['id'] ?? null;

            if ($id) {
                $stmt = $pdo->prepare("SELECT * FROM expenses WHERE id = ?");
                $stmt->execute([$id]);
                $expense = $stmt->fetch();

                if (!$expense) {
                    http_response_code(404);
                    echo json_encode(['success' => false, 'message' => 'Expense not found']);
                    exit;
                }

                echo json_encode(['success' => true, 'data' => $expense]);
            } else {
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

                echo json_encode(['success' => true, 'data' => $expenses]);
            }
            break;

        case 'POST':
            $input = file_get_contents('php://input');
            $data = json_decode($input, true);

            if (empty($data['date']) || empty($data['description']) || !isset($data['amount'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Date, description, amount required']);
                exit;
            }

            $date = htmlspecialchars(trim($data['date']));
            $description = htmlspecialchars(trim($data['description']));
            $category = !empty($data['category']) ? htmlspecialchars(trim($data['category'])) : 'Needs';
            $amount = (float)$data['amount'];
            $notes = !empty($data['notes']) ? htmlspecialchars(trim($data['notes'])) : null;

            $validCategories = ['Needs', 'Wants', 'Savings'];
            if (!in_array($category, $validCategories)) {
                $category = 'Needs';
            }

            $sql = "INSERT INTO expenses (date, description, category, amount, notes) 
                    VALUES (?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$date, $description, $category, $amount, $notes]);

            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Expense created',
                'id' => $pdo->lastInsertId()
            ]);
            break;

        case 'PUT':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Expense ID required']);
                exit;
            }

            $input = file_get_contents('php://input');
            $data = json_decode($input, true);

            $updates = [];
            $params = [];
            $allowedFields = ['date', 'description', 'category', 'amount', 'notes'];

            foreach ($allowedFields as $field) {
                if (isset($data[$field])) {
                    if ($field === 'category') {
                        $validCategories = ['Needs', 'Wants', 'Savings'];
                        if (!in_array($data[$field], $validCategories)) continue;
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
            $sql = "UPDATE expenses SET " . implode(', ', $updates) . " WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);

            echo json_encode(['success' => true, 'message' => 'Expense updated']);
            break;

        case 'DELETE':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Expense ID required']);
                exit;
            }

            $stmt = $pdo->prepare("DELETE FROM expenses WHERE id = ?");
            $stmt->execute([$id]);

            echo json_encode(['success' => true, 'message' => 'Expense deleted']);
            break;

        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }

} catch (PDOException $e) {
    error_log("Expenses Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error']);
} catch (Exception $e) {
    error_log("Expenses Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error']);
}
?>

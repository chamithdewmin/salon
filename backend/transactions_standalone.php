<?php
/**
 * Transactions Endpoint - Standalone PHP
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
            $type = $_GET['type'] ?? '';
            $startDate = $_GET['start_date'] ?? null;
            $endDate = $_GET['end_date'] ?? null;
            $search = $_GET['search'] ?? '';
            $id = $_GET['id'] ?? null;

            if ($id) {
                $stmt = $pdo->prepare("SELECT t.*, 
                        c.name as customer_name, c.phone as customer_phone,
                        s.name as service_name,
                        st.name as staff_name
                        FROM transactions t
                        LEFT JOIN customers c ON t.customer_id = c.id
                        LEFT JOIN services s ON t.service_id = s.id
                        LEFT JOIN staff st ON t.staff_id = st.id
                        WHERE t.id = ?");
                $stmt->execute([$id]);
                $transaction = $stmt->fetch();

                if (!$transaction) {
                    http_response_code(404);
                    echo json_encode(['success' => false, 'message' => 'Transaction not found']);
                    exit;
                }

                echo json_encode(['success' => true, 'data' => $transaction]);
            } else {
                $sql = "SELECT t.*, 
                        c.name as customer_name, c.phone as customer_phone,
                        s.name as service_name,
                        st.name as staff_name
                        FROM transactions t
                        LEFT JOIN customers c ON t.customer_id = c.id
                        LEFT JOIN services s ON t.service_id = s.id
                        LEFT JOIN staff st ON t.staff_id = st.id
                        WHERE 1=1";
                $params = [];

                if ($type && $type !== 'all') {
                    $sql .= " AND t.type = ?";
                    $params[] = $type;
                }

                if ($startDate) {
                    $sql .= " AND DATE(t.created_at) >= ?";
                    $params[] = $startDate;
                }

                if ($endDate) {
                    $sql .= " AND DATE(t.created_at) <= ?";
                    $params[] = $endDate;
                }

                if ($search) {
                    $sql .= " AND (t.transaction_id LIKE ? OR t.description LIKE ?)";
                    $searchTerm = "%$search%";
                    $params[] = $searchTerm;
                    $params[] = $searchTerm;
                }

                $sql .= " ORDER BY t.created_at DESC";
                $stmt = $pdo->prepare($sql);
                $stmt->execute($params);
                $transactions = $stmt->fetchAll();

                echo json_encode(['success' => true, 'data' => $transactions]);
            }
            break;

        case 'POST':
            $input = file_get_contents('php://input');
            $data = json_decode($input, true);

            if (empty($data['type']) || !isset($data['amount'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Type and amount required']);
                exit;
            }

            $transactionId = 'TXN' . date('Ymd') . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);

            $type = htmlspecialchars(trim($data['type']));
            $customer_id = isset($data['customer_id']) ? (int)$data['customer_id'] : null;
            $customer_name = !empty($data['customer_name']) ? htmlspecialchars(trim($data['customer_name'])) : null;
            $customer_phone = !empty($data['customer_phone']) ? htmlspecialchars(trim($data['customer_phone'])) : null;
            $staff_id = isset($data['staff_id']) ? (int)$data['staff_id'] : null;
            $staff_name = !empty($data['staff_name']) ? htmlspecialchars(trim($data['staff_name'])) : null;
            $service_id = isset($data['service_id']) ? (int)$data['service_id'] : null;
            $service_name = !empty($data['service_name']) ? htmlspecialchars(trim($data['service_name'])) : null;
            $description = !empty($data['description']) ? htmlspecialchars(trim($data['description'])) : null;
            $amount = (float)$data['amount'];
            $payment_method = !empty($data['payment_method']) ? htmlspecialchars(trim($data['payment_method'])) : 'cash';
            $appointment_id = isset($data['appointment_id']) ? (int)$data['appointment_id'] : null;

            $validTypes = ['income', 'expense'];
            if (!in_array($type, $validTypes)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Invalid type']);
                exit;
            }

            $validPaymentMethods = ['cash', 'card', 'online'];
            if (!in_array($payment_method, $validPaymentMethods)) {
                $payment_method = 'cash';
            }

            $sql = "INSERT INTO transactions 
                    (transaction_id, type, customer_id, customer_name, customer_phone, staff_id, staff_name, 
                     service_id, service_name, description, amount, payment_method, appointment_id)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$transactionId, $type, $customer_id, $customer_name, $customer_phone, $staff_id, 
                           $staff_name, $service_id, $service_name, $description, $amount, $payment_method, $appointment_id]);

            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Transaction created',
                'id' => $pdo->lastInsertId()
            ]);
            break;

        case 'PUT':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Transaction ID required']);
                exit;
            }

            $input = file_get_contents('php://input');
            $data = json_decode($input, true);

            $updates = [];
            $params = [];
            $allowedFields = ['description', 'amount', 'payment_method'];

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
            $sql = "UPDATE transactions SET " . implode(', ', $updates) . " WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);

            echo json_encode(['success' => true, 'message' => 'Transaction updated']);
            break;

        case 'DELETE':
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Transaction ID required']);
                exit;
            }

            $stmt = $pdo->prepare("DELETE FROM transactions WHERE id = ?");
            $stmt->execute([$id]);

            echo json_encode(['success' => true, 'message' => 'Transaction deleted']);
            break;

        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }

} catch (PDOException $e) {
    error_log("Transactions Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error']);
} catch (Exception $e) {
    error_log("Transactions Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error']);
}
?>

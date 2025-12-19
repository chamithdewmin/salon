<?php
/**
 * Settings Endpoint - Standalone PHP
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
            try {
                $key = $_GET['key'] ?? null;

                if ($key) {
                    $stmt = $pdo->prepare("SELECT setting_value, setting_type FROM settings WHERE setting_key = ?");
                    $stmt->execute([$key]);
                    $setting = $stmt->fetch();

                    if ($setting) {
                        $value = $setting['setting_value'];
                        if ($setting['setting_type'] === 'boolean') {
                            $value = $value === 'true' || $value === '1';
                        } elseif ($setting['setting_type'] === 'number') {
                            $value = (float)$value;
                        }

                        http_response_code(200);
                        echo json_encode(['success' => true, 'data' => [$key => $value]]);
                    } else {
                        http_response_code(404);
                        echo json_encode(['success' => false, 'message' => 'Setting not found']);
                    }
                } else {
                    $stmt = $pdo->prepare("SELECT setting_key, setting_value, setting_type FROM settings");
                    $stmt->execute();
                    $settings = $stmt->fetchAll();

                    $result = [];
                    foreach ($settings as $setting) {
                        $value = $setting['setting_value'];
                        if ($setting['setting_type'] === 'boolean') {
                            $value = $value === 'true' || $value === '1';
                        } elseif ($setting['setting_type'] === 'number') {
                            $value = (float)$value;
                        }
                        $result[$setting['setting_key']] = $value;
                    }

                    http_response_code(200);
                    echo json_encode(['success' => true, 'data' => $result]);
                }
            } catch (Exception $e) {
                error_log("Settings Error: " . $e->getMessage());
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to retrieve settings']);
            }
            break;

        case 'POST':
        case 'PUT':
            try {
                $input = file_get_contents('php://input');
                $data = json_decode($input, true);

                if (isset($data['key']) && isset($data['value'])) {
                    // Single setting
                    $key = htmlspecialchars(trim($data['key']));
                    $value = $data['value'];
                    $type = $data['type'] ?? 'string';

                    if (is_bool($value)) {
                        $value = $value ? 'true' : 'false';
                        $type = 'boolean';
                    } elseif (is_numeric($value)) {
                        $type = 'number';
                    } else {
                        $value = htmlspecialchars(trim($value));
                    }

                    $sql = "INSERT INTO settings (setting_key, setting_value, setting_type) 
                            VALUES (?, ?, ?)
                            ON DUPLICATE KEY UPDATE setting_value = ?, setting_type = ?";
                    $stmt = $pdo->prepare($sql);
                    $stmt->execute([$key, $value, $type, $value, $type]);

                    http_response_code(200);
                    echo json_encode(['success' => true, 'message' => 'Setting updated']);
                } elseif (is_array($data)) {
                    // Multiple settings
                    foreach ($data as $key => $value) {
                        $type = 'string';
                        if (is_bool($value)) {
                            $value = $value ? 'true' : 'false';
                            $type = 'boolean';
                        } elseif (is_numeric($value)) {
                            $type = 'number';
                        } else {
                            $value = htmlspecialchars(trim($value));
                        }

                        $key = htmlspecialchars(trim($key));

                        $sql = "INSERT INTO settings (setting_key, setting_value, setting_type) 
                                VALUES (?, ?, ?)
                                ON DUPLICATE KEY UPDATE setting_value = ?, setting_type = ?";
                        $stmt = $pdo->prepare($sql);
                        $stmt->execute([$key, $value, $type, $value, $type]);
                    }

                    http_response_code(200);
                    echo json_encode(['success' => true, 'message' => 'Settings updated']);
                } else {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => 'Invalid data format']);
                }
            } catch (Exception $e) {
                error_log("Settings Error: " . $e->getMessage());
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to update settings']);
            }
            break;

        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }

} catch (PDOException $e) {
    error_log("Settings Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error']);
} catch (Exception $e) {
    error_log("Settings Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error']);
}
?>

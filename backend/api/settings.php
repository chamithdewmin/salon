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
            handleGetSettings($pdo);
            break;
            
        case 'POST':
        case 'PUT':
            handleUpdateSettings($pdo);
            break;
            
        default:
            ob_clean();
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
            exit();
    }
    
} catch (PDOException $e) {
    ob_clean();
    error_log("Settings API Database Error: " . $e->getMessage());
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
    error_log("Settings API Error: " . $e->getMessage());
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
    error_log("Settings API Fatal Error: " . $e->getMessage());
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

function handleGetSettings($pdo) {
    ob_clean();
    
    $key = $_GET['key'] ?? null;
    
    try {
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
                if (!headers_sent()) {
                    header('Content-Type: application/json; charset=utf-8');
                }
                echo json_encode(['success' => true, 'data' => [$key => $value]]);
            } else {
                http_response_code(404);
                if (!headers_sent()) {
                    header('Content-Type: application/json; charset=utf-8');
                }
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
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'data' => $result]);
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Get Settings Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to retrieve settings']);
    }
}

function handleUpdateSettings($pdo) {
    ob_clean();
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    try {
        if (isset($data['key']) && isset($data['value'])) {
            // Single setting update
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
            
            $stmt = $pdo->prepare("INSERT INTO settings (setting_key, setting_value, setting_type) 
                VALUES (:key, :value, :type)
                ON DUPLICATE KEY UPDATE setting_value = :value2, setting_type = :type2");
            
            $stmt->bindParam(':key', $key);
            $stmt->bindParam(':value', $value);
            $stmt->bindParam(':type', $type);
            $stmt->bindParam(':value2', $value);
            $stmt->bindParam(':type2', $type);
            
            if ($stmt->execute()) {
                http_response_code(200);
                if (!headers_sent()) {
                    header('Content-Type: application/json; charset=utf-8');
                }
                echo json_encode(['success' => true, 'message' => 'Setting updated successfully']);
            } else {
                http_response_code(500);
                if (!headers_sent()) {
                    header('Content-Type: application/json; charset=utf-8');
                }
                echo json_encode(['success' => false, 'message' => 'Failed to update setting']);
            }
        } elseif (is_array($data)) {
            // Multiple settings update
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
                
                $stmt = $pdo->prepare("INSERT INTO settings (setting_key, setting_value, setting_type) 
                    VALUES (:key, :value, :type)
                    ON DUPLICATE KEY UPDATE setting_value = :value2, setting_type = :type2");
                
                $stmt->bindParam(':key', $key);
                $stmt->bindParam(':value', $value);
                $stmt->bindParam(':type', $type);
                $stmt->bindParam(':value2', $value);
                $stmt->bindParam(':type2', $type);
                
                $stmt->execute();
            }
            
            http_response_code(200);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => true, 'message' => 'Settings updated successfully']);
        } else {
            http_response_code(400);
            if (!headers_sent()) {
                header('Content-Type: application/json; charset=utf-8');
            }
            echo json_encode(['success' => false, 'message' => 'Invalid data format']);
        }
    } catch (Exception $e) {
        ob_clean();
        error_log("Update Settings Error: " . $e->getMessage());
        http_response_code(500);
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['success' => false, 'message' => 'Failed to update settings']);
    }
}
?>

<?php
/**
 * Quick API Response Checker
 * This will show you exactly what each API endpoint is returning
 * 
 * Usage: Visit https://magical.logozodev.com/backend/check_api_response.php
 */

header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html>
<head>
    <title>API Response Checker</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #1a1a1a; color: #fff; }
        .endpoint { margin: 20px 0; padding: 15px; background: #2a2a2a; border-radius: 5px; }
        .endpoint h3 { margin-top: 0; color: #4CAF50; }
        .status { padding: 5px 10px; border-radius: 3px; display: inline-block; margin: 5px 0; }
        .pass { background: #4CAF50; color: white; }
        .fail { background: #f44336; color: white; }
        .response { background: #1a1a1a; padding: 10px; border: 1px solid #444; border-radius: 3px; margin-top: 10px; font-family: monospace; white-space: pre-wrap; word-wrap: break-word; max-height: 300px; overflow-y: auto; }
        .json { color: #4CAF50; }
        .html { color: #f44336; }
        .error { color: #ff9800; }
    </style>
</head>
<body>
    <h1>API Response Checker</h1>
    <p>Checking all API endpoints to see what they're returning...</p>
    
<?php
$endpoints = [
    'auth.php?action=verify' => 'GET',
    'customers.php' => 'GET',
    'staff.php' => 'GET',
    'services.php' => 'GET',
    'expenses.php' => 'GET',
    'appointments.php' => 'GET',
    'transactions.php' => 'GET',
    'dashboard.php' => 'GET',
    'settings.php' => 'GET'
];

$baseUrl = 'https://magical.logozodev.com/backend/api/';

foreach ($endpoints as $endpoint => $method) {
    $url = $baseUrl . $endpoint;
    
    echo "<div class='endpoint'>";
    echo "<h3>{$endpoint}</h3>";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Accept: application/json'
    ]);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $contentType = curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
    $error = curl_error($ch);
    curl_close($ch);
    
    if ($error) {
        echo "<span class='status fail'>ERROR: {$error}</span><br>";
        echo "<div class='response error'>{$error}</div>";
    } else {
        $isJson = false;
        $isHtml = false;
        
        if ($response) {
            $json = json_decode($response, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $isJson = true;
            } else {
                if (stripos($response, '<html') !== false || 
                    stripos($response, '<!DOCTYPE') !== false ||
                    stripos($response, 'Fatal error') !== false ||
                    stripos($response, 'Parse error') !== false ||
                    stripos($response, 'Warning:') !== false ||
                    stripos($response, 'Notice:') !== false) {
                    $isHtml = true;
                }
            }
        }
        
        if ($isJson) {
            echo "<span class='status pass'>✓ RETURNS JSON</span><br>";
            echo "<div class='response json'>" . htmlspecialchars(substr($response, 0, 500)) . "</div>";
        } elseif ($isHtml) {
            echo "<span class='status fail'>✗ RETURNS HTML</span><br>";
            echo "<div class='response html'>" . htmlspecialchars(substr($response, 0, 1000)) . "</div>";
            
            // Try to extract error message
            if (preg_match('/Fatal error: (.*?) in/i', $response, $matches)) {
                echo "<div class='response error'><strong>Fatal Error:</strong> " . htmlspecialchars($matches[1]) . "</div>";
            } elseif (preg_match('/Parse error: (.*?) in/i', $response, $matches)) {
                echo "<div class='response error'><strong>Parse Error:</strong> " . htmlspecialchars($matches[1]) . "</div>";
            } elseif (preg_match('/Warning: (.*?) in/i', $response, $matches)) {
                echo "<div class='response error'><strong>Warning:</strong> " . htmlspecialchars($matches[1]) . "</div>";
            }
        } else {
            echo "<span class='status fail'>✗ UNKNOWN RESPONSE</span><br>";
            echo "<div class='response'>" . htmlspecialchars(substr($response, 0, 500)) . "</div>";
        }
        
        echo "<small>HTTP Code: {$httpCode} | Content-Type: {$contentType}</small>";
    }
    
    echo "</div>";
}
?>
</body>
</html>

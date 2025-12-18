<?php
/**
 * HTML Error Diagnostic Tool
 * This will test each API endpoint and show you EXACTLY what HTML is being returned
 * 
 * Visit: https://magical.logozodev.com/backend/diagnose_html_error.php
 */

header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html>
<head>
    <title>API HTML Error Diagnostic</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Courier New', monospace; background: #1e1e1e; color: #d4d4d4; padding: 20px; }
        h1 { color: #4ec9b0; margin-bottom: 20px; }
        .endpoint { background: #252526; border: 1px solid #3e3e42; border-radius: 4px; padding: 15px; margin-bottom: 15px; }
        .endpoint h3 { color: #4ec9b0; margin-bottom: 10px; }
        .status { display: inline-block; padding: 4px 8px; border-radius: 3px; font-size: 12px; margin-right: 10px; }
        .pass { background: #4ec9b0; color: #1e1e1e; }
        .fail { background: #f48771; color: #fff; }
        .response-box { background: #1e1e1e; border: 1px solid #3e3e42; padding: 10px; margin-top: 10px; border-radius: 3px; max-height: 400px; overflow-y: auto; }
        .response-box pre { color: #ce9178; white-space: pre-wrap; word-wrap: break-word; font-size: 11px; }
        .error-extract { background: #3a1d1d; border-left: 3px solid #f48771; padding: 10px; margin-top: 10px; }
        .error-extract strong { color: #f48771; }
        .info { color: #569cd6; font-size: 12px; margin-top: 5px; }
    </style>
</head>
<body>
    <h1>🔍 API HTML Error Diagnostic</h1>
    <p style="color: #858585; margin-bottom: 20px;">Testing all API endpoints to identify which ones return HTML instead of JSON...</p>
    
<?php
$endpoints = [
    'dashboard.php' => ['method' => 'GET', 'name' => 'Dashboard'],
    'customers.php' => ['method' => 'GET', 'name' => 'Customers'],
    'staff.php' => ['method' => 'GET', 'name' => 'Staff'],
    'services.php' => ['method' => 'GET', 'name' => 'Services'],
    'appointments.php' => ['method' => 'GET', 'name' => 'Appointments'],
    'expenses.php' => ['method' => 'GET', 'name' => 'Expenses'],
    'transactions.php' => ['method' => 'GET', 'name' => 'Transactions'],
    'settings.php' => ['method' => 'GET', 'name' => 'Settings'],
    'auth.php?action=verify' => ['method' => 'GET', 'name' => 'Auth Verify']
];

$baseUrl = 'https://magical.logozodev.com/backend/api/';

foreach ($endpoints as $endpoint => $info) {
    $url = $baseUrl . $endpoint;
    
    echo "<div class='endpoint'>";
    echo "<h3>{$info['name']} ({$endpoint})</h3>";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Accept: application/json'
    ]);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $info['method']);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $contentType = curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
    $error = curl_error($ch);
    curl_close($ch);
    
    if ($error) {
        echo "<span class='status fail'>CURL ERROR</span>";
        echo "<div class='response-box'><pre>" . htmlspecialchars($error) . "</pre></div>";
    } else {
        $isJson = false;
        $isHtml = false;
        $errorMessage = null;
        
        if ($response) {
            $json = json_decode($response, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $isJson = true;
            } else {
                // Check for HTML/errors
                if (stripos($response, '<html') !== false || 
                    stripos($response, '<!DOCTYPE') !== false ||
                    stripos($response, 'Fatal error') !== false ||
                    stripos($response, 'Parse error') !== false ||
                    stripos($response, 'Warning:') !== false ||
                    stripos($response, 'Notice:') !== false ||
                    stripos($response, 'headers already sent') !== false) {
                    $isHtml = true;
                    
                    // Extract specific error
                    if (preg_match('/Fatal error:\s*([^<]+)/i', $response, $matches)) {
                        $errorMessage = 'FATAL ERROR: ' . trim($matches[1]);
                    } elseif (preg_match('/Parse error:\s*([^<]+)/i', $response, $matches)) {
                        $errorMessage = 'PARSE ERROR: ' . trim($matches[1]);
                    } elseif (preg_match('/Warning:\s*([^<]+)/i', $response, $matches)) {
                        $errorMessage = 'WARNING: ' . trim($matches[1]);
                    } elseif (preg_match('/headers already sent/i', $response)) {
                        $errorMessage = 'HEADERS ALREADY SENT: Check for whitespace/BOM before <?php';
                    } elseif (preg_match('/<title>([^<]+)<\/title>/i', $response, $matches)) {
                        $errorMessage = 'HTML PAGE: ' . trim($matches[1]);
                    }
                }
            }
        }
        
        if ($isJson) {
            echo "<span class='status pass'>✓ JSON</span>";
            echo "<div class='info'>HTTP {$httpCode} | {$contentType}</div>";
            echo "<div class='response-box'><pre>" . htmlspecialchars(substr(json_encode(json_decode($response), JSON_PRETTY_PRINT), 0, 500)) . "</pre></div>";
        } elseif ($isHtml) {
            echo "<span class='status fail'>✗ HTML</span>";
            echo "<div class='info'>HTTP {$httpCode} | {$contentType}</div>";
            
            if ($errorMessage) {
                echo "<div class='error-extract'><strong>ERROR DETECTED:</strong><br>" . htmlspecialchars($errorMessage) . "</div>";
            }
            
            echo "<div class='response-box'><pre>" . htmlspecialchars(substr($response, 0, 2000)) . "</pre></div>";
        } else {
            echo "<span class='status fail'>✗ UNKNOWN</span>";
            echo "<div class='info'>HTTP {$httpCode} | {$contentType}</div>";
            echo "<div class='response-box'><pre>" . htmlspecialchars(substr($response, 0, 500)) . "</pre></div>";
        }
    }
    
    echo "</div>";
}
?>

    <div style="margin-top: 30px; padding: 20px; background: #252526; border-radius: 4px;">
        <h3 style="color: #4ec9b0; margin-bottom: 10px;">📋 Next Steps:</h3>
        <ol style="color: #858585; line-height: 1.8;">
            <li>Check which endpoints show <span style="color: #f48771;">✗ HTML</span></li>
            <li>Look at the error message in the red box</li>
            <li>If you see "headers already sent" → Check for whitespace/BOM before <?php</li>
            <li>If you see "Fatal error" or "Parse error" → Check the PHP file for syntax errors</li>
            <li>Upload the updated API files to the server</li>
            <li>Make sure files are UTF-8 without BOM</li>
        </ol>
    </div>
</body>
</html>

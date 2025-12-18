<?php
/**
 * Test All API Endpoints - Check which ones return JSON vs HTML
 * 
 * Usage: Visit https://magical.logozodev.com/backend/test_endpoints.php
 */

header('Content-Type: application/json; charset=utf-8');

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

$results = [
    'timestamp' => date('Y-m-d H:i:s'),
    'base_url' => 'https://magical.logozodev.com/backend/api/',
    'tests' => []
];

foreach ($endpoints as $endpoint => $method) {
    $url = 'https://magical.logozodev.com/backend/api/' . $endpoint;
    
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
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $contentType = curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
    curl_close($ch);
    
    $isJson = false;
    $isHtml = false;
    $error = null;
    
    if ($response) {
        // Check if response is JSON
        $json = json_decode($response, true);
        if (json_last_error() === JSON_ERROR_NONE) {
            $isJson = true;
        } else {
            // Check if response is HTML
            if (stripos($response, '<html') !== false || 
                stripos($response, '<!DOCTYPE') !== false ||
                stripos($response, 'Fatal error') !== false ||
                stripos($response, 'Parse error') !== false ||
                stripos($response, 'Warning:') !== false) {
                $isHtml = true;
                // Extract error message
                if (preg_match('/<title>(.*?)<\/title>/i', $response, $matches)) {
                    $error = $matches[1];
                } elseif (preg_match('/Fatal error: (.*?) in/i', $response, $matches)) {
                    $error = 'Fatal error: ' . substr($matches[1], 0, 100);
                } elseif (preg_match('/Parse error: (.*?) in/i', $response, $matches)) {
                    $error = 'Parse error: ' . substr($matches[1], 0, 100);
                } else {
                    $error = 'HTML response (first 200 chars): ' . substr(strip_tags($response), 0, 200);
                }
            }
        }
    }
    
    $results['tests'][$endpoint] = [
        'status' => $isJson ? 'PASS' : ($isHtml ? 'FAIL' : 'UNKNOWN'),
        'http_code' => $httpCode,
        'content_type' => $contentType,
        'is_json' => $isJson,
        'is_html' => $isHtml,
        'error' => $error,
        'response_preview' => $response ? substr($response, 0, 200) : 'No response'
    ];
}

echo json_encode($results, JSON_PRETTY_PRINT);
?>

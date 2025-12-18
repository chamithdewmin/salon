<?php
/**
 * Global JSON Response Helper
 * Ensures all API responses are valid JSON, even on errors
 */

// Prevent any output before JSON
if (!ob_get_level()) {
    ob_start();
}

/**
 * Send JSON response
 * @param bool $success
 * @param mixed $data
 * @param string $message
 * @param int $httpCode
 */
function sendJsonResponse($success, $data = null, $message = '', $httpCode = 200) {
    // Clear any previous output
    ob_clean();
    
    // Set headers
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code($httpCode);
    }
    
    $response = ['success' => $success];
    
    if ($message) {
        $response['message'] = $message;
    }
    
    if ($data !== null) {
        $response['data'] = $data;
    }
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit();
}

/**
 * Send JSON success response
 */
function sendJsonSuccess($data = null, $message = 'Success', $httpCode = 200) {
    sendJsonResponse(true, $data, $message, $httpCode);
}

/**
 * Send JSON error response
 */
function sendJsonError($message = 'An error occurred', $httpCode = 500, $data = null) {
    sendJsonResponse(false, $data, $message, $httpCode);
}

/**
 * Handle exceptions and return JSON
 */
function handleExceptionAsJson($exception) {
    ob_clean();
    
    // Log error for debugging (but don't expose to client)
    error_log("API Error: " . $exception->getMessage() . " in " . $exception->getFile() . " on line " . $exception->getLine());
    
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    
    http_response_code(500);
    
    // In production, don't expose error details
    $errorMessage = 'Server error occurred';
    
    // In development, you might want to show more details
    // $errorMessage = $exception->getMessage();
    
    echo json_encode([
        'success' => false,
        'message' => $errorMessage
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

/**
 * Set up error handlers to always return JSON
 */
function setupJsonErrorHandlers() {
    // Suppress error display
    ini_set('display_errors', 0);
    ini_set('display_startup_errors', 0);
    error_reporting(E_ALL);
    ini_set('log_errors', 1);
    
    // Set error handler
    set_error_handler(function($errno, $errstr, $errfile, $errline) {
        // Don't handle errors if they're suppressed with @
        if (!(error_reporting() & $errno)) {
            return false;
        }
        
        ob_clean();
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
        }
        http_response_code(500);
        
        error_log("PHP Error [$errno]: $errstr in $errfile on line $errline");
        
        echo json_encode([
            'success' => false,
            'message' => 'Server error occurred'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    });
    
    // Set exception handler
    set_exception_handler('handleExceptionAsJson');
}
?>

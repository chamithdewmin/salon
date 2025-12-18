<?php
/**
 * Global Bootstrap for All API Files
 * Ensures JSON-only responses, even on fatal errors
 */

// Start output buffering IMMEDIATELY (before any output)
if (!ob_get_level()) {
    ob_start();
}

// Suppress ALL error display - log only
ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
error_reporting(E_ALL);
ini_set('log_errors', 1);

// Set error handler to catch ALL errors and return JSON
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    // Don't handle errors if they're suppressed with @
    if (!(error_reporting() & $errno)) {
        return false;
    }
    
    ob_clean();
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
        header('Access-Control-Allow-Origin: https://magical.logozodev.com');
        header('Access-Control-Allow-Credentials: true');
    }
    http_response_code(500);
    
    error_log("PHP Error [$errno]: $errstr in $errfile on line $errline");
    
    echo json_encode([
        'success' => false,
        'message' => 'Server error occurred'
    ], JSON_UNESCAPED_UNICODE);
    exit();
}, E_ALL);

// Set exception handler
set_exception_handler(function($exception) {
    ob_clean();
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
        header('Access-Control-Allow-Origin: https://magical.logozodev.com');
        header('Access-Control-Allow-Credentials: true');
    }
    http_response_code(500);
    
    error_log("Uncaught Exception: " . $exception->getMessage() . " in " . $exception->getFile() . " on line " . $exception->getLine());
    
    echo json_encode([
        'success' => false,
        'message' => 'Server error occurred'
    ], JSON_UNESCAPED_UNICODE);
    exit();
});

// Set fatal error handler (for PHP 7+)
register_shutdown_function(function() {
    $error = error_get_last();
    if ($error !== NULL && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR])) {
        ob_clean();
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
            header('Access-Control-Allow-Origin: https://magical.logozodev.com');
            header('Access-Control-Allow-Credentials: true');
        }
        http_response_code(500);
        
        error_log("Fatal Error: " . $error['message'] . " in " . $error['file'] . " on line " . $error['line']);
        
        echo json_encode([
            'success' => false,
            'message' => 'Server error occurred'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }
});

// Set CORS headers (if not already sent)
if (!headers_sent()) {
    header('Access-Control-Allow-Origin: https://magical.logozodev.com');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    header('Access-Control-Allow-Credentials: true');
    header('Content-Type: application/json; charset=utf-8');
}

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    ob_clean();
    http_response_code(200);
    exit();
}

// Start session if needed (for auth endpoints)
// Note: Only auth.php uses sessions, but it's safe to call session_start() multiple times
if (session_status() === PHP_SESSION_NONE) {
    @session_start();
}
?>

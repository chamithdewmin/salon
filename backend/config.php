<?php
// Start output buffering to prevent any output before JSON
if (!ob_get_level()) {
    ob_start();
}

// Set error handler to catch all errors
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    // Log error but don't output it
    error_log("PHP Error [$errno]: $errstr in $errfile on line $errline");
    return true; // Suppress default error handler
});

// Set exception handler
set_exception_handler(function($exception) {
    ob_clean();
    error_log("Uncaught Exception: " . $exception->getMessage());
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'message' => 'Server error']);
    exit();
});

// Database Configuration for Hostinger
define('DB_HOST', 'srv1099.hstgr.io'); // Usually localhost for Hostinger
define('DB_NAME', 'u897936987_magical'); // Your Hostinger database name
define('DB_USER', 'u897936987_salonmagic'); // Your Hostinger database username
define('DB_PASS', 'Salon-magical@#!132'); // Your Hostinger database password
define('DB_CHARSET', 'utf8mb4');

// Application Configuration
define('APP_NAME', 'Salon Management System');
define('APP_URL', 'https://magical.logozodev.com/'); // Replace with your actual domain
define('TIMEZONE', 'Asia/Colombo');

// JWT Secret Key (Change this to a random string)
define('JWT_SECRET', 'magical-salon-2024-secure-key-7x9k2m5p8q1w4e6r3t0y7u2i5o8p1a4s7d0f3g6h9j2k5l8z1x4c7v0b3n6m9');

// Set timezone
date_default_timezone_set(TIMEZONE);

// Error reporting (disable in production)
error_reporting(E_ALL);
ini_set('display_errors', 0); // Set to 0 in production
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/logs/error.log');

// Create logs directory if it doesn't exist
if (!file_exists(__DIR__ . '/logs')) {
    @mkdir(__DIR__ . '/logs', 0755, true);
}

// CORS Configuration - Allow credentials (only set if not already sent)
if (!headers_sent()) {
    header('Access-Control-Allow-Origin: https://magical.logozodev.com');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    header('Access-Control-Allow-Credentials: true');
    header('Content-Type: application/json; charset=utf-8');
}

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    ob_end_clean(); // Clear any output
    http_response_code(200);
    exit();
}

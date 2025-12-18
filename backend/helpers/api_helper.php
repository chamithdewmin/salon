<?php
// API Helper Functions

/**
 * Ensure JSON response - clears output buffer and sets headers
 */
function ensureJsonResponse() {
    ob_clean(); // Clear any output
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
}

/**
 * Send JSON error response
 */
function sendJsonError($message, $code = 500) {
    ensureJsonResponse();
    http_response_code($code);
    echo json_encode(['success' => false, 'message' => $message]);
    exit();
}

/**
 * Send JSON success response
 */
function sendJsonSuccess($data = null, $message = null) {
    ensureJsonResponse();
    $response = ['success' => true];
    if ($message) {
        $response['message'] = $message;
    }
    if ($data !== null) {
        $response['data'] = $data;
    }
    echo json_encode($response);
    exit();
}


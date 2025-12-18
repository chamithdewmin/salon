<?php
// Authentication Helper Functions

function requireAuth() {
    // Start session if not already started
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    
    if (!isset($_SESSION['user_id'])) {
        ob_clean(); // Clear any output before JSON
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        exit();
    }
    return $_SESSION;
}

function requireAdmin() {
    $session = requireAuth();
    if ($session['role'] !== 'admin') {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Admin access required']);
        exit();
    }
    return $session;
}

function getCurrentUserId() {
    session_start();
    return $_SESSION['user_id'] ?? null;
}

function getCurrentUserRole() {
    session_start();
    return $_SESSION['role'] ?? null;
}

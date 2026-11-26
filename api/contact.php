<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/helpers.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_response(['error' => 'Method not allowed'], 405);
}

$body = read_json_body();
$name = trim((string)($body['name'] ?? ''));
$email = trim((string)($body['email'] ?? ''));
$topic = trim((string)($body['topic'] ?? 'General'));
$message = trim((string)($body['message'] ?? ''));

if (mb_strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($message) < 15) {
    json_response(['error' => 'Please enter a valid name, email, and message (at least 15 characters).'], 422);
}

$pdo = get_db();
$stmt = $pdo->prepare('INSERT INTO contact_messages (name, email, topic, message) VALUES (?, ?, ?, ?)');
$stmt->execute([$name, $email, $topic, $message]);

json_response([
    'ok'      => true,
    'message' => 'Thank you! Your message has been saved to our database and our editorial desk will respond shortly.',
], 201);

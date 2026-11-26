<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/helpers.php';

$user = require_auth();
$pdo = get_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    json_response(['user' => $user]);
}

if ($method === 'POST') {
    $body = read_json_body();
    $name = trim((string)($body['name'] ?? $user['name']));
    $genre = trim((string)($body['favoriteGenre'] ?? $user['favoriteGenre']));
    $bio = mb_substr(trim((string)($body['bio'] ?? '')), 0, 280);

    if (mb_strlen($name) < 2) {
        json_response(['error' => 'Display name must be at least 2 characters.'], 422);
    }

    $stmt = $pdo->prepare('UPDATE users SET name = ?, favorite_genre = ?, bio = ? WHERE id = ?');
    $stmt->execute([$name, $genre, $bio, $user['id']]);

    $updated = [
        ...$user,
        'name'          => $name,
        'favoriteGenre' => $genre,
        'bio'           => $bio,
    ];
    $_SESSION['user'] = $updated;
    json_response(['user' => $updated]);
}

json_response(['error' => 'Method not allowed'], 405);

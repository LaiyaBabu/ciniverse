<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/helpers.php';

$user = require_auth();
$pdo = get_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $stmt = $pdo->prepare("
      SELECT m.slug AS movieSlug, w.status, w.user_rating AS userRating, DATE(w.added_at) AS addedAt
      FROM watchlist w
      INNER JOIN movies m ON m.id = w.movie_id
      WHERE w.user_id = ?
      ORDER BY w.updated_at DESC
    ");
    $stmt->execute([$user['id']]);
    $items = $stmt->fetchAll();
    foreach ($items as &$item) {
        $item['userRating'] = $item['userRating'] !== null ? (int)$item['userRating'] : null;
    }
    json_response(['items' => $items]);
}

$body = read_json_body();
$slug = trim((string)($body['movieSlug'] ?? ''));
$mStmt = $pdo->prepare('SELECT id FROM movies WHERE slug = ? LIMIT 1');
$mStmt->execute([$slug]);
$movieId = $mStmt->fetchColumn();
if (!$movieId) {
    json_response(['error' => 'Film not found.'], 404);
}

if ($method === 'DELETE') {
    $del = $pdo->prepare('DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?');
    $del->execute([$user['id'], $movieId]);
    json_response(['ok' => true]);
}

if ($method === 'POST') {
    $action = $body['action'] ?? 'add';
    if ($action === 'status') {
        $status = ($body['status'] ?? 'to_watch') === 'watched' ? 'watched' : 'to_watch';
        $stmt = $pdo->prepare('UPDATE watchlist SET status = ? WHERE user_id = ? AND movie_id = ?');
        $stmt->execute([$status, $user['id'], $movieId]);
    } elseif ($action === 'rate') {
        $rating = max(1, min(10, (int)($body['rating'] ?? 8)));
        $stmt = $pdo->prepare(
            'INSERT INTO watchlist (user_id, movie_id, status, user_rating) VALUES (?, ?, "watched", ?)
             ON DUPLICATE KEY UPDATE user_rating = VALUES(user_rating)'
        );
        $stmt->execute([$user['id'], $movieId, $rating]);
    } else {
        $stmt = $pdo->prepare(
            'INSERT IGNORE INTO watchlist (user_id, movie_id, status) VALUES (?, ?, "to_watch")'
        );
        $stmt->execute([$user['id'], $movieId]);
    }
    json_response(['ok' => true]);
}

json_response(['error' => 'Method not allowed'], 405);

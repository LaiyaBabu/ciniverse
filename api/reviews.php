<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/helpers.php';

start_cineverse_session();
$pdo = get_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? '';

if ($method === 'GET') {
    $movieSlug = trim((string)($_GET['movieSlug'] ?? ''));
    $q = trim((string)($_GET['q'] ?? ''));
    $minRating = (int)($_GET['minRating'] ?? 0);
    $sort = trim((string)($_GET['sort'] ?? 'newest'));

    $sql = "
      SELECT
        r.id, m.slug AS movieSlug, r.author_name AS author,
        COALESCE(u.username, LOWER(REPLACE(r.author_name, ' ', '_'))) AS username,
        r.rating, r.title, r.body, r.is_spoiler AS isSpoiler,
        r.helpful_count AS helpful, r.created_at AS date
      FROM reviews r
      INNER JOIN movies m ON m.id = r.movie_id
      LEFT JOIN users u ON u.id = r.user_id
      WHERE 1=1
    ";
    $params = [];

    if ($movieSlug !== '') {
        $sql .= " AND m.slug = ?";
        $params[] = $movieSlug;
    }
    if ($q !== '') {
        $sql .= " AND (r.title LIKE ? OR r.body LIKE ? OR r.author_name LIKE ? OR m.title LIKE ?)";
        $like = '%' . $q . '%';
        array_push($params, $like, $like, $like, $like);
    }
    if ($minRating > 0) {
        $sql .= " AND r.rating >= ?";
        $params[] = $minRating;
    }

    $orderMap = [
        'newest'  => 'r.created_at DESC, r.id DESC',
        'helpful' => 'r.helpful_count DESC, r.id DESC',
        'highest' => 'r.rating DESC, r.id DESC',
    ];
    $orderBy = $orderMap[$sort] ?? $orderMap['newest'];
    $sql .= " ORDER BY {$orderBy}";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    foreach ($rows as &$r) {
        $r['id'] = (int)$r['id'];
        $r['rating'] = (int)$r['rating'];
        $r['helpful'] = (int)$r['helpful'];
        $r['isSpoiler'] = (bool)$r['isSpoiler'];
    }
    json_response(['reviews' => $rows]);
}

$body = read_json_body();

if ($method === 'POST' && $action === 'helpful') {
    $reviewId = (int)($body['reviewId'] ?? 0);
    if ($reviewId <= 0) {
        json_response(['error' => 'Invalid review ID'], 422);
    }
    $voterToken = session_id() ?: ($_SERVER['REMOTE_ADDR'] ?? 'anon');
    $check = $pdo->prepare('INSERT IGNORE INTO review_helpful_votes (review_id, voter_token) VALUES (?, ?)');
    $check->execute([$reviewId, $voterToken]);
    if ($check->rowCount() > 0) {
        $upd = $pdo->prepare('UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = ?');
        $upd->execute([$reviewId]);
    }
    $cnt = $pdo->prepare('SELECT helpful_count FROM reviews WHERE id = ?');
    $cnt->execute([$reviewId]);
    json_response(['helpful' => (int)$cnt->fetchColumn()]);
}

if ($method === 'POST') {
    $movieSlug = trim((string)($body['movieSlug'] ?? ''));
    $author = trim((string)($body['author'] ?? ''));
    $rating = (int)($body['rating'] ?? 0);
    $title = trim((string)($body['title'] ?? ''));
    $text = trim((string)($body['body'] ?? ''));
    $isSpoiler = !empty($body['isSpoiler']) ? 1 : 0;

    if ($movieSlug === '' || mb_strlen($author) < 2 || $rating < 1 || $rating > 10 || mb_strlen($title) < 4 || mb_strlen($text) < 30) {
        json_response(['error' => 'Please complete all required review fields validly.'], 422);
    }

    $mStmt = $pdo->prepare('SELECT id FROM movies WHERE slug = ? LIMIT 1');
    $mStmt->execute([$movieSlug]);
    $movieId = $mStmt->fetchColumn();
    if (!$movieId) {
        json_response(['error' => 'Film not found.'], 404);
    }

    $user = current_user();
    $today = date('Y-m-d');
    $ins = $pdo->prepare(
        'INSERT INTO reviews (movie_id, user_id, author_name, rating, title, body, is_spoiler, helpful_count, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)'
    );
    $ins->execute([$movieId, $user['id'] ?? null, $author, $rating, $title, $text, $isSpoiler, $today]);

    json_response([
        'review' => [
            'id'        => (int)$pdo->lastInsertId(),
            'movieSlug' => $movieSlug,
            'author'    => $author,
            'username'  => $user['username'] ?? strtolower(preg_replace('/[^a-z0-9]+/i', '_', $author)),
            'rating'    => $rating,
            'title'     => $title,
            'body'      => $text,
            'isSpoiler' => (bool)$isSpoiler,
            'helpful'   => 0,
            'date'      => $today,
        ]
    ], 201);
}

json_response(['error' => 'Method not allowed'], 405);

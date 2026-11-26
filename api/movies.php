<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/helpers.php';

$pdo = get_db();

$q = trim((string)($_GET['q'] ?? ''));
$genre = trim((string)($_GET['genre'] ?? ''));
$year = trim((string)($_GET['year'] ?? ''));
$language = trim((string)($_GET['language'] ?? ''));
$minRating = (float)($_GET['minRating'] ?? 0);
$sort = trim((string)($_GET['sort'] ?? 'highest'));

$sql = "
  SELECT
    m.id, m.slug, m.title, m.release_year AS year, m.genre, m.language,
    m.runtime_minutes AS runtime, m.director, m.cast_list AS cast,
    m.country, m.cinematography, m.score_composer AS scoreComposer,
    m.poster_path AS poster, m.synopsis,
    m.is_trending AS trending, m.is_featured AS featured,
    COALESCE(ROUND(AVG(r.rating), 1), m.base_rating) AS rating,
    COUNT(r.id) AS reviewCount
  FROM movies m
  LEFT JOIN reviews r ON r.movie_id = m.id
  WHERE 1=1
";

$params = [];

if ($q !== '') {
    $sql .= " AND (m.title LIKE ? OR m.director LIKE ? OR m.genre LIKE ? OR m.language LIKE ?)";
    $like = '%' . $q . '%';
    array_push($params, $like, $like, $like, $like);
}
if ($genre !== '') {
    $sql .= " AND m.genre = ?";
    $params[] = $genre;
}
if ($language !== '') {
    $sql .= " AND m.language = ?";
    $params[] = $language;
}
if ($year === 'classic') {
    $sql .= " AND m.release_year <= 2021";
} elseif ($year !== '' && ctype_digit($year)) {
    $sql .= " AND m.release_year = ?";
    $params[] = (int)$year;
}

$sql .= " GROUP BY m.id";

if ($minRating > 0) {
    $sql .= " HAVING rating >= ?";
    $params[] = $minRating;
}

$orderMap = [
    'highest'       => 'rating DESC, m.release_year DESC',
    'newest'        => 'm.release_year DESC, rating DESC',
    'alpha'         => 'm.title ASC',
    'most_reviewed' => 'reviewCount DESC, rating DESC',
];
$orderBy = $orderMap[$sort] ?? $orderMap['highest'];
$sql .= " ORDER BY {$orderBy}";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll();

foreach ($rows as &$row) {
    $row['id'] = (int)$row['id'];
    $row['year'] = (int)$row['year'];
    $row['runtime'] = (int)$row['runtime'];
    $row['rating'] = (float)$row['rating'];
    $row['reviewCount'] = (int)$row['reviewCount'];
    $row['trending'] = (bool)$row['trending'];
    $row['featured'] = (bool)$row['featured'];
}

json_response(['movies' => $rows]);

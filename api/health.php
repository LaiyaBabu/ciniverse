<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/helpers.php';

try {
    $pdo = get_db();
    $pdo->query('SELECT 1');
    json_response([
        'ok'  => true,
        'db'  => true,
        'php' => PHP_VERSION,
    ]);
} catch (Throwable $e) {
    json_response([
        'ok'    => false,
        'db'    => false,
        'error' => 'Database unavailable',
    ], 503);
}

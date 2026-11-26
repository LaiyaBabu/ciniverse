<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/helpers.php';

start_cineverse_session();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? '';

if ($method === 'GET') {
    json_response(['user' => current_user()]);
}

$pdo = get_db();
$body = read_json_body();

if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    json_response(['ok' => true]);
}

if ($action === 'register') {
    $name = trim((string)($body['name'] ?? ''));
    $username = trim((string)($body['username'] ?? ''));
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $genre = trim((string)($body['favoriteGenre'] ?? 'Drama'));
    $password = (string)($body['password'] ?? '');

    if (mb_strlen($name) < 2) {
        json_response(['error' => 'Full name must be at least 2 characters.'], 422);
    }
    if (!preg_match('/^[a-zA-Z0-9_]{3,20}$/', $username)) {
        json_response(['error' => 'Username must be 3–20 letters, numbers, or underscores.'], 422);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['error' => 'Valid email address required.'], 422);
    }
    if (strlen($password) < 6) {
        json_response(['error' => 'Password must be at least 6 characters.'], 422);
    }

    $exists = $pdo->prepare('SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1');
    $exists->execute([$email, $username]);
    if ($exists->fetch()) {
        json_response(['error' => 'An account with that email or username already exists.'], 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare(
        'INSERT INTO users (name, username, email, password_hash, favorite_genre, bio) VALUES (?, ?, ?, ?, ?, ?)'
    );
    $bio = 'New CINEVERSE member exploring unforgettable stories.';
    $stmt->execute([$name, $username, $email, $hash, $genre, $bio]);

    $user = [
        'id'            => (int)$pdo->lastInsertId(),
        'name'          => $name,
        'username'      => $username,
        'email'         => $email,
        'favoriteGenre' => $genre,
        'bio'           => $bio,
    ];
    $_SESSION['user'] = $user;
    json_response(['user' => $user], 201);
}

if ($action === 'login') {
    $identifier = strtolower(trim((string)($body['identifier'] ?? '')));
    $password = (string)($body['password'] ?? '');

    $stmt = $pdo->prepare('SELECT * FROM users WHERE LOWER(email) = ? OR LOWER(username) = ? LIMIT 1');
    $stmt->execute([$identifier, $identifier]);
    $row = $stmt->fetch();

    if (!$row) {
        json_response(['error' => 'Invalid email/username or password.'], 401);
    }

    $valid = false;
    if ($row['password_hash'] === '' && $password === 'demo1234') {
        // First-time upgrade of seeded demo account to a real bcrypt hash
        $newHash = password_hash('demo1234', PASSWORD_DEFAULT);
        $upd = $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
        $upd->execute([$newHash, $row['id']]);
        $valid = true;
    } elseif ($row['password_hash'] !== '' && password_verify($password, $row['password_hash'])) {
        $valid = true;
    }

    if (!$valid) {
        json_response(['error' => 'Invalid email/username or password.'], 401);
    }

    $user = [
        'id'            => (int)$row['id'],
        'name'          => $row['name'],
        'username'      => $row['username'],
        'email'         => $row['email'],
        'favoriteGenre' => $row['favorite_genre'],
        'bio'           => $row['bio'],
    ];
    $_SESSION['user'] = $user;
    json_response(['user' => $user]);
}

json_response(['error' => 'Unknown action'], 400);

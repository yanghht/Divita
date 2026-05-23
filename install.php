<?php
// ===========================
// УСТАНОВКА — ДивитоТранс
// Запусти этот файл ОДИН РАЗ для инициализации БД
// После установки УДАЛИ или переименуй этот файл!
// ===========================

require_once 'config.php';

// ← Укажи желаемый пароль администратора здесь перед запуском
$adminPassword = 'divito2024';

try {
    $pdo = new PDO(
        "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
        DB_USER,
        DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    // Таблица заявок
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS requests (
            id          INT AUTO_INCREMENT PRIMARY KEY,
            name        VARCHAR(255) NOT NULL,
            phone       VARCHAR(50)  NOT NULL,
            email       VARCHAR(255),
            company     VARCHAR(255),
            from_city   VARCHAR(255) NOT NULL,
            to_city     VARCHAR(255) NOT NULL,
            weight      VARCHAR(50),
            volume      VARCHAR(50),
            ship_date   VARCHAR(50),
            description TEXT,
            status      ENUM('new','process','done') DEFAULT 'new',
            created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // Таблица настроек (для хранения хэша пароля и других параметров)
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS settings (
            `key`   VARCHAR(64) PRIMARY KEY,
            `value` TEXT NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // Сохраняем хэш пароля администратора (bcrypt)
    $hash = password_hash($adminPassword, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("
        INSERT INTO settings (`key`, `value`)
        VALUES ('admin_hash', ?)
        ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)
    ");
    $stmt->execute([$hash]);

    echo json_encode([
        'success' => true,
        'message' => 'База данных готова! Таблицы созданы, пароль администратора установлен. Удали файл install.php!'
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Ошибка: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
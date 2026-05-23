<?php
// ===========================
// API — ДивитоТранс
// ===========================

require_once 'config.php';

// Заголовки CORS
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (ALLOWED_ORIGIN === '*') {
    header('Access-Control-Allow-Origin: *');
} elseif ($origin === ALLOWED_ORIGIN) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// ===========================
// УТИЛИТЫ
// ===========================
function getDB() {
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
            DB_USER, DB_PASS,
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
            ]
        );
    }
    return $pdo;
}

function respond($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function getInput() {
    $raw = file_get_contents('php://input');
    return json_decode($raw, true) ?? $_POST;
}

function getAdminHash() {
    try {
        $db = getDB();
        $stmt = $db->prepare("SELECT `value` FROM settings WHERE `key` = 'admin_hash'");
        $stmt->execute();
        $row = $stmt->fetch();
        return $row ? $row['value'] : null;
    } catch (PDOException $e) {
        return null;
    }
}

session_start();

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// ===========================
// РОУТИНГ
// ===========================
switch ($action) {

    // --- Отправить заявку (публичный) ---
    case 'submit':
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        $data = getInput();

        $name  = trim($data['name']  ?? '');
        $phone = trim($data['phone'] ?? '');
        $from  = trim($data['from']  ?? '');
        $to    = trim($data['to']    ?? '');

        if (!$name || !$phone || !$from || !$to) {
            respond(['success' => false, 'message' => 'Заполните обязательные поля: имя, телефон, откуда, куда'], 400);
        }

        try {
            $db = getDB();
            $stmt = $db->prepare("
                INSERT INTO requests
                    (name, phone, email, company, from_city, to_city, weight, volume, ship_date, description)
                VALUES
                    (:name, :phone, :email, :company, :from_city, :to_city, :weight, :volume, :ship_date, :description)
            ");
            $stmt->execute([
                ':name'        => $name,
                ':phone'       => $phone,
                ':email'       => trim($data['email']   ?? ''),
                ':company'     => trim($data['company'] ?? ''),
                ':from_city'   => $from,
                ':to_city'     => $to,
                ':weight'      => trim($data['weight']  ?? ''),
                ':volume'      => trim($data['volume']  ?? ''),
                ':ship_date'   => trim($data['date']    ?? ''),
                ':description' => trim($data['desc']    ?? ''),
            ]);
            respond(['success' => true, 'id' => (int)$db->lastInsertId()]);
        } catch (PDOException $e) {
            respond(['success' => false, 'message' => 'Ошибка базы данных'], 500);
        }
        break;

    // --- Отследить заявку по номеру (публичный, только безопасные поля) ---
    case 'track':
        $id = intval($_GET['id'] ?? 0);
        if (!$id) {
            respond(['success' => false, 'message' => 'Укажите номер заявки'], 400);
        }
        try {
            $db = getDB();
            $stmt = $db->prepare("
                SELECT id, name, from_city, to_city, ship_date, status, created_at
                FROM requests WHERE id = ?
            ");
            $stmt->execute([$id]);
            $row = $stmt->fetch();
            if ($row) {
                // Скрываем фамилию для приватности — оставляем имя и первую букву
                $parts = explode(' ', trim($row['name']));
                if (count($parts) > 1) {
                    $row['name'] = $parts[0] . ' ' . mb_substr($parts[1], 0, 1) . '.';
                }
                respond(['success' => true, 'data' => $row]);
            } else {
                respond(['success' => false, 'message' => 'Заявка с таким номером не найдена'], 404);
            }
        } catch (PDOException $e) {
            respond(['success' => false, 'message' => 'Ошибка базы данных'], 500);
        }
        break;

    // --- Логин в админку ---
    case 'login':
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        $data = getInput();
        $pass = $data['password'] ?? '';

        if (!$pass) {
            respond(['success' => false, 'message' => 'Введите пароль'], 400);
        }

        $hash = getAdminHash();
        if (!$hash) {
            respond(['success' => false, 'message' => 'Пароль администратора не установлен. Запустите install.php'], 500);
        }

        if (password_verify($pass, $hash)) {
            $_SESSION['admin'] = true;
            $_SESSION['admin_ua'] = $_SERVER['HTTP_USER_AGENT'] ?? '';
            respond(['success' => true]);
        } else {
            respond(['success' => false, 'message' => 'Неверный пароль'], 401);
        }
        break;

    // --- Проверить авторизацию ---
    case 'check':
        respond(['authorized' => !empty($_SESSION['admin'])]);
        break;

    // --- Выход ---
    case 'logout':
        $_SESSION = [];
        session_destroy();
        respond(['success' => true]);
        break;

    // --- Список заявок (только админ) ---
    case 'list':
        if (empty($_SESSION['admin'])) respond(['error' => 'Unauthorized'], 401);
        try {
            $db = getDB();
            $status = $_GET['status'] ?? '';
            if ($status && in_array($status, ['new', 'process', 'done'])) {
                $stmt = $db->prepare("SELECT * FROM requests WHERE status = ? ORDER BY created_at DESC");
                $stmt->execute([$status]);
            } else {
                $stmt = $db->query("SELECT * FROM requests ORDER BY created_at DESC");
            }
            $rows = $stmt->fetchAll();
            respond(['success' => true, 'data' => $rows, 'total' => count($rows)]);
        } catch (PDOException $e) {
            respond(['success' => false, 'message' => 'Ошибка базы данных'], 500);
        }
        break;

    // --- Обновить статус (только админ) ---
    case 'update':
        if (empty($_SESSION['admin'])) respond(['error' => 'Unauthorized'], 401);
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        $data = getInput();
        $id     = intval($data['id'] ?? 0);
        $status = $data['status'] ?? '';
        if (!$id || !in_array($status, ['new', 'process', 'done'])) {
            respond(['success' => false, 'message' => 'Неверные данные'], 400);
        }
        try {
            $db = getDB();
            $stmt = $db->prepare("UPDATE requests SET status = ? WHERE id = ?");
            $stmt->execute([$status, $id]);
            respond(['success' => true]);
        } catch (PDOException $e) {
            respond(['success' => false, 'message' => 'Ошибка базы данных'], 500);
        }
        break;

    // --- Удалить заявку (только админ) ---
    case 'delete':
        if (empty($_SESSION['admin'])) respond(['error' => 'Unauthorized'], 401);
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        $data = getInput();
        $id = intval($data['id'] ?? 0);
        if (!$id) respond(['success' => false, 'message' => 'Не указан ID'], 400);
        try {
            $db = getDB();
            $stmt = $db->prepare("DELETE FROM requests WHERE id = ?");
            $stmt->execute([$id]);
            respond(['success' => true]);
        } catch (PDOException $e) {
            respond(['success' => false, 'message' => 'Ошибка базы данных'], 500);
        }
        break;

    // --- Удалить все (только админ) ---
    case 'clear':
        if (empty($_SESSION['admin'])) respond(['error' => 'Unauthorized'], 401);
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        try {
            $db = getDB();
            $db->exec("DELETE FROM requests");
            respond(['success' => true]);
        } catch (PDOException $e) {
            respond(['success' => false, 'message' => 'Ошибка базы данных'], 500);
        }
        break;

    default:
        respond(['error' => 'Unknown action'], 404);
}
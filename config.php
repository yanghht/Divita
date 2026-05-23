<?php
// ===========================
// КОНФИГУРАЦИЯ — ДивитоТранс
// ===========================

// Подключение к БД — замени на данные своего хостинга
define('DB_HOST', 'localhost');
define('DB_NAME', 'divitotrans');
define('DB_USER', 'root');
define('DB_PASS', '');

// CORS — в продакшне замени '*' на свой домен:
// define('ALLOWED_ORIGIN', 'https://divitotrans.ru');
define('ALLOWED_ORIGIN', '*');

// Примечание: пароль администратора хранится в таблице settings в виде bcrypt-хэша.
// Для установки пароля запусти install.php один раз.
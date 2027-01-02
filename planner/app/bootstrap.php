<?php
declare(strict_types=1);

define('ROOT', dirname(__DIR__));
spl_autoload_register(function (string $c): void {
    $f = ROOT . '/app/' . $c . '.php';
    if (preg_match('/^[A-Za-z]+$/', $c) && is_file($f)) require $f;
});
require ROOT . '/app/helpers.php';
mb_internal_encoding('UTF-8');
date_default_timezone_set('Europe/Istanbul');
error_reporting(E_ALL);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

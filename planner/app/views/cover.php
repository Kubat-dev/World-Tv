<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0e0b08">
<title><?= e($title) ?> · <?= e(cfg('app.name', 'Planner')) ?></title>
<link rel="icon" href="<?= asset('icon.svg') ?>">
<link rel="manifest" href="<?= url('/manifest.webmanifest') ?>">
<link rel="stylesheet" href="<?= asset('app.css') ?>">
</head>
<body class="cover">
<div class="cover-art"><p class="cover-year"><?= date('Y') ?></p><p class="cover-word">Planner</p></div>
<main class="cover-main">
<?php if (session_status() === PHP_SESSION_ACTIVE && $f = flash()): ?><p class="notice <?= $f[1] ?>" role="status"><?= e($f[0]) ?></p><?php endif ?>
<?= $content ?>
</main>
</body>
</html>

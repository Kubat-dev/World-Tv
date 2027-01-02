<?php $i = fn(string $n, string $l, string $a = '') => '<label class="field"><span>' . $l . '</span><input name="' . $n . '" value="' . e($v[$n] ?? '') . '" ' . $a . '></label>'; ?>
<?php if ($manual !== null): ?>
<h1>Son bir adım</h1><p>Veritabanı hazır, ama <code>config/</code> klasörüne yazılamadı. Aşağıdakini <code>config/config.php</code> olarak kaydet, sonra sayfayı yenile.</p>
<textarea class="code" rows="24" readonly><?= e($manual) ?></textarea>
<?php else: ?>
<form method="post" class="auth wide">
<h1>Kurulum</h1><p>Boş bir MariaDB veritabanı oluştur ve bilgilerini gir. Tablolar kendiliğinden kurulur.</p>
<?php if ($error): ?><p class="notice err" role="alert"><?= e($error) ?></p><?php endif ?>
<?= csrf_field() ?>
<div class="two"><?= $i('host', 'Veritabanı sunucusu', 'required') . $i('port', 'Port', 'required inputmode="numeric"') . $i('dbname', 'Veritabanı adı', 'required') . $i('dbuser', 'Veritabanı kullanıcısı', 'required') ?></div>
<label class="field"><span>Veritabanı şifresi</span><input type="password" name="dbpass" autocomplete="off"></label>
<?= $i('url', 'Site adresi', 'required type="url"') ?>
<h2>Yönetici hesabı</h2>
<div class="two"><?= $i('name', 'Adın', 'required') . $i('email', 'E-posta', 'required type="email"') ?></div>
<label class="field"><span>Şifre</span><input type="password" name="password" required minlength="10" autocomplete="new-password"><small>En az 10 karakter</small></label>
<button class="btn light">Kur</button>
</form>
<?php endif ?>

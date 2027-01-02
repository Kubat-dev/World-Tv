<?php
$pw = fn(string $l, string $ac, string $hint = '') => '<label class="field"><span>' . $l . '</span><input type="password" name="password" required autocomplete="' . $ac . '"' . ($ac === 'new-password' ? ' minlength="10" maxlength="72"' : '') . '>' . ($hint ? "<small>$hint</small>" : '') . '</label>';
$mail = '<label class="field"><span>E-posta</span><input type="email" name="email" required autocomplete="username" value="' . e($_SESSION['old_email'] ?? '') . '"></label>';
$action = ['login' => '/giris', 'code' => '/giris/kod', 'register' => '/kayit', 'forgot' => '/sifremi-unuttum', 'reset' => '/sifre-sifirla'][$mode];
?>
<form method="post" action="<?= url($action) ?>" class="auth">
<h1><?= ['login' => 'Giriş yap', 'code' => 'Doğrulama kodu', 'register' => 'Planlayıcını aç', 'forgot' => 'Şifremi unuttum', 'reset' => 'Yeni şifre belirle'][$mode] ?></h1>
<?= csrf_field() ?>
<?php if ($mode === 'login'): ?>
  <?= $mail . $pw('Şifre', 'current-password') ?>
  <label class="check"><input type="checkbox" name="remember"> Bu cihazda açık kalsın</label>
  <button class="btn light">Giriş yap</button>
  <p class="links"><a href="<?= url('/sifremi-unuttum') ?>">Şifremi unuttum</a><?php if ($open): ?><a href="<?= url('/kayit') ?>">Hesap aç</a><?php endif ?></p>
<?php elseif ($mode === 'code'): ?>
  <p>Doğrulama uygulamandaki 6 haneli kodu yaz. Telefonun yanında değilse kurtarma kodlarından birini kullan.</p>
  <label class="field"><span>Kod</span><input name="code" required autofocus autocomplete="one-time-code" maxlength="12"></label>
  <button class="btn light">Doğrula</button>
<?php elseif ($mode === 'register'): ?>
  <label class="field"><span>Adın</span><input name="name" required maxlength="80" autocomplete="name" value="<?= e($_SESSION['old_name'] ?? '') ?>"></label>
  <?= $mail . $pw('Şifre', 'new-password', 'En az 10 karakter') ?>
  <button class="btn light">Hesap aç</button>
  <p class="links"><a href="<?= url('/giris') ?>">Hesabım var</a></p>
<?php elseif ($mode === 'forgot'): ?>
  <p>Hesabının e-postasını yaz, sıfırlama bağlantısını gönderelim.</p>
  <?= $mail ?><button class="btn light">Bağlantı gönder</button>
  <p class="links"><a href="<?= url('/giris') ?>">Girişe dön</a></p>
<?php else: ?>
  <input type="hidden" name="k" value="<?= e($k) ?>">
  <?= $pw('Yeni şifre', 'new-password', 'En az 10 karakter') ?><button class="btn light">Şifreyi değiştir</button>
<?php endif ?>
</form>

<?php
/**
 * Kurulum sayfası. config.php yokken siteyi kurar; kurulduktan sonra yalnızca
 * yönetici parolasıyla yeni sürümün içeriğini yükler.
 */
declare(strict_types=1);
if (PHP_VERSION_ID < 80000) exit('Bu site PHP 8.0 veya daha yeni bir sürüm ister. Sunucunuzdaki sürüm: ' . PHP_VERSION);
require __DIR__ . '/inc/boot.php';
foreach (['read', 'search', 'write', 'admin'] as $file) require __DIR__ . "/inc/$file.php";
@set_time_limit(300);
header('X-Frame-Options: DENY');
header('Cache-Control: no-store');

$missing = array_filter(['pdo_mysql', 'mbstring', 'json'], fn($e) => !extension_loaded($e));
$installed = config() !== null;
$error = '';
$done = null;
$manual = null;
$form = ['host' => 'localhost', 'port' => '', 'name' => '', 'user' => '', 'prefix' => 'hub_'];
$post = fn(string $key) => is_string($_POST[$key] ?? null) ? $_POST[$key] : '';

/** What went wrong, in words that say what to do. */
function explain_db(PDOException $e): string
{
    $code = (int) ($e->errorInfo[1] ?? $e->getCode());
    return [
        1045 => 'Veritabanı kullanıcı adı veya parolası yanlış.', 1044 => 'Bu kullanıcının bu veritabanına izni yok. Hosting panelinden kullanıcıyı veritabanına tüm yetkilerle ekleyin.',
        1049 => 'Bu adda bir veritabanı yok. Önce hosting panelinden boş bir veritabanı oluşturun.', 2002 => 'Veritabanı sunucusuna ulaşılamadı. Sunucu adını kontrol edin; çoğu hostingde "localhost" olur.',
        1142 => 'Kullanıcının tablo oluşturma izni yok. Hosting panelinden tüm yetkileri verin.',
    ][$code] ?? 'Veritabanı hatası: ' . $e->getMessage();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && !$missing) {
    try {
        if ($installed) {
            $answer = api_login($post('admin'));
            if ($answer === 'ok') $done = import_content();
            else $error = $answer === 'wait' ? 'Çok fazla deneme yapıldı. 15 dakika sonra yeniden deneyin.' : 'Parola yanlış.';
        } else {
            foreach ($form as $key => $_) $form[$key] = trim($post($key));
            if (mb_strlen($post('admin')) < 10) $error = 'Yönetici parolası en az 10 karakter olmalı.';
            elseif ($post('admin') !== $post('again')) $error = 'İki yönetici parolası aynı değil.';
            elseif (!preg_match('/^[a-z0-9_]{0,20}$/i', $form['prefix'])) $error = 'Tablo ön eki yalnızca harf, rakam ve alt çizgi içerebilir.';
            elseif (!preg_match('/^[\w.:\-]+$/', $form['host']) || !preg_match('/^[^;]+$/', $form['name'])) $error = 'Veritabanı sunucusu ve adı gerekli.';
            else {
                $settings = ['host' => $form['host'], 'port' => (int) $form['port'], 'name' => $form['name'], 'user' => $form['user'], 'password' => $post('password'), 'prefix' => $form['prefix'],
                    'admin' => password_hash($post('admin'), PASSWORD_DEFAULT), 'secret' => bin2hex(random_bytes(32))];
                db(connect($settings));
                $name = fn(string $sql) => preg_replace_callback('/\{(\w+)\}/', fn($m) => "`{$settings['prefix']}$m[1]`", $sql);
                foreach (array_filter(array_map('trim', explode(";\n", file_get_contents(__DIR__ . '/setup/schema.sql')))) as $sql) db()->exec($name(rtrim($sql, ';')));
                $file = "<?php\n// Kurulum sayfası yazdı. Parolayı değiştirmek için bu dosyayı silip install.php'yi yeniden açın; içerik veritabanında kalır.\nreturn " . var_export($settings, true) . ";\n";
                if (@file_put_contents(__DIR__ . '/config.php', $file, LOCK_EX) === false) $manual = $file;
                else {
                    @chmod(__DIR__ . '/config.php', 0640);
                    if (function_exists('opcache_invalidate')) @opcache_invalidate(__DIR__ . '/config.php', true);
                    settings($settings);
                    try { $done = import_content(); } catch (Throwable $e) { @unlink(__DIR__ . '/config.php'); throw $e; }
                }
            }
        }
    } catch (PDOException $e) {
        $error = explain_db($e);
    } catch (Throwable $e) {
        error_log("supply-chain-hub install: $e");
        $error = 'Beklenmeyen hata: ' . $e->getMessage();
    }
}
$rules = $missing ? null : ensure_rewrite();
$field = fn(string $name, string $label, string $help = '', string $type = 'text', bool $required = true) =>
    '<label>' . h($label) . '<input type="' . $type . '" name="' . $name . '"' . ($type === 'password' ? ' autocomplete="new-password"' : ' value="' . h((string) ($form[$name] ?? '')) . '"') . ($required ? ' required' : '') . '>' . ($help ? '<small>' . h($help) . '</small>' : '') . '</label>';
?>
<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Kurulum: Supply Chain Knowledge Hub</title>
<style>
body{margin:0;background:#f5f7f9;color:#16202d;font:16px/1.55 system-ui,sans-serif}main{max-width:36rem;margin:0 auto;padding:2.5rem 1rem}h1{font-size:1.6rem;line-height:1.2}h2{font-size:1.1rem;margin:1.6rem 0 .4rem}
label{display:block;margin:.9rem 0;font-weight:500}input{display:block;width:100%;box-sizing:border-box;min-height:44px;margin-top:.25rem;padding:.5rem .7rem;font:inherit;border:1px solid #c3ccd6;border-radius:7px;background:#fff}
small{display:block;font-weight:400;color:#52606f}button,.go{display:inline-block;min-height:44px;box-sizing:border-box;padding:.6rem 1.2rem;font:inherit;font-weight:600;color:#fff;background:#0b7285;border:0;border-radius:7px;cursor:pointer;text-decoration:none}
.bad,.ok{padding:.8rem 1rem;border-radius:7px;background:#fbe7e5;color:#8c261f}.ok{background:#e2f3ea;color:#14603a}textarea{width:100%;box-sizing:border-box;height:14rem;font:13px/1.4 monospace}pre{overflow-x:auto;padding:.8rem;background:#fff;border:1px solid #dde3e9;border-radius:7px}[hidden]{display:none}
</style></head><body><main>
<?php if ($missing): ?>
<h1>Kurulum başlayamıyor</h1><p class="bad">Sunucuda şu PHP eklentileri kapalı: <?= h(implode(', ', $missing)) ?>. Hosting panelindeki PHP ayarlarından açın, sonra bu sayfayı yenileyin.</p>
<?php elseif ($done && !$installed): ?>
<h1>Kurulum tamam</h1><p class="ok"><?= $done['saved'] ?> kayıt yüklendi<?= $done['unchanged'] + $done['kept'] ? ", {$done['unchanged']} kayıt zaten vardı, {$done['kept']} kayıt panelden düzenlendiği için olduğu gibi kaldı" : '' ?>.</p>
<p><a class="go" href="<?= h(base()) ?>/tr">Siteyi aç</a></p><p>Yönetim paneli: <a href="<?= h(base()) ?>/tr/admin"><?= h(base()) ?>/tr/admin</a></p>
<?php elseif ($done): ?>
<h1>İçerik güncellendi</h1><p class="ok"><?= $done['saved'] ?> kayıt yüklendi, <?= $done['unchanged'] ?> kayıt aynıydı, panelden düzenlenen veya silinen <?= $done['kept'] ?> kayda dokunulmadı.</p><p><a class="go" href="<?= h(base()) ?>/tr">Siteyi aç</a></p>
<?php elseif ($manual): ?>
<h1>Bir adım kaldı</h1><p>Sunucu dosya yazmaya izin vermiyor. Aşağıdaki metni <code>config.php</code> adıyla bu klasöre kaydedin, sonra bu sayfayı yeniden açıp parolanızla içeriği yükleyin.</p><textarea readonly><?= h($manual) ?></textarea><p><a class="go" href="install.php">Kaydettim, devam et</a></p>
<?php elseif ($installed): ?>
<h1>Site kurulu</h1><p>Yeni bir sürümün dosyalarını yüklediyseniz içeriğini buradan veritabanına aktarın. Panelden düzenlediğiniz veya sildiğiniz kayıtlar değişmez.</p>
<?php if ($error): ?><p class="bad" role="alert"><?= h($error) ?></p><?php endif ?>
<form method="post"><?= $field('admin', 'Yönetici parolası', '', 'password') ?><button>İçeriği yükle</button></form><p><a href="<?= h(base()) ?>/tr">Siteye dön</a></p>
<?php else: ?>
<h1>Supply Chain Knowledge Hub kurulumu</h1><p>Hosting panelinizden boş bir MariaDB veritabanı ve bir kullanıcı oluşturun, sonra bilgilerini buraya yazın. Kurulum birkaç saniye sürer.</p>
<?php if ($error): ?><p class="bad" role="alert"><?= h($error) ?></p><?php endif ?>
<form method="post" onsubmit="this.querySelector('button').disabled=true;this.querySelector('button').textContent='Kuruluyor…'">
<h2>Veritabanı</h2>
<?= $field('name', 'Veritabanı adı') . $field('user', 'Kullanıcı adı') . $field('password', 'Parola', '', 'password', false) . $field('host', 'Sunucu', 'Çoğu hostingde localhost.') ?>
<details><summary>Diğer ayarlar</summary><?= $field('port', 'Port', 'Boş bırakılırsa 3306.', 'text', false) . $field('prefix', 'Tablo ön eki', 'Aynı veritabanında başka bir site varsa tablolar karışmaz.', 'text', false) ?></details>
<h2>Yönetim paneli</h2>
<?= $field('admin', 'Yönetici parolası', 'En az 10 karakter. Panele bu parolayla girilir.', 'password') . $field('again', 'Yönetici parolası (tekrar)', '', 'password') ?>
<button>Kur</button></form>
<?php endif ?>
<?php if (config() && !$missing): ?>
<div id="rewrite" hidden><p class="bad">Sayfa adresleri henüz çalışmıyor.</p>
<?php if ($rules): ?><p>Hosting panelinizin dosya yöneticisinde bu klasörde <code>.htaccess</code> adlı bir dosya oluşturun (varsa sonuna ekleyin) ve şunu yazın:</p><pre><?= h($rules) ?></pre>
<?php else: ?><p>Apache veya LiteSpeed kullanıyorsanız hosting desteğinden <code>mod_rewrite</code> ile <code>AllowOverride All</code> ayarını açmasını isteyin; OpenLiteSpeed'de sunucuyu yeniden başlatmak gerekir. Nginx kullanıyorsanız site ayarına şunu ekleyin:</p>
<pre>location <?= h(base()) ?>/ { try_files $uri $uri/ <?= h(base()) ?>/index.php?$query_string; }
location ~ ^<?= h(base()) ?>/(inc|setup)/ { deny all; }</pre><?php endif ?></div>
<script>fetch(<?= json_encode(base() . '/tr/terms', JSON_HEX_TAG) ?>).then(r=>{if(!r.ok)throw 0}).catch(()=>{document.getElementById('rewrite').hidden=false})</script>
<?php endif ?>
</main></body></html>

<?php
declare(strict_types=1);

/** Giriş, kayıt, şifre, ayarlar ve yönetim */
final class Account
{
    /** İşlem başarısızsa hatayı gösterip aynı sayfaya döner. */
    private static function form(string $back, callable $fn): void
    {
        try { csrf_check(); $fn(); }
        catch (AppError $e) { flash($e->getMessage(), 'err'); redirect($back); }
    }

    public static function login(bool $post): never
    {
        if (Auth::user()) redirect('/');
        if ($post) self::form('/giris', function (): void {
            $_SESSION['old_email'] = input('email');
            $u = Auth::check(input('email'), (string) ($_POST['password'] ?? ''));
            if ($u['totp_secret']) {
                session_regenerate_id(true);
                $_SESSION['pending'] = ['id' => (int) $u['id'], 'remember' => isset($_POST['remember']), 'at' => time()];
                redirect('/giris/kod');
            }
            Auth::login($u, isset($_POST['remember']));
            unset($_SESSION['old_email']);
            redirect('/');
        });
        page('login', ['title' => 'Giriş', 'mode' => 'login', 'open' => setting('registration') === '1'], 'cover');
    }

    public static function code(bool $post): never
    {
        $p = $_SESSION['pending'] ?? null;
        if (!$p || $p['at'] < time() - 600) redirect('/giris');
        if ($post) self::form('/giris/kod', function () use ($p): void {
            throttle('totp:' . $p['id'], 6, 900);
            $u = Db::one('SELECT * FROM users WHERE id=? AND active=1', [$p['id']]) ?? throw new AppError('Hesap bulunamadı.');
            if (!self::secondFactor($u, input('code'))) throw new AppError('Kod yanlış ya da süresi dolmuş.');
            throttle_clear('totp:' . $p['id']);
            Auth::login($u, $p['remember']);
            redirect('/');
        });
        page('login', ['title' => 'Doğrulama kodu', 'mode' => 'code'], 'cover');
    }

    private static function secondFactor(array $u, string $code): bool
    {
        if (($s = Totp::verify($u['totp_secret'], $code, (int) $u['totp_last_step'])) !== null) {
            Db::update('users', ['totp_last_step' => $s], ['id' => $u['id']]);
            return true;
        }
        $h = hash('sha256', strtolower(preg_replace('/[^a-z0-9]/i', '', $code)));
        $codes = json_decode((string) $u['recovery_codes'], true) ?: [];
        if (!in_array($h, $codes, true)) return false;
        Db::update('users', ['recovery_codes' => json_encode(array_values(array_diff($codes, [$h])))], ['id' => $u['id']]);
        return true;
    }

    public static function register(bool $post): never
    {
        if (Auth::user()) redirect('/');
        if (setting('registration') !== '1') { flash('Yeni kayıt şu an kapalı.', 'err'); redirect('/giris'); }
        if ($post) self::form('/kayit', function (): void {
            throttle('register:' . client_ip(), 8, 3600);
            $_SESSION['old_email'] = input('email'); $_SESSION['old_name'] = input('name');
            $p = (string) ($_POST['password'] ?? '');
            Auth::validateNew(input('name'), input('email'), $p);
            $u = Db::one('SELECT * FROM users WHERE id=?', [Auth::create(input('name'), input('email'), $p)]);
            audit('kayit', '', (int) $u['id']);
            Auth::sendVerify($u);
            Auth::login($u);
            unset($_SESSION['old_email'], $_SESSION['old_name']);
            redirect('/');
        });
        page('login', ['title' => 'Kayıt ol', 'mode' => 'register'], 'cover');
    }

    public static function forgot(bool $post): never
    {
        if ($post) self::form('/sifremi-unuttum', function (): void {
            throttle('forgot:' . client_ip(), 6, 3600);
            throttle('forgot:' . mb_strtolower(input('email')), 3, 3600);
            if ($u = Db::one('SELECT * FROM users WHERE email=? AND active=1', [input('email')]))
                Mailer::send($u['email'], 'Şifreni sıfırla', "Merhaba {$u['name']},\n\nŞifreni sıfırlamak için bağlantıyı aç. Bağlantı 1 saat geçerli. Bunu sen istemediysen bu e-postayı yok sayabilirsin.",
                    ['Yeni şifre belirle', abs_url('/sifre-sifirla?k=' . Auth::token((int) $u['id'], 'reset', '+1 hour'))]);
            flash('Bu adrese ait bir hesap varsa sıfırlama bağlantısı gönderildi. Gelmediyse spam klasörüne bak.');
            redirect('/giris');
        });
        page('login', ['title' => 'Şifremi unuttum', 'mode' => 'forgot'], 'cover');
    }

    public static function reset(bool $post): never
    {
        $k = $post ? input('k') : (is_string($_GET['k'] ?? null) ? $_GET['k'] : '');
        if (!Auth::useToken($k, 'reset', false)) { flash('Bağlantının süresi dolmuş. Yeniden iste.', 'err'); redirect('/sifremi-unuttum'); }
        if ($post) self::form('/sifre-sifirla?k=' . rawurlencode($k), function () use ($k): void {
            $p = (string) ($_POST['password'] ?? '');
            Auth::validatePass($p);
            $u = Auth::useToken($k, 'reset') ?? throw new AppError('Bağlantının süresi dolmuş.');
            Db::update('users', ['password_hash' => password_hash($p, PASSWORD_DEFAULT)], ['id' => $u['id']]);
            Auth::revokeOthers((int) $u['id']);
            audit('sifre_sifirlama', '', (int) $u['id']);
            flash('Şifren değişti. Yeni şifrenle giriş yap.');
            redirect('/giris');
        });
        page('login', ['title' => 'Yeni şifre', 'mode' => 'reset', 'k' => $k], 'cover');
    }

    public static function verify(): never
    {
        $u = Auth::useToken(is_string($_GET['k'] ?? null) ? $_GET['k'] : '', 'verify');
        if ($u) Db::update('users', ['email_verified_at' => utc()], ['id' => $u['id']]);
        flash($u ? 'E-posta adresin doğrulandı.' : 'Bağlantının süresi dolmuş. Ayarlardan yeniden iste.', $u ? 'ok' : 'err');
        redirect(Auth::user() ? '/ayarlar' : '/giris');
    }

    public static function settings(bool $post): never
    {
        $u = Auth::user(); $id = Auth::id();
        if ($post) self::form('/ayarlar', function () use ($u, $id): void {
            $pass = function () use ($u, $id): void {
                throttle("pass:$id", 8, 900);
                if (!password_verify((string) ($_POST['current'] ?? ''), $u['password_hash'])) throw new AppError('Mevcut şifren yanlış.');
                throttle_clear("pass:$id");
            };
            switch (input('action')) {
                case 'profile':
                    $name = input('name');
                    if ($name === '' || mb_strlen($name) > 80) throw new AppError('Adını yaz (en fazla 80 karakter).');
                    if (!in_array(input('timezone'), DateTimeZone::listIdentifiers(), true)) throw new AppError('Geçersiz saat dilimi.');
                    [$a, $b] = [(int) input('day_start'), (int) input('day_end')];
                    if ($a < 0 || $b > 23 || $a >= $b) throw new AppError('Gün bitişi başlangıçtan sonra olmalı.');
                    Db::update('users', ['name' => $name, 'timezone' => input('timezone'), 'theme' => in_array(input('theme'), ['light', 'dark'], true) ? input('theme') : 'auto',
                        'currency' => in_array(input('currency'), ['₺', '€', '$', '£'], true) ? input('currency') : '₺', 'day_start' => $a, 'day_end' => $b,
                        'water_goal' => max(1, min(20, (int) input('water_goal'))), 'leave_allowance' => max(0, min(365, (float) str_replace(',', '.', input('leave_allowance')))),
                        'mail_reminders' => (int) isset($_POST['mail_reminders']), 'mail_digest' => (int) isset($_POST['mail_digest'])], ['id' => $id]);
                    flash('Ayarların kaydedildi.'); break;
                case 'email':
                    $pass();
                    if (!filter_var(input('email'), FILTER_VALIDATE_EMAIL)) throw new AppError('Geçerli bir e-posta adresi yaz.');
                    if (Db::val('SELECT 1 FROM users WHERE email=? AND id<>?', [input('email'), $id])) throw new AppError('Bu adres kullanılamıyor.');
                    Db::update('users', ['email' => input('email'), 'email_verified_at' => null], ['id' => $id]);
                    Db::q("DELETE FROM user_tokens WHERE user_id=? AND type<>'remember'", [$id]);
                    Auth::sendVerify(['email' => input('email')] + $u);
                    flash('Adresin değişti. Gelen kutundaki bağlantıyla doğrula.'); break;
                case 'verify':
                    throttle("verify:$id", 3, 3600);
                    if (!Auth::sendVerify($u)) throw new AppError('E-posta gönderilemedi. Sunucunun posta ayarlarını kontrol et.');
                    flash('Doğrulama bağlantısı gönderildi.'); break;
                case 'password':
                    $pass();
                    Auth::validatePass((string) ($_POST['password'] ?? ''));
                    Db::update('users', ['password_hash' => password_hash((string) $_POST['password'], PASSWORD_DEFAULT)], ['id' => $id]);
                    Auth::revokeOthers($id); audit('sifre_degisti');
                    flash('Şifren değişti. Diğer cihazlardaki oturumlar kapatıldı.'); break;
                case 'sessions':
                    Auth::revokeOthers($id); flash('Diğer tüm oturumlar kapatıldı.'); break;
                case 'totp_start':
                    $_SESSION['totp_new'] = Totp::secret(); break;
                case 'totp_confirm':
                    $s = $_SESSION['totp_new'] ?? throw new AppError('Kurulumu yeniden başlat.');
                    $step = Totp::verify($s, input('code')) ?? throw new AppError('Kod yanlış. Telefonunun saati doğru mu?');
                    $codes = array_map(fn() => bin2hex(random_bytes(5)), range(1, 8));
                    Db::update('users', ['totp_secret' => $s, 'totp_last_step' => $step, 'recovery_codes' => json_encode(array_map(fn($c) => hash('sha256', $c), $codes))], ['id' => $id]);
                    unset($_SESSION['totp_new']);
                    $_SESSION['show_codes'] = $codes; audit('2fa_acildi');
                    flash('İki adımlı doğrulama açık. Kurtarma kodlarını şimdi kaydet.'); break;
                case 'totp_off':
                    $pass();
                    Db::update('users', ['totp_secret' => null, 'recovery_codes' => null], ['id' => $id]); audit('2fa_kapandi');
                    flash('İki adımlı doğrulama kapatıldı.'); break;
                case 'feed':
                    Db::update('users', ['feed_token' => bin2hex(random_bytes(20))], ['id' => $id]);
                    flash('Takvim bağlantısı yenilendi. Eski bağlantı artık çalışmıyor.'); break;
                case 'import':
                    $f = $_FILES['file'] ?? null;
                    if (!$f || $f['error'] !== UPLOAD_ERR_OK || $f['size'] > 20 * 1048576) throw new AppError('Dosya yüklenemedi (en fazla 20 MB).');
                    $n = Backup::import($id, (string) file_get_contents($f['tmp_name'])); audit('yedek_yuklendi', "$n kayıt");
                    flash("$n kayıt geri yüklendi."); break;
                case 'delete':
                    $pass();
                    if ($u['role'] === 'admin' && Db::val("SELECT COUNT(*) FROM users WHERE role='admin' AND active=1") < 2) throw new AppError('Tek yönetici sensin. Önce başka birini yönetici yap.');
                    audit('hesap_silindi', $u['email']);
                    Db::q('DELETE FROM users WHERE id=?', [$id]);
                    Auth::logout();
                    redirect('/giris');
            }
            redirect('/ayarlar');
        });
        $codes = $_SESSION['show_codes'] ?? null;
        unset($_SESSION['show_codes']);
        page('settings', ['title' => 'Ayarlar', 'codes' => $codes, 'newSecret' => $_SESSION['totp_new'] ?? null]);
    }

    public static function admin(bool $post): never
    {
        if (Auth::user()['role'] !== 'admin') throw new AppError('Sayfa bulunamadı.', 404);
        if ($post) self::form('/yonetim', function (): void {
            $id = (int) input('id');
            $t = Db::one('SELECT * FROM users WHERE id=?', [$id]);
            if (input('action') === 'site') { self::saveSite(); redirect('/yonetim#eposta'); }
            if (input('action') !== 'registration') {
                if (!$t) throw new AppError('Kullanıcı bulunamadı.');
                if ($id === Auth::id()) throw new AppError('Kendi hesabını buradan değiştiremezsin.');
            }
            switch (input('action')) {
                case 'registration': Db::q('REPLACE INTO settings VALUES (?,?)', ['registration', isset($_POST['on']) ? '1' : '0']); flash('Kayıt ayarı kaydedildi.'); break;
                case 'active': Db::update('users', ['active' => 1 - $t['active']], ['id' => $id]); Auth::revokeOthers($id); flash($t['active'] ? 'Hesap askıya alındı.' : 'Hesap açıldı.'); break;
                case 'role': Db::update('users', ['role' => $t['role'] === 'admin' ? 'user' : 'admin'], ['id' => $id]); flash('Yetki değişti.'); break;
                case 'delete': Db::q('DELETE FROM users WHERE id=?', [$id]); flash('Hesap ve tüm verisi silindi.'); break;
            }
            audit('yonetim_' . input('action'), $t['email'] ?? '');
            redirect('/yonetim');
        });
        page('admin', ['title' => 'Yönetim', 'users' => Db::all('SELECT id,name,email,role,active,created_at,last_login_at FROM users ORDER BY id LIMIT 500'), 'open' => setting('registration') === '1',
            'hol' => Db::all('SELECT * FROM holidays ORDER BY date, id'), 'log' => Db::all('SELECT a.*, u.email FROM audit_log a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.id DESC LIMIT 50'),
            'stats' => Db::one('SELECT (SELECT COUNT(*) FROM users) u, (SELECT COUNT(*) FROM users WHERE last_login_at > ?) a, (SELECT COUNT(*) FROM tasks) t, (SELECT COUNT(*) FROM events) e', [utc('-30 days')])]);
    }

    /** Site adresi ve e-posta ayarları: config.php'ye yazılır, veritabanına ve yedeklere girmez. */
    private static function saveSite(): void
    {
        $c = cfg();
        $old = ($c['mail'] ?? []) + Mailer::DEFAULTS;
        $url = rtrim(input('url'), '/');
        if (!filter_var($url, FILTER_VALIDATE_URL) || !preg_match('#^https?://#', $url)) throw new AppError('Site adresi https:// ile başlayan tam bir adres olmalı.');
        if (!in_array(input('driver'), ['smtp', 'mail', 'log'], true)) throw new AppError('Gönderim yöntemini seç.');
        if (!filter_var(input('from'), FILTER_VALIDATE_EMAIL)) throw new AppError('Gönderen için geçerli bir e-posta adresi yaz.');
        $pass = is_string($_POST['pass'] ?? null) ? $_POST['pass'] : '';
        $m = ['driver' => input('driver'), 'from' => input('from'), 'host' => input('host'), 'port' => (int) input('port'), 'user' => input('user'),
            'pass' => $pass !== '' ? $pass : $old['pass'], 'secure' => in_array(input('secure'), ['ssl', 'tls'], true) ? input('secure') : ''];
        if ($m['driver'] === 'smtp') {
            if (!preg_match('/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/i', $m['host'])) throw new AppError('SMTP sunucusunu mail.ornek.com gibi yaz.');
            if ($m['port'] < 1 || $m['port'] > 65535) throw new AppError('Port 1 ile 65535 arasında olmalı.');
            // Kayıtlı şifre, yeniden yazılmadan başka bir sunucuya gönderilmesin
            if ($pass === '' && $old['pass'] !== '' && ($m['host'] !== $old['host'] || $m['user'] !== $old['user'])) throw new AppError('Sunucu ya da kullanıcı değişti. E-posta şifresini yeniden yaz.');
        }
        $c['app']['url'] = $url;
        $c['mail'] = $m;
        cfg_save($c);
        audit('yonetim_site', $m['driver'] . ' ' . $m['host']);
        if (!isset($_POST['test'])) { flash('Ayarlar kaydedildi.'); return; }
        throttle('mailtest:' . Auth::id(), 10, 600);
        $to = Auth::user()['email'];
        if (!Mailer::send($to, 'Test e-postası', 'Bu e-postayı görüyorsan planlayıcının e-posta ayarları çalışıyor.', ['Planlayıcıyı aç', abs_url('/')]))
            throw new AppError('Ayarlar kaydedildi ama test e-postası gönderilemedi. ' . self::mailHint(Mailer::$error) . ' Sunucunun yanıtı: ' . Mailer::$error);
        flash($m['driver'] === 'log' ? 'Ayarlar kaydedildi. Bu yöntem e-posta göndermez, storage/mail.log dosyasına yazar.' : "Ayarlar kaydedildi, test e-postası $to adresine gönderildi. Gelmediyse spam klasörüne bak.");
    }

    private static function mailHint(string $e): string
    {
        return match (true) {
            (bool) preg_match('/SMTP yanıtı: 53\d/', $e) => 'Kullanıcı adı ya da şifre yanlış. Kullanıcı adı çoğunlukla e-posta adresinin tamamıdır.',
            (bool) preg_match('/did not match expected|certificate/i', $e) => 'Sunucu adı güvenlik sertifikasıyla uyuşmuyor. Hosting panelinde yazan sunucu adını kullan.',
            (bool) preg_match('/getaddrinfo|resolve/i', $e) => 'Bu adda bir sunucu bulunamadı. Yazımını kontrol et.',
            (bool) preg_match('/SMTP yanıtı: 55\d/', $e) => 'Sunucu gönderen adresini kabul etmedi. Gönderen, kullanıcı adıyla aynı olsun.',
            default => 'Sunucu adını, portu ve güvenlik türünü kontrol et: 465 için SSL, 587 için TLS.',
        };
    }

    public static function install(bool $post): never
    {
        $v = ['host' => 'localhost', 'port' => '3306', 'dbname' => '', 'dbuser' => '', 'url' => (Auth::https() ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost') . base_path(), 'name' => '', 'email' => ''];
        $error = $manual = null;
        if ($post) {
            foreach ($v as $k => $_) $v[$k] = input($k);
            try {
                csrf_check();
                $manual = Installer::install(['host' => $v['host'], 'port' => (int) $v['port'], 'name' => $v['dbname'], 'user' => $v['dbuser'], 'pass' => (string) ($_POST['dbpass'] ?? '')],
                    $v['url'], $v['name'], $v['email'], (string) ($_POST['password'] ?? ''));
                if ($manual === null) { flash('Kurulum tamam. Yönetici hesabınla giriş yap.'); redirect('/giris'); }
            } catch (AppError $e) { $error = $e->getMessage(); }
        }
        page('install', ['title' => 'Kurulum', 'v' => $v, 'error' => $error, 'manual' => $manual], 'cover');
    }
}

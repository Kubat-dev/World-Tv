<?php
declare(strict_types=1);

final class Auth
{
    private static ?array $user = null;

    public static function start(): void
    {
        session_name('planner');
        ini_set('session.use_strict_mode', '1');
        ini_set('session.gc_maxlifetime', '86400');
        session_set_cookie_params(['lifetime' => 0, 'path' => (base_path() ?: '') . '/', 'secure' => self::https(), 'httponly' => true, 'samesite' => 'Lax']);
        session_start();
        if (!cfg()) return;
        if ($id = $_SESSION['uid'] ?? null) {
            $u = Db::one('SELECT * FROM users WHERE id=? AND active=1', [$id]);
            if ($u && (int) $u['session_epoch'] === ($_SESSION['epoch'] ?? 0)) self::set($u);
            else unset($_SESSION['uid']);
        }
        if (!self::$user) self::fromCookie();
    }

    public static function https(): bool { return !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || str_starts_with((string) cfg('app.url', ''), 'https://'); }

    public static function set(array $u): void
    {
        self::$user = $u;
        date_default_timezone_set($u['timezone']);
    }
    public static function user(): ?array { return self::$user; }
    public static function id(): int { return (int) (self::$user['id'] ?? throw new AppError('Giriş yapmalısın.', 401)); }

    public static function validateNew(string $name, string $email, string $pass): void
    {
        if ($name === '' || mb_strlen($name) > 80) throw new AppError('Adını yaz (en fazla 80 karakter).');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) throw new AppError('Geçerli bir e-posta adresi yaz.');
        self::validatePass($pass);
    }
    public static function validatePass(string $p): void
    {
        if (mb_strlen($p) < 10) throw new AppError('Şifre en az 10 karakter olmalı.');
        if (strlen($p) > 72) throw new AppError('Şifre en fazla 72 bayt olabilir.');
    }

    public static function create(string $name, string $email, string $pass, string $role = 'user'): int
    {
        if (Db::val('SELECT 1 FROM users WHERE email=?', [$email])) throw new AppError('Bu e-posta ile bir hesap var. Giriş yapabilir ya da şifreni sıfırlayabilirsin.');
        return Db::insert('users', ['name' => $name, 'email' => $email, 'password_hash' => password_hash($pass, PASSWORD_DEFAULT),
            'role' => $role, 'feed_token' => bin2hex(random_bytes(20))]);
    }

    /** Şifre doğruysa kullanıcıyı döner; oturumu açmaz (2 adımlı doğrulama araya girebilir). */
    public static function check(string $email, string $pass): array
    {
        $k = 'login:' . mb_strtolower($email) . ':' . client_ip();
        throttle('login-ip:' . client_ip(), 40, 900);
        throttle($k, 6, 900);
        $u = Db::one('SELECT * FROM users WHERE email=?', [$email]);
        // Hesap yoksa da aynı süre harcansın ki e-postanın kayıtlı olup olmadığı anlaşılmasın.
        $ok = password_verify($pass, $u['password_hash'] ?? '$2y$10$usesomesillystringfore7hnbRJHxXVLeakoG8K30oukPsA.ztMG');
        if (!$u || !$ok) throw new AppError('E-posta ya da şifre yanlış.', 401);
        if (!$u['active']) throw new AppError('Bu hesap askıya alınmış. Yöneticiyle iletişime geç.', 403);
        throttle_clear($k);
        if (password_needs_rehash($u['password_hash'], PASSWORD_DEFAULT))
            Db::update('users', ['password_hash' => password_hash($pass, PASSWORD_DEFAULT)], ['id' => $u['id']]);
        return $u;
    }

    public static function login(array $u, bool $remember = false): void
    {
        session_regenerate_id(true);
        unset($_SESSION['pending'], $_SESSION['csrf']);
        $_SESSION['uid'] = (int) $u['id'];
        $_SESSION['epoch'] = (int) $u['session_epoch'];
        self::set($u);
        Db::update('users', ['last_login_at' => utc()], ['id' => $u['id']]);
        if ($remember) self::cookie(self::token((int) $u['id'], 'remember', '+60 days'), time() + 60 * 86400);
    }

    public static function logout(): void
    {
        if ($c = $_COOKIE['planner_hatirla'] ?? null) {
            Db::q("DELETE FROM user_tokens WHERE type='remember' AND selector=?", [explode('.', (string) $c)[0]]);
            self::cookie('', 1);
        }
        $_SESSION = [];
        session_destroy();
        self::$user = null;
    }

    /** Diğer tüm cihazlardaki oturumları düşürür, bu oturumu açık tutar. */
    public static function revokeOthers(int $uid): void
    {
        Db::q('UPDATE users SET session_epoch=session_epoch+1 WHERE id=?', [$uid]);
        Db::q("DELETE FROM user_tokens WHERE user_id=? AND type IN ('remember','reset')", [$uid]);
        if (($_SESSION['uid'] ?? null) === $uid) $_SESSION['epoch'] = (int) Db::val('SELECT session_epoch FROM users WHERE id=?', [$uid]);
    }

    public static function token(int $uid, string $type, string $ttl): string
    {
        $sel = bin2hex(random_bytes(12));
        $tok = bin2hex(random_bytes(32));
        Db::q('DELETE FROM user_tokens WHERE expires_at < ?', [utc()]);
        Db::insert('user_tokens', ['user_id' => $uid, 'type' => $type, 'selector' => $sel, 'token_hash' => hash('sha256', $tok), 'expires_at' => utc($ttl)]);
        return "$sel.$tok";
    }

    public static function useToken(string $raw, string $type, bool $consume = true): ?array
    {
        [$sel, $tok] = explode('.', $raw, 2) + ['', ''];
        $t = Db::one('SELECT * FROM user_tokens WHERE selector=? AND type=? AND expires_at > ?', [$sel, $type, utc()]);
        if (!$t || !hash_equals($t['token_hash'], hash('sha256', $tok))) return null;
        if ($consume) Db::q('DELETE FROM user_tokens WHERE id=?', [$t['id']]);
        return Db::one('SELECT * FROM users WHERE id=? AND active=1', [$t['user_id']]);
    }

    private static function fromCookie(): void
    {
        $c = $_COOKIE['planner_hatirla'] ?? null;
        if (!is_string($c)) return;
        if ($u = self::useToken($c, 'remember', false)) self::login($u);
        else self::cookie('', 1);
    }

    private static function cookie(string $v, int $exp): void
    {
        setcookie('planner_hatirla', $v, ['expires' => $exp, 'path' => (base_path() ?: '') . '/', 'secure' => self::https(), 'httponly' => true, 'samesite' => 'Lax']);
    }

    public static function sendVerify(array $u): bool
    {
        return Mailer::send($u['email'], 'E-posta adresini doğrula', "Merhaba {$u['name']},\n\nHatırlatmaların bu adrese gelebilmesi için adresini doğrula. Bağlantı 3 gün geçerli.",
            ['Adresimi doğrula', abs_url('/dogrula?k=' . self::token((int) $u['id'], 'verify', '+3 days'))]);
    }
}

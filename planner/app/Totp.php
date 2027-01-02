<?php
declare(strict_types=1);

/** RFC 6238 tek kullanımlık kodlar (Google Authenticator, Authy, 1Password uyumlu) */
final class Totp
{
    private const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

    public static function secret(): string
    {
        $s = '';
        for ($i = 0; $i < 32; $i++) $s .= self::A[random_int(0, 31)];
        return $s;
    }

    public static function code(string $secret, int $step): string
    {
        $bits = '';
        foreach (str_split($secret) as $ch) $bits .= str_pad(decbin((int) strpos(self::A, $ch)), 5, '0', STR_PAD_LEFT);
        $key = '';
        foreach (str_split($bits, 8) as $b) if (strlen($b) === 8) $key .= chr(bindec($b));
        $h = hash_hmac('sha1', pack('J', $step), $key, true);
        $o = ord($h[19]) & 15;
        return str_pad((string) ((unpack('N', substr($h, $o, 4))[1] & 0x7fffffff) % 1000000), 6, '0', STR_PAD_LEFT);
    }

    /** Eşleşen adımı döner. Aynı kod ikinci kez kullanılamasın diye $after'dan büyük olmalı. */
    public static function verify(string $secret, string $code, int $after = 0): ?int
    {
        $code = preg_replace('/\D/', '', $code);
        $now = intdiv(time(), 30);
        foreach ([$now, $now - 1, $now + 1] as $s)
            if ($s > $after && hash_equals(self::code($secret, $s), $code)) return $s;
        return null;
    }

    public static function uri(string $secret, string $email): string
    {
        $app = rawurlencode((string) cfg('app.name', 'Planner'));
        return "otpauth://totp/$app:" . rawurlencode($email) . "?secret=$secret&issuer=$app";
    }
}

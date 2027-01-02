<?php
declare(strict_types=1);

final class Mailer
{
    public const DEFAULTS = ['driver' => 'mail', 'from' => '', 'host' => '', 'port' => 587, 'user' => '', 'pass' => '', 'secure' => 'tls'];

    /** Son gönderim hatası; yalnızca yöneticiye gösterilir. */
    public static string $error = '';

    /** Gönderilemezse false döner ve günlüğe yazar; çağıran akışı bozmaz. */
    public static function send(string $to, string $subject, string $text, ?array $button = null): bool
    {
        $app = (string) cfg('app.name', 'Planner');
        $btn = $button ? '<p style="margin:28px 0"><a href="' . e($button[1]) . '" style="background:#e85a0d;color:#fff;padding:12px 22px;border-radius:24px;text-decoration:none;font-weight:bold">' . e($button[0]) . '</a></p>' : '';
        $html = '<div style="font:16px/1.6 Arial,sans-serif;color:#1c1a17;max-width:520px;margin:auto;padding:24px">'
            . '<p style="color:#e85a0d;font-weight:bold">' . e($app) . '</p><p>' . nl2br(e($text)) . '</p>' . $btn . '</div>';
        $plain = $text . ($button ? "\n\n{$button[0]}: {$button[1]}" : '');
        $b = 'b' . bin2hex(random_bytes(12));
        $from = (string) cfg('mail.from', 'planner@localhost');
        $enc = fn(string $s) => '=?UTF-8?B?' . base64_encode($s) . '?=';
        $head = ['From: ' . $enc($app) . " <$from>", 'MIME-Version: 1.0', "Content-Type: multipart/alternative; boundary=\"$b\"",
            'Date: ' . date(DATE_RFC2822), 'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . (explode('@', $from)[1] ?? 'localhost') . '>'];
        $part = fn(string $t, string $s) => "--$b\r\nContent-Type: $t; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($s));
        $body = $part('text/plain', $plain) . $part('text/html', $html) . "--$b--\r\n";
        self::$error = '';
        try {
            $ok = match (cfg('mail.driver', 'mail')) {
                'smtp' => self::smtp($from, $to, implode("\r\n", ["To: <$to>", 'Subject: ' . $enc($subject), ...$head]) . "\r\n\r\n" . $body),
                'log'  => self::log($to, $subject, $plain),
                default => @mail($to, $enc($subject), $body, implode("\r\n", $head)),
            };
            if (!$ok) throw new RuntimeException('Sunucunun kendi posta servisi e-postayı kabul etmedi.');
            return true;
        } catch (Throwable $e) {
            self::$error = $e->getMessage();
            error_log('Planner e-posta hatası: ' . $e->getMessage());
            return false;
        }
    }

    private static function log(string $to, string $subject, string $text): bool
    {
        $d = ROOT . '/storage';
        if (!is_dir($d)) mkdir($d, 0750);
        return (bool) file_put_contents("$d/mail.log", date('c') . " → $to\n$subject\n$text\n---\n", FILE_APPEND | LOCK_EX);
    }

    private static function smtp(string $from, string $to, string $msg): bool
    {
        $c = cfg('mail') + self::DEFAULTS;
        // OpenSSL'in asıl nedeni (ör. sertifika adı uyuşmazlığı) yalnızca PHP uyarısında yazar.
        $warn = [];
        $ctx = stream_context_create(['ssl' => ['peer_name' => $c['host']]]);
        set_error_handler(function (int $n, string $m) use (&$warn): bool { $warn[] = preg_replace('/^.*?\(\): /', '', str_replace("\n", ' ', $m)); return true; });
        try { return self::talk($c, $ctx, $from, $to, $msg); }
        catch (RuntimeException $e) { throw new RuntimeException($e->getMessage() . ($warn ? ' (' . $warn[0] . ')' : '')); }
        finally { restore_error_handler(); }
    }

    private static function talk(array $c, mixed $ctx, string $from, string $to, string $msg): bool
    {
        $s = stream_socket_client(($c['secure'] === 'ssl' ? 'ssl://' : 'tcp://') . $c['host'] . ':' . $c['port'], $no, $err, 15, STREAM_CLIENT_CONNECT, $ctx);
        if (!$s) throw new RuntimeException('SMTP sunucusuna bağlanılamadı');
        stream_set_timeout($s, 15);
        $cmd = function (?string $line, int $want) use ($s): void {
            if ($line !== null) fwrite($s, $line . "\r\n");
            do { $r = fgets($s, 1024); } while ($r !== false && isset($r[3]) && $r[3] === '-');
            if ($r === false || (int) $r !== $want) throw new RuntimeException('SMTP yanıtı: ' . trim((string) $r));
        };
        $cmd(null, 220);
        $cmd('EHLO planner', 250);
        if ($c['secure'] === 'tls') {
            $cmd('STARTTLS', 220);
            if (!stream_socket_enable_crypto($s, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) throw new RuntimeException('TLS başlatılamadı');
            $cmd('EHLO planner', 250);
        }
        if ($c['user'] !== '') {
            $cmd('AUTH LOGIN', 334);
            $cmd(base64_encode($c['user']), 334);
            $cmd(base64_encode($c['pass']), 235);
        }
        $cmd("MAIL FROM:<$from>", 250);
        $cmd("RCPT TO:<$to>", 250);
        $cmd('DATA', 354);
        $cmd(preg_replace('/^\./m', '..', $msg) . "\r\n.", 250);
        fwrite($s, "QUIT\r\n");
        fclose($s);
        return true;
    }
}

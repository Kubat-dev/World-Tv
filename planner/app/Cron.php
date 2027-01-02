<?php
declare(strict_types=1);

/** 5 dakikada bir: etkinlik hatırlatmaları ve sabah özeti */
final class Cron
{
    public static function run(): void
    {
        $sent = 0;
        foreach (Db::all('SELECT * FROM users WHERE active=1 AND email_verified_at IS NOT NULL AND (mail_reminders=1 OR mail_digest=1)') as $u) {
            Auth::set($u);
            if ($u['mail_reminders']) foreach (Api::due((int) $u['id']) as $e) {
                if (Db::val('SELECT 1 FROM reminder_log WHERE event_id=? AND date=?', [$e['id'], $e['on']])) continue;
                if (Mailer::send($u['email'], 'Hatırlatma: ' . $e['title'], $e['title'] . "\n" . $e['when'] . ($e['note'] ? "\n\n" . $e['note'] : ''), ['Günü aç', abs_url('/gun/' . $e['on'])])) {
                    Db::q('INSERT IGNORE INTO reminder_log VALUES (?,?)', [$e['id'], $e['on']]);
                    $sent++;
                }
            }
            if ($u['mail_digest'] && $u['digest_sent_on'] !== today() && (int) date('G') >= 7 && self::digest($u)) $sent++;
        }
        Db::q('DELETE FROM audit_log WHERE created_at < ?', [utc('-180 days')]);
        echo date('c') . " $sent e-posta gönderildi\n";
    }

    private static function digest(array $u): bool
    {
        $d = today();
        $c = Calendar::load((int) $u['id'], $d, $d);
        $l = [];
        foreach ($c['holidays'][$d] ?? [] as $h) $l[] = $h['name'];
        foreach ($c['birthdays'][$d] ?? [] as $b) $l[] = $b['name'] . ' bugün doğdu' . ($b['age'] ? " ({$b['age']} yaş)" : '') . '. Kutlamayı unutma.';
        foreach ($c['events'][$d] ?? [] as $e) $l[] = ($e['start_time'] ? substr($e['start_time'], 0, 5) : 'Tüm gün') . '  ' . $e['title'];
        foreach ($c['tasks'][$d] ?? [] as $t) if (!$t['done']) $l[] = '☐ ' . $t['title'];
        $ok = Mailer::send($u['email'], Calendar::human($d, false, true), "Günaydın {$u['name']},\n\n" . ($l ? implode("\n", $l) : 'Bugün için bir planın yok. Üç öncelik yazarak başlayabilirsin.'), ['Bugünü aç', abs_url('/')]);
        if ($ok) Db::update('users', ['digest_sent_on' => $d], ['id' => $u['id']]);
        return $ok;
    }
}

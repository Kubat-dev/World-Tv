<?php
// Kurulu bir kopyada çalıştır: php tests/run.php http://localhost/planner
// İki geçici hesap açar, sonunda ikisini de siler. Kayıt açık olmalı.
declare(strict_types=1);
require dirname(__DIR__) . '/app/bootstrap.php';
$base = rtrim($argv[1] ?? '', '/') ?: exit("Kullanım: php tests/run.php <adres>\n");
$fail = 0; $n = 0;
function ok(string $what, mixed $got, mixed $want = true): void
{
    global $fail, $n; $n++;
    if ($got === $want) return;
    $fail++; echo "HATA  $what\n  beklenen: " . json_encode($want, JSON_UNESCAPED_UNICODE) . "\n  gelen:    " . json_encode($got, JSON_UNESCAPED_UNICODE) . "\n";
}
final class Client
{
    public int $code = 0; public string $mail = ''; public string $csrf = ''; private CurlHandle $c;
    public function __construct(private string $base) { $this->c = curl_init(); curl_setopt_array($this->c, [CURLOPT_COOKIEFILE => '', CURLOPT_RETURNTRANSFER => true]); }
    public function req(string $m, string $p, mixed $body = null, array $h = []): string
    {
        curl_setopt_array($this->c, [CURLOPT_URL => $this->base . $p, CURLOPT_CUSTOMREQUEST => $m, CURLOPT_HTTPHEADER => $h, CURLOPT_POSTFIELDS => $body ?? '']);
        $r = (string) curl_exec($this->c); $this->code = curl_getinfo($this->c, CURLINFO_RESPONSE_CODE);
        return $r;
    }
    public function token(string $p): void { if (preg_match('/name="(?:_csrf" value|csrf" content)="([^"]+)/', $this->req('GET', $p), $x)) $this->csrf = $x[1]; }
    public function form(string $p, array $d): string { return $this->req('POST', $p, $d + ['_csrf' => $this->csrf]); }
    public function api(string $m, string $p, ?array $d = null): array { return json_decode($this->req($m, "/api/$p", $d === null ? null : json_encode($d), ["X-CSRF-Token: $this->csrf", 'Content-Type: application/json']), true) ?? []; }
}

/* Saf hesaplar */
ok('TOTP RFC 6238 vektörü', Totp::code('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', intdiv(1111111109, 30)), '081804');
foreach (['1.250,50' => '1250.50', '1250.5' => '1250.50', '12.500' => '12500.00', '1250' => '1250.00', '0,5' => '0.50', 'abc' => null, '-5' => null] as $i => $w) ok("para $i", parse_money((string) $i), $w);
ok('1 Ocak 2027 H53', date('o-W', strtotime('2027-01-01')), '2026-53');
$ev = fn($s, $r, $e = null, $u = null) => ['start_date' => $s, 'end_date' => $e ?? $s, 'repeat_every' => $r, 'repeat_until' => $u];
ok('ayın 31i kısa ayları atlar', Calendar::occurrences($ev('2027-01-31', 'monthly'), '2027-01-01', '2027-05-31'), ['2027-01-31', '2027-03-31', '2027-05-31']);
ok('haftalık, uzak tarih', Calendar::occurrences($ev('2020-01-06', 'weekly'), '2027-03-01', '2027-03-14'), ['2027-03-01', '2027-03-08']);
ok('günlük + bitiş', Calendar::occurrences($ev('2027-01-01', 'daily', null, '2027-01-03'), '2027-01-02', '2027-02-01'), ['2027-01-02', '2027-01-03']);
ok('yıllık 29 Şubat', Calendar::occurrences($ev('2024-02-29', 'yearly'), '2025-01-01', '2028-12-31'), ['2028-02-29']);
ok('aralığa taşan çok günlü', Calendar::occurrences($ev('2026-12-30', 'yearly', '2027-01-02'), '2027-01-01', '2027-01-31'), ['2026-12-30']);
ok('ay sonu tekrarı', Calendar::nextRepeat('2027-01-31', 'monthly'), '2027-02-28');
ok('hafta içi tekrarı', Calendar::nextRepeat('2027-01-08', 'weekday'), '2027-01-11');

/* 2027 tatil ve köprüleri basılı planlayıcıyla aynı mı? */
$b = array_map(fn($x) => [$x['from'], $x['to'], $x['days'], (float) $x['cost']], Calendar::bridges(2027));
foreach ([['2027-03-06', '2027-03-14', 9, 1.5], ['2027-04-23', '2027-04-25', 3, 0.0], ['2027-05-15', '2027-05-23', 9, 2.0], ['2027-07-15', '2027-07-18', 4, 1.0], ['2027-08-28', '2027-08-30', 3, 0.0], ['2027-10-29', '2027-10-31', 3, 0.0]] as $w) ok("köprü $w[0]", in_array($w, $b, true));
$h = Calendar::holidays('2027-01-01', '2027-12-31');
ok('Anneler Günü', in_array('Anneler Günü', array_column($h['2027-05-09'] ?? [], 'name'), true));
ok('Babalar Günü', in_array('Babalar Günü', array_column($h['2027-06-20'] ?? [], 'name'), true));
ok('izin maliyeti', Calendar::leaveDays('2027-03-08', '2027-03-12'), 1.5);

/* İki kullanıcı */
$pw = 'test-sifresi-1234'; $users = [];
foreach (['a', 'b'] as $k) {
    $c = $users[$k] = new Client($base); $mail = "$k-" . bin2hex(random_bytes(5)) . '@test.example';
    $c->token('/kayit'); $c->form('/kayit', ['name' => "Test $k", 'email' => $mail, 'password' => $pw]); ok("kayıt $k", $c->code, 302);
    $c->token('/'); $c->mail = $mail;
}
[$a, $z] = [$users['a'], $users['b']];
try {
    $make = ['tasks' => ['title' => 'Rapor <b>x</b>', 'date' => '2027-02-10', 'repeat_every' => 'weekly'], 'events' => ['title' => 'Toplantı; önemli, ç', 'start_date' => '2027-02-10', 'start_time' => '10:00', 'repeat_every' => 'weekly', 'remind_min' => 10],
        'checklist' => ['scope' => 'year', 'period' => '2027', 'area' => 'is', 'title' => 'Terfi'], 'habits' => ['name' => 'Yürüyüş'], 'transactions' => ['type' => 'expense', 'date' => '2027-02-10', 'title' => '=1+1', 'category' => 'Market', 'amount' => '1.250,50'],
        'budget_limits' => ['category' => 'Market', 'amount' => '1000'], 'birthdays' => ['name' => 'Ece', 'month' => 2, 'day' => 29, 'year' => 2000], 'media' => ['title' => 'Tutunamayanlar', 'status' => 'done'], 'notes' => ['title' => 'Not', 'body' => '100% gizli'],
        'leaves' => ['start_date' => '2027-03-08', 'end_date' => '2027-03-12'], 'focus_sessions' => ['date' => '2027-02-10', 'minutes' => 25]];
    $id = [];
    foreach ($make as $r => $d) { $id[$r] = $a->api('POST', $r, $d)['id'] ?? 0; ok("$r oluşur", $a->code, 201); }
    foreach ($id as $r => $i) {
        $z->api('PATCH', "$r/$i", array_slice($make[$r], 0, 1)); ok("$r başkası değiştiremez", $z->code, 404);
        $z->api('DELETE', "$r/$i"); ok("$r başkası silemez", $z->code, 404);
    }
    $z->api('POST', 'habit-log', ['habit' => $id['habits'], 'date' => '2027-02-10', 'on' => true]); ok('başkasının alışkanlığı', $z->code, 404);
    $z->api('POST', 'skip-event', ['id' => $id['events'], 'date' => '2027-02-10']); ok('başkasının etkinliği', $z->code, 404);
    $z->req('GET', "/notlar/{$id['notes']}"); ok('başkasının notu', $z->code, 404);
    $z->req('GET', '/yonetim'); ok('yönetim kapalı', $z->code, 404);
    $z->api('POST', 'holidays', ['date' => '2027-01-02', 'name' => 'x']); ok('tatil ekleyemez', $z->code, 403);
    $r = $a->api('PATCH', "tasks/{$id['tasks']}", ['title' => 'Yeni', 'user_id' => 1, 'id' => 1]); ok('izinsiz alan yok sayılır', [$r['title'], (int) $r['id']], ['Yeni', $id['tasks']]);

    $good = $a->csrf; $a->csrf = 'yanlis'; $a->api('POST', 'tasks', ['title' => 'x']); ok('CSRF', $a->code, 403); $a->csrf = $good;
    foreach ([['tasks', ['title' => '']], ['tasks', ['title' => 'x', 'date' => '2027-02-30']], ['transactions', ['amount' => 'abc'] + $make['transactions']], ['events', ['end_date' => '2027-01-01'] + $make['events']],
        ['events', ['color' => 'red;x'] + $make['events']], ['birthdays', ['name' => 'x', 'month' => 2, 'day' => 30]], ['checklist', ['period' => "2027' OR 1"] + $make['checklist']], ['tasks', ['title' => ['x']]]] as [$r, $d]) { $a->api('POST', $r, $d); ok("geçersiz $r", $a->code, 422); }

    $t = $a->api('PATCH', "tasks/{$id['tasks']}", ['done' => true]); ok('tekrar eden görev sıradakini açar', $t['next_id'] > 0);
    ok('sıradaki tarih', str_contains($a->req('GET', '/gun/2027-02-17'), 'Yeni'));
    $a->api('PATCH', "tasks/{$id['tasks']}", ['done' => false]); ok('geri alınca sıradaki kalkar', str_contains($a->req('GET', '/gun/2027-02-17'), 'value="Yeni"'), false);

    foreach ([['day', ['date' => '2027-02-10', 'field' => 'mood', 'value' => 4]], ['slot', ['date' => '2027-02-10', 'hour' => 9, 'value' => 'Spor']], ['text', ['key' => 'vision:2027', 'value' => 'Ev']], ['habit-log', ['habit' => $id['habits'], 'date' => '2027-02-10', 'on' => true]], ['skip-event', ['id' => $id['events'], 'date' => '2027-02-17']]] as [$p, $d]) { $a->api('POST', $p, $d); ok($p, $a->code, 200); }
    ok('atlanan gün görünmez', str_contains($a->req('GET', '/gun/2027-02-17'), 'Toplantı'), false);
    ok('sonraki hafta görünür', str_contains($a->req('GET', '/gun/2027-02-24'), 'Toplantı'));
    ok('XSS kaçışlı', str_contains($a->req('GET', '/gun/2027-02-10'), '<b>x</b>'), false);
    ok('Excel formülü etkisiz', str_contains($a->req('GET', '/butce-2027.csv'), "'=1+1;Market;1250,50"));
    ok('% joker değil', str_contains($a->req('GET', '/ara?q=' . urlencode('%%')), 'class="card"'), false);
    ok('arama', str_contains($a->req('GET', '/ara?q=100%25'), '>Not</a>'));

    $u = Db::one('SELECT * FROM users WHERE email=?', [$a->mail]);
    $ics = (new Client($base))->req('GET', "/takvim/{$u['feed_token']}.ics"); $flat = str_replace("\r\n ", '', $ics);
    ok('ICS satır ≤75 bayt', max(array_map('strlen', explode("\r\n", $ics))) <= 75);
    ok('ICS içerik', str_contains($flat, 'SUMMARY:Toplantı\; önemli\, ç') && str_contains($flat, 'EXDATE;TZID=Europe/Istanbul:20270217T100000') && str_contains($flat, 'RRULE:FREQ=WEEKLY'));

    $strip = function (string $j): array { $x = json_decode($j, true); unset($x['exported_at']); array_walk_recursive($x, function (&$v, $k) { if (in_array($k, ['id', 'habit_id', 'event_id', 'next_id'], true)) $v = 0; }); return $x; };
    $json = $a->req('GET', '/yedek.json'); $f = tempnam(sys_get_temp_dir(), 'pl');
    file_put_contents($f, $json); $z->form('/ayarlar', ['action' => 'import', 'file' => new CURLFile($f)]); ok('yedek geri yüklenir', $strip($z->req('GET', '/yedek.json')) == $strip($json));
    file_put_contents($f, '{"format":"planner","version":1,"tasks":[{"title":"x","date":"bozuk"}]}'); $z->form('/ayarlar', ['action' => 'import', 'file' => new CURLFile($f)]); ok('bozuk yedek veriyi bozmaz', $strip($z->req('GET', '/yedek.json')) == $strip($json));
    unlink($f);

    /* 2FA, şifre sıfırlama, deneme sınırı */
    $a->form('/ayarlar', ['action' => 'totp_start']); preg_match('/aria-label="Anahtar"/', $p = $a->req('GET', '/ayarlar')); preg_match('/value="([A-Z2-7 ]{39})"/', $p, $x);
    $sec = str_replace(' ', '', $x[1] ?? ''); $a->form('/ayarlar', ['action' => 'totp_confirm', 'code' => $used = Totp::code($sec, intdiv(time(), 30))]);
    preg_match('~<pre>(\w+)~', $a->req('GET', '/ayarlar'), $rc);
    $l = new Client($base); $l->token('/giris'); $l->form('/giris', ['email' => $a->mail, 'password' => $pw]); $l->req('GET', '/gorevler'); ok('kodsuz girilmez', $l->code, 302);
    $l->token('/giris/kod'); $l->form('/giris/kod', ['code' => $used]); $l->req('GET', '/gorevler'); ok('kullanılmış kod geçmez', $l->code, 302);
    $l->token('/giris/kod'); $l->form('/giris/kod', ['code' => $rc[1] ?? '']); $l->req('GET', '/gorevler'); ok('kurtarma kodu', $l->code, 200);
    $k = Auth::token((int) $u['id'], 'reset', '+1 hour'); $l = new Client($base); $l->token("/sifre-sifirla?k=$k"); $l->form('/sifre-sifirla', ['k' => $k, 'password' => 'yeni-sifre-12345']);
    ok('sıfırlama bağlantısı tek kullanımlık', Auth::useToken($k, 'reset'), null); $a->req('GET', '/gorevler'); ok('sıfırlama eski oturumu kapatır', $a->code, 302);
    for ($i = 0; $i < 7; $i++) { $l->token('/giris'); $l->form('/giris', ['email' => $z->mail, 'password' => 'yanlis']); }
    ok('deneme sınırı', str_contains($l->req('GET', '/giris'), 'Çok fazla deneme'));
} finally {
    foreach ($users as $c) Db::q('DELETE FROM users WHERE email=?', [$c->mail]);
}
ok('silinen hesabın verisi kalmaz', (int) Db::val('SELECT COUNT(*) FROM tasks WHERE user_id NOT IN (SELECT id FROM users)'), 0);
echo $fail ? "$fail / $n kontrol başarısız\n" : "$n kontrolün tümü geçti\n";
exit($fail ? 1 : 0);

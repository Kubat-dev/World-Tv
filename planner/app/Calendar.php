<?php
declare(strict_types=1);

final class Calendar
{
    public const MONTHS = [1 => 'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    public const MSHORT = [1 => 'OCA', 'ŞUB', 'MAR', 'NİS', 'MAY', 'HAZ', 'TEM', 'AĞU', 'EYL', 'EKİ', 'KAS', 'ARA'];
    public const DAYS = [1 => 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
    public const DSHORT = [1 => 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

    /** Her yıl aynı olan günler: [ay, gün, ad, tür, yarım gün] */
    private const FIXED = [
        [1, 1, 'Yılbaşı', 'official', 0], [4, 23, 'Ulusal Egemenlik ve Çocuk Bayramı', 'official', 0],
        [5, 1, 'Emek ve Dayanışma Günü', 'official', 0], [5, 19, "Atatürk'ü Anma, Gençlik ve Spor Bayramı", 'official', 0],
        [7, 15, 'Demokrasi ve Millî Birlik Günü', 'official', 0], [8, 30, 'Zafer Bayramı', 'official', 0],
        [10, 28, 'Cumhuriyet Bayramı arifesi', 'official', 1], [10, 29, 'Cumhuriyet Bayramı', 'official', 0],
        [2, 14, 'Sevgililer Günü', 'special', 0], [3, 8, 'Dünya Kadınlar Günü', 'special', 0], [3, 18, 'Çanakkale Zaferi', 'special', 0],
        [11, 10, "Atatürk'ü Anma Günü", 'special', 0], [11, 24, 'Öğretmenler Günü', 'special', 0], [12, 31, 'Yılbaşı gecesi', 'special', 0],
    ];

    public static function valid(string $d): bool
    {
        return (bool) preg_match('/^(19|20|21)\d\d-\d\d-\d\d$/', $d) && checkdate((int) substr($d, 5, 2), (int) substr($d, 8, 2), (int) substr($d, 0, 4));
    }
    public static function add(string $d, string $rel): string { return (new DateTimeImmutable($d))->modify($rel)->format('Y-m-d'); }
    public static function diff(string $a, string $b): int { return (int) (new DateTimeImmutable($a))->diff(new DateTimeImmutable($b))->format('%r%a'); }
    public static function dow(string $d): int { return (int) date('N', strtotime($d)); }
    public static function monday(string $d): string { return self::add($d, '-' . (self::dow($d) - 1) . ' days'); }
    public static function range(string $a, string $b): array
    {
        $o = [];
        for ($d = $a; $d <= $b; $d = self::add($d, '+1 day')) $o[] = $d;
        return $o;
    }

    public static function human(string $d, bool $year = false, bool $day = false): string
    {
        $t = strtotime($d);
        return date('j ', $t) . self::MONTHS[(int) date('n', $t)] . ($year ? date(' Y', $t) : '') . ($day ? ' ' . self::DAYS[(int) date('N', $t)] : '');
    }
    public static function span(string $a, string $b): string
    {
        return substr($a, 0, 7) === substr($b, 0, 7) ? (int) substr($a, 8) . ($a === $b ? '' : ' – ' . (int) substr($b, 8)) . ' ' . self::MONTHS[(int) substr($a, 5, 2)]
            : self::human($a) . ' – ' . self::human($b);
    }

    /** @return array<string, list<array{name:string,type:string,half:int}>> */
    public static function holidays(string $from, string $to): array
    {
        static $cache = [];
        if (isset($cache["$from$to"])) return $cache["$from$to"];
        $rows = Db::all('SELECT date,name,type,half FROM holidays WHERE date BETWEEN ? AND ? ORDER BY id', [$from, $to]);
        for ($y = (int) substr($from, 0, 4); $y <= (int) substr($to, 0, 4); $y++) {
            foreach (self::FIXED as [$m, $d, $n, $t, $h]) $rows[] = ['date' => sprintf('%d-%02d-%02d', $y, $m, $d), 'name' => $n, 'type' => $t, 'half' => $h];
            $rows[] = ['date' => date('Y-m-d', strtotime("second sunday of may $y")), 'name' => 'Anneler Günü', 'type' => 'special', 'half' => 0];
            $rows[] = ['date' => date('Y-m-d', strtotime("third sunday of june $y")), 'name' => 'Babalar Günü', 'type' => 'special', 'half' => 0];
        }
        $o = [];
        foreach ($rows as $r) if ($r['date'] >= $from && $r['date'] <= $to) $o[$r['date']][] = ['name' => $r['name'], 'type' => $r['type'], 'half' => (int) $r['half']];
        ksort($o);
        return $cache["$from$to"] = $o;
    }

    /** O gün izin almanın maliyeti: 0 (zaten tatil), 0.5 (arife) ya da 1 */
    public static function workCost(string $d, array $hol): float
    {
        if (self::dow($d) >= 6) return 0;
        $c = 1.0;
        foreach ($hol[$d] ?? [] as $h) if ($h['type'] === 'official') $c = min($c, $h['half'] ? 0.5 : 0.0);
        return $c;
    }

    public static function leaveDays(string $a, string $b): float
    {
        $hol = self::holidays($a, $b);
        return array_sum(array_map(fn($d) => self::workCost($d, $hol), self::range($a, $b)));
    }

    /** Resmî tatilleri hafta sonuna en fazla 2 günlük izinle bağlayan uzun tatiller */
    public static function bridges(int $year): array
    {
        $days = self::range(($year - 1) . '-12-20', ($year + 1) . '-01-12');
        $hol = self::holidays($days[0], end($days));
        $cost = array_map(fn($d) => self::workCost($d, $hol), $days);
        $n = count($days);
        $out = [];
        for ($i = 0; $i < $n; $i++) {
            if ($cost[$i] > 0 || self::dow($days[$i]) >= 6 || !str_starts_with($days[$i], (string) $year)) continue;
            [$a, $b, $leave] = [$i, $i, []];
            foreach ([-1, 1] as $s) {
                $p = $i;
                while (true) {
                    while (isset($cost[$p + $s]) && $cost[$p + $s] == 0) $p += $s;
                    $gap = []; $q = $p + $s;
                    while (isset($cost[$q]) && $cost[$q] > 0) { $gap[] = $q; $q += $s; }
                    if (!isset($cost[$q]) || array_sum(array_map(fn($g) => $cost[$g], $gap)) > 2) break;
                    array_push($leave, ...$gap);
                    $p = $q;
                }
                if ($s < 0) $a = $p; else $b = $p;
            }
            if ($b - $a + 1 >= 3) {
                sort($leave);
                $out[$days[$a]] = ['from' => $days[$a], 'to' => $days[$b], 'days' => $b - $a + 1,
                    'cost' => array_sum(array_map(fn($g) => $cost[$g], $leave)), 'leave' => array_map(fn($g) => $days[$g], $leave)];
            }
            $i = $b;
        }
        return array_values($out);
    }

    /** Tekrarlayan bir etkinliğin [$from,$to] aralığına değen başlangıç tarihleri */
    public static function occurrences(array $ev, string $from, string $to, array $skip = []): array
    {
        $s = $ev['start_date'];
        $len = max(0, self::diff($s, $ev['end_date']));
        $hit = fn(string $d) => $d <= $to && self::add($d, "+$len days") >= $from && !in_array($d, $skip, true);
        if ($ev['repeat_every'] === 'none') return $hit($s) ? [$s] : [];
        $until = $ev['repeat_until'] && $ev['repeat_until'] < $to ? $ev['repeat_until'] : $to;
        $gap = max(0, self::diff($s, $from) - $len);
        $n = match ($ev['repeat_every']) { 'daily' => $gap, 'weekly' => intdiv($gap, 7), 'monthly' => max(0, intdiv($gap, 31) - 1), default => max(0, intdiv($gap, 366) - 1) };
        [$y, $m, $day] = array_map('intval', explode('-', $s));
        for ($o = []; ; $n++) {
            if ($ev['repeat_every'] === 'daily' || $ev['repeat_every'] === 'weekly') $d = self::add($s, '+' . $n * ($ev['repeat_every'] === 'daily' ? 1 : 7) . ' days');
            else {
                $mm = $m - 1 + ($ev['repeat_every'] === 'monthly' ? $n : 12 * $n);
                $d = sprintf('%d-%02d-%02d', $y + intdiv($mm, 12), $mm % 12 + 1, $day);
                if (substr($d, 0, 7) > substr($until, 0, 7)) break;
                if (!self::valid($d)) continue;      // 31 çekmeyen aylar atlanır
            }
            if ($d > $until) break;
            if ($hit($d)) $o[] = $d;
        }
        return $o;
    }

    /** Günlere dağıtılmış etkinlikler, görevler, doğum günleri, izinler ve tatiller */
    public static function load(int $uid, string $from, string $to): array
    {
        $o = ['events' => [], 'tasks' => [], 'birthdays' => [], 'leaves' => [], 'holidays' => self::holidays($from, $to)];
        foreach (self::events($uid, $from, $to) as $ev) {
            $len = self::diff($ev['start_date'], $ev['end_date']);
            foreach (self::range(max($from, $ev['on']), min($to, self::add($ev['on'], "+$len days"))) as $d) $o['events'][$d][] = $ev;
        }
        foreach ($o['events'] as &$l) usort($l, fn($a, $b) => strcmp($a['start_time'] ?? '', $b['start_time'] ?? ''));
        unset($l);
        foreach (Db::all('SELECT * FROM tasks WHERE user_id=? AND date BETWEEN ? AND ? ORDER BY priority DESC, id', [$uid, $from, $to]) as $t) $o['tasks'][$t['date']][] = $t;
        $b = Db::all('SELECT * FROM birthdays WHERE user_id=?', [$uid]);
        for ($y = (int) substr($from, 0, 4); $y <= (int) substr($to, 0, 4); $y++) foreach ($b as $r) {
            $d = self::birthdayOn($r, $y);
            if ($d >= $from && $d <= $to) $o['birthdays'][$d][] = $r + ['age' => $r['year'] ? $y - $r['year'] : null];
        }
        foreach (Db::all('SELECT * FROM leaves WHERE user_id=? AND start_date<=? AND end_date>=?', [$uid, $to, $from]) as $l)
            foreach (self::range(max($from, $l['start_date']), min($to, $l['end_date'])) as $d) $o['leaves'][$d] = $l;
        return $o;
    }

    public static function birthdayOn(array $b, int $y): string
    {
        $day = checkdate((int) $b['month'], (int) $b['day'], $y) ? $b['day'] : 28;   // 29 Şubat
        return sprintf('%d-%02d-%02d', $y, $b['month'], $day);
    }

    /** Her tekrar ayrı satır; 'on' o tekrarın başlangıç günü */
    public static function events(int $uid, string $from, string $to): array
    {
        $rows = Db::all("SELECT * FROM events WHERE user_id=? AND start_date<=? AND (repeat_every<>'none' OR end_date>=?) ORDER BY start_date", [$uid, $to, $from]);
        $skip = [];
        foreach (Db::all('SELECT s.* FROM event_skips s JOIN events e ON e.id=s.event_id WHERE e.user_id=?', [$uid]) as $s) $skip[$s['event_id']][] = $s['date'];
        $o = [];
        foreach ($rows as $r) foreach (self::occurrences($r, $from, $to, $skip[$r['id']] ?? []) as $d) $o[] = $r + ['on' => $d];
        return $o;
    }

    public static function nextRepeat(string $d, string $every): string
    {
        if ($every === 'weekday') { do { $d = self::add($d, '+1 day'); } while (self::dow($d) >= 6); return $d; }
        if ($every === 'daily' || $every === 'weekly') return self::add($d, $every === 'daily' ? '+1 day' : '+7 days');
        [$y, $m, $day] = array_map('intval', explode('-', $d));
        $every === 'yearly' ? $y++ : $m++;
        if ($m > 12) { $m = 1; $y++; }
        return sprintf('%d-%02d-%02d', $y, $m, min($day, (int) date('t', mktime(0, 0, 0, $m, 1, $y))));
    }

    public static function ics(array $u): string
    {
        $esc = fn(?string $s) => str_replace(["\\", "\r\n", "\n", "\r", ',', ';'], ['\\\\', '\n', '\n', '\n', '\,', '\;'], (string) $s);
        $day = fn(string $d) => str_replace('-', '', $d);
        $off = (new DateTimeImmutable('now', new DateTimeZone($u['timezone'])))->format('O');
        $tz = $u['timezone'];
        $L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Planner//TR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' . $esc((string) cfg('app.name')), "X-WR-TIMEZONE:$tz",
            'BEGIN:VTIMEZONE', "TZID:$tz", 'BEGIN:STANDARD', 'DTSTART:19700101T000000', "TZOFFSETFROM:$off", "TZOFFSETTO:$off", 'END:STANDARD', 'END:VTIMEZONE'];
        $stamp = gmdate('Ymd\THis\Z');
        $add = function (string $uid, array $lines) use (&$L, $stamp): void { array_push($L, 'BEGIN:VEVENT', "UID:$uid@planner", "DTSTAMP:$stamp", ...[...$lines, 'END:VEVENT']); };
        $skips = [];
        foreach (Db::all('SELECT s.* FROM event_skips s JOIN events e ON e.id=s.event_id WHERE e.user_id=?', [$u['id']]) as $s) $skips[$s['event_id']][] = $s['date'];
        foreach (Db::all('SELECT * FROM events WHERE user_id=?', [$u['id']]) as $e) {
            $tm = fn(string $t) => 'T' . str_replace(':', '', $t);
            $x = $e['start_time']
                ? ["DTSTART;TZID=$tz:" . $day($e['start_date']) . $tm($e['start_time']), "DTEND;TZID=$tz:" . $day($e['end_date']) . $tm($e['end_time'] ?? $e['start_time'])]
                : ['DTSTART;VALUE=DATE:' . $day($e['start_date']), 'DTEND;VALUE=DATE:' . $day(self::add($e['end_date'], '+1 day'))];
            $x[] = 'SUMMARY:' . $esc($e['title']);
            if ($e['location'] !== '') $x[] = 'LOCATION:' . $esc($e['location']);
            if ($e['note']) $x[] = 'DESCRIPTION:' . $esc($e['note']);
            if ($e['repeat_every'] !== 'none') {
                $x[] = 'RRULE:FREQ=' . strtoupper($e['repeat_every']) . ($e['repeat_until'] ? ';UNTIL=' . ($e['start_time']
                    ? (new DateTimeImmutable($e['repeat_until'] . ' 23:59:59', new DateTimeZone($tz)))->setTimezone(new DateTimeZone('UTC'))->format('Ymd\THis\Z') : $day($e['repeat_until'])) : '');
                foreach ($skips[$e['id']] ?? [] as $s) $x[] = $e['start_time'] ? "EXDATE;TZID=$tz:" . $day($s) . $tm($e['start_time']) : 'EXDATE;VALUE=DATE:' . $day($s);
            }
            if ($e['remind_min'] !== null) array_push($x, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' . $esc($e['title']), "TRIGGER:-PT{$e['remind_min']}M", 'END:VALARM');
            $add("e{$e['id']}", $x);
        }
        foreach (Db::all('SELECT * FROM birthdays WHERE user_id=?', [$u['id']]) as $b) {
            $d = sprintf('%d%02d%02d', $b['year'] ?: 2024, $b['month'], $b['day']);
            $add("b{$b['id']}", ["DTSTART;VALUE=DATE:$d", 'SUMMARY:' . $esc($b['name'] . ' doğum günü'), 'RRULE:FREQ=YEARLY', 'TRANSP:TRANSPARENT']);
        }
        foreach (Db::all('SELECT * FROM leaves WHERE user_id=?', [$u['id']]) as $l)
            $add("l{$l['id']}", ['DTSTART;VALUE=DATE:' . $day($l['start_date']), 'DTEND;VALUE=DATE:' . $day(self::add($l['end_date'], '+1 day')), 'SUMMARY:' . $esc('İzin' . ($l['note'] ? ': ' . $l['note'] : ''))]);
        $y = (int) date('Y');
        foreach (self::holidays("$y-01-01", ($y + 1) . '-12-31') as $d => $hs) foreach ($hs as $h)
            $add('h' . md5($d . $h['name']), ['DTSTART;VALUE=DATE:' . $day($d), 'DTEND;VALUE=DATE:' . $day(self::add($d, '+1 day')), 'SUMMARY:' . $esc($h['name']), 'TRANSP:TRANSPARENT']);
        $L[] = 'END:VCALENDAR';
        return implode("\r\n", array_map([self::class, 'fold'], $L)) . "\r\n";
    }

    /** RFC 5545: satır en fazla 75 bayt, UTF-8 harf bölünmez */
    private static function fold(string $l): string
    {
        $o = '';
        while (strlen($l) > 73) { $c = mb_strcut($l, 0, 73); $o .= $c . "\r\n "; $l = substr($l, strlen($c)); }
        return $o . $l;
    }
}

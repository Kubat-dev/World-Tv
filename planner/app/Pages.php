<?php
declare(strict_types=1);

/** Planlayıcı sayfaları */
final class Pages
{
    private static function texts(string $like): array { return Db::pairs('SELECT page_key, body FROM page_texts WHERE user_id=? AND page_key LIKE ?', [Auth::id(), $like]); }
    private static function items(string $scope, string $period): array
    {
        return Db::all('SELECT * FROM checklist WHERE user_id=? AND scope=? AND period LIKE ? ORDER BY id', [Auth::id(), $scope, $period]);
    }
    private static function check(string $d): string { return Calendar::valid($d) ? $d : throw new AppError('Böyle bir gün yok.', 404); }
    private static function year(string $y): int { return $y >= 1901 && $y <= 2198 ? (int) $y : throw new AppError('Bu yıl desteklenmiyor.', 404); }

    public static function day(string $d): never
    {
        self::check($d);
        $uid = Auth::id(); $u = Auth::user();
        $tasks = Db::all('SELECT * FROM tasks WHERE user_id=? AND date=? ORDER BY id', [$uid, $d]);
        page('day', [
            'title' => Calendar::human($d), 'd' => $d, 'm' => (int) substr($d, 5, 2), 'year' => (int) substr($d, 0, 4),
            'cal' => Calendar::load($uid, $d, $d),
            'top' => array_filter($tasks, fn($t) => $t['priority']), 'todo' => array_filter($tasks, fn($t) => !$t['priority']),
            'entry' => Db::one('SELECT * FROM day_entries WHERE user_id=? AND date=?', [$uid, $d]) ?? [],
            'slots' => Db::pairs('SELECT hour, body FROM day_slots WHERE user_id=? AND date=?', [$uid, $d]),
            'habits' => Db::all('SELECT h.*, l.date AS logged FROM habits h LEFT JOIN habit_logs l ON l.habit_id=h.id AND l.date=? WHERE h.user_id=? AND h.archived=0 ORDER BY h.id', [$d, $uid]),
            'late' => $d === today() ? (int) Db::val('SELECT COUNT(*) FROM tasks WHERE user_id=? AND done=0 AND date < ?', [$uid, $d]) : 0,
            'focus' => (int) Db::val('SELECT SUM(minutes) FROM focus_sessions WHERE user_id=? AND date=?', [$uid, $d]),
        ]);
    }

    public static function week(string $d): never
    {
        $a = Calendar::monday(self::check($d));
        $b = Calendar::add($a, '+6 days');
        $thu = Calendar::add($a, '+3 days');
        $period = date('o-\WW', strtotime($a));
        page('week', ['title' => Calendar::span($a, $b), 'a' => $a, 'b' => $b, 'm' => (int) substr($thu, 5, 2), 'year' => (int) substr($thu, 0, 4), 'period' => $period,
            'cal' => Calendar::load(Auth::id(), $a, $b), 'items' => self::items('week', $period)]);
    }

    private static function month(string $ym): array
    {
        self::check("$ym-01");
        return ['ym' => $ym, 'm' => (int) substr($ym, 5), 'year' => (int) substr($ym, 0, 4), 'first' => "$ym-01", 'last' => date('Y-m-t', strtotime("$ym-01")),
            'prev' => substr(Calendar::add("$ym-01", '-1 month'), 0, 7), 'next' => substr(Calendar::add("$ym-01", '+1 month'), 0, 7)];
    }

    public static function monthCal(string $ym): never
    {
        $v = self::month($ym);
        $a = Calendar::monday($v['first']);
        $b = Calendar::add(Calendar::monday($v['last']), '+6 days');
        page('month', $v + ['title' => Calendar::MONTHS[$v['m']] . ' ' . $v['year'], 'a' => $a, 'b' => $b, 'cal' => Calendar::load(Auth::id(), $a, $b),
            'focus' => self::texts("focus:$ym")["focus:$ym"] ?? '', 'remember' => self::items('remember', $ym)]);
    }

    public static function monthGoals(string $ym): never
    {
        $v = self::month($ym); $uid = Auth::id();
        $logs = [];
        foreach (Db::all('SELECT l.* FROM habit_logs l JOIN habits h ON h.id=l.habit_id WHERE h.user_id=? AND l.date BETWEEN ? AND ?', [$uid, Calendar::add($v['first'], '-366 days'), $v['last']]) as $l) $logs[$l['habit_id']][$l['date']] = true;
        $habits = Db::all('SELECT * FROM habits WHERE user_id=? AND (archived=0 OR id IN (SELECT habit_id FROM habit_logs WHERE date BETWEEN ? AND ?)) ORDER BY id', [$uid, $v['first'], $v['last']]);
        page('month_goals', $v + ['title' => Calendar::MONTHS[$v['m']] . ' hedefleri', 'items' => self::items('month', $ym), 'habits' => $habits, 'logs' => $logs, 'texts' => self::texts("%:$ym"),
            'archived' => Db::all('SELECT * FROM habits WHERE user_id=? AND archived=1 ORDER BY name', [$uid])]);
    }

    /** Seri: bugünden (ya da ay sonundan) geriye kesintisiz gün sayısı. Bugün henüz işaretlenmediyse dünden başlar. */
    public static function streak(array $logs, string $end): int
    {
        $d = min($end, today());
        if (!isset($logs[$d])) $d = Calendar::add($d, '-1 day');
        for ($n = 0; isset($logs[$d]); $n++) $d = Calendar::add($d, '-1 day');
        return $n;
    }

    public static function monthBudget(string $ym): never
    {
        $v = self::month($ym); $uid = Auth::id();
        $rows = ['income' => [], 'fixed' => [], 'expense' => [], 'saving' => []];
        $sum = ['income' => 0.0, 'fixed' => 0.0, 'expense' => 0.0, 'saving' => 0.0];
        $cats = [];
        foreach (Db::all('SELECT * FROM transactions WHERE user_id=? AND date BETWEEN ? AND ? ORDER BY date, id', [$uid, $v['first'], $v['last']]) as $t) {
            $rows[$t['type']][] = $t;
            $sum[$t['type']] += (float) $t['amount'];
            if (in_array($t['type'], ['fixed', 'expense'], true)) { $c = $t['category'] ?: ($t['type'] === 'fixed' ? 'Sabit giderler' : 'Diğer'); $cats[$c] = ($cats[$c] ?? 0) + (float) $t['amount']; }
        }
        arsort($cats);
        page('month_budget', $v + ['title' => Calendar::MONTHS[$v['m']] . ' bütçesi', 'rows' => $rows, 'sum' => $sum, 'cats' => $cats,
            'limits' => Db::all('SELECT * FROM budget_limits WHERE user_id=? ORDER BY category', [$uid]),
            'known' => Db::q("SELECT DISTINCT category FROM transactions WHERE user_id=? AND category<>'' ORDER BY category LIMIT 100", [$uid])->fetchAll(PDO::FETCH_COLUMN)]);
    }

    public static function yearCal(string $y): never
    {
        $y = self::year($y);
        $c = Calendar::load(Auth::id(), "$y-01-01", "$y-12-31");
        page('year', ['title' => "$y takvimi", 'year' => $y, 'cal' => $c]);
    }

    public static function holidays(string $y): never
    {
        $y = self::year($y);
        $used = 0.0;
        $leaves = Db::all('SELECT * FROM leaves WHERE user_id=? AND start_date<=? AND end_date>=? ORDER BY start_date', [Auth::id(), "$y-12-31", "$y-01-01"]);
        foreach ($leaves as &$l) { $l['cost'] = Calendar::leaveDays(max("$y-01-01", $l['start_date']), min("$y-12-31", $l['end_date'])); $used += $l['cost']; }
        unset($l);
        page('holidays', ['title' => 'Tatiller ve izin planı', 'year' => $y, 'hol' => Calendar::holidays("$y-01-01", "$y-12-31"), 'bridges' => Calendar::bridges($y), 'leaves' => $leaves, 'used' => $used,
            'hasReligious' => (bool) Db::val('SELECT 1 FROM holidays WHERE date BETWEEN ? AND ? LIMIT 1', ["$y-01-01", "$y-12-31"])]);
    }

    public static function yearGoals(string $y): never
    {
        $y = self::year($y);
        page('year_goals', ['title' => 'Yılın hedefleri', 'year' => $y, 'items' => self::items('year', (string) $y), 'vision' => self::texts("vision:$y")["vision:$y"] ?? '']);
    }
    public static function quarters(string $y): never
    {
        $y = self::year($y);
        page('quarters', ['title' => 'Dört çeyrek', 'year' => $y, 'items' => self::items('quarter', "$y-Q_"), 'texts' => self::texts("quarter:$y-Q_")]);
    }

    public static function tasks(): never
    {
        $uid = Auth::id(); $t = today();
        $q = fn(string $w, array $p = [], string $o = 'date, id') => Db::all("SELECT * FROM tasks WHERE user_id=? AND $w ORDER BY $o LIMIT 200", [$uid, ...$p]);
        page('tasks', ['title' => 'Görevler', 'groups' => [
            'late' => $q('done=0 AND date < ?', [$t]), 'today' => $q('done=0 AND date = ?', [$t]), 'inbox' => $q('done=0 AND date IS NULL'),
            'next' => $q('done=0 AND date > ?', [$t]), 'done' => array_slice($q('done=1', [], 'done_at DESC'), 0, 50)]]);
    }

    public static function birthdays(): never
    {
        $by = [];
        foreach (Db::all('SELECT * FROM birthdays WHERE user_id=? ORDER BY month, day, name', [Auth::id()]) as $b) {
            $y = (int) date('Y');
            $on = Calendar::birthdayOn($b, $y);
            if ($on < today()) $on = Calendar::birthdayOn($b, ++$y);
            $by[] = $b + ['on' => $on, 'left' => Calendar::diff(today(), $on), 'age' => $b['year'] ? $y - $b['year'] : null];
        }
        page('birthdays', ['title' => 'Doğum günleri', 'list' => $by]);
    }
    public static function media(): never { page('media', ['title' => 'Kitap, film, dizi', 'list' => Db::all("SELECT * FROM media WHERE user_id=? ORDER BY FIELD(status,'active','planned','done'), finished_on DESC, id", [Auth::id()])]); }

    public static function notes(?string $id = null): never
    {
        $list = Db::all('SELECT id,title,pinned,updated_at,LEFT(body,140) AS excerpt FROM notes WHERE user_id=? ORDER BY pinned DESC, updated_at DESC, id DESC', [Auth::id()]);
        $note = $id ? (Db::one('SELECT * FROM notes WHERE id=? AND user_id=?', [$id, Auth::id()]) ?? throw new AppError('Not bulunamadı.', 404)) : null;
        page('notes', ['title' => 'Notlar', 'list' => $list, 'note' => $note]);
    }

    public static function search(): never
    {
        $s = trim((string) (is_string($_GET['q'] ?? null) ? $_GET['q'] : ''));
        $r = [];
        if (mb_strlen($s) >= 2) {
            $l = '%' . addcslashes($s, '%_\\') . '%'; $uid = Auth::id();
            $add = function (string $kind, array $rows, callable $link) use (&$r): void { foreach ($rows as $x) $r[$kind][] = ['t' => $x['t'], 's' => $x['s'] ?? '', 'u' => url($link($x))]; };
            $day = fn($x) => '/gun/' . $x['d'];
            $add('Görevler', Db::all('SELECT title t, note s, date d FROM tasks WHERE user_id=? AND (title LIKE ? OR note LIKE ? OR category LIKE ?) ORDER BY date DESC LIMIT 30', [$uid, $l, $l, $l]), fn($x) => $x['d'] ? $day($x) : '/gorevler');
            $add('Etkinlikler', Db::all("SELECT title t, CONCAT_WS(' ', location, note) s, start_date d FROM events WHERE user_id=? AND (title LIKE ? OR note LIKE ? OR location LIKE ?) ORDER BY start_date DESC LIMIT 30", [$uid, $l, $l, $l]), $day);
            $add('Gün sayfaları', Db::all("SELECT date t, CONCAT_WS(' ', win, notes) s, date d FROM day_entries WHERE user_id=? AND (notes LIKE ? OR win LIKE ?) ORDER BY date DESC LIMIT 30", [$uid, $l, $l]), $day);
            $add('Saat planı', Db::all('SELECT body t, date s, date d FROM day_slots WHERE user_id=? AND body LIKE ? ORDER BY date DESC LIMIT 30', [$uid, $l]), $day);
            $add('Notlar', Db::all('SELECT title t, body s, id FROM notes WHERE user_id=? AND (title LIKE ? OR body LIKE ?) ORDER BY updated_at DESC LIMIT 30', [$uid, $l, $l]), fn($x) => '/notlar/' . $x['id']);
            $add('Bütçe', Db::all("SELECT title t, CONCAT(category,' ',date) s, date d FROM transactions WHERE user_id=? AND (title LIKE ? OR category LIKE ?) ORDER BY date DESC LIMIT 30", [$uid, $l, $l]), fn($x) => '/ay/' . substr($x['d'], 0, 7) . '/butce');
            $add('Hedefler', Db::all('SELECT title t, period s, scope, period FROM checklist WHERE user_id=? AND title LIKE ? LIMIT 30', [$uid, $l]), fn($x) => match ($x['scope']) {
                'year' => "/yil/{$x['period']}/hedefler", 'quarter' => '/yil/' . substr($x['period'], 0, 4) . '/ceyrekler', 'month' => "/ay/{$x['period']}/hedef", 'remember' => "/ay/{$x['period']}",
                default => '/hafta/' . date('Y-m-d', strtotime(str_replace('-W', 'W', $x['period']))) });
            $add('Doğum günleri', Db::all('SELECT name t, note s FROM birthdays WHERE user_id=? AND (name LIKE ? OR note LIKE ?) LIMIT 30', [$uid, $l, $l]), fn() => '/dogum-gunleri');
            $add('Kitap, film, dizi', Db::all('SELECT title t, creator s FROM media WHERE user_id=? AND (title LIKE ? OR creator LIKE ? OR note LIKE ?) LIMIT 30', [$uid, $l, $l, $l]), fn() => '/liste');
        }
        page('search', ['title' => 'Ara', 'q' => $s, 'results' => $r]);
    }

    public static function stats(string $y): never
    {
        $y = self::year($y); $uid = Auth::id(); [$a, $b] = ["$y-01-01", "$y-12-31"];
        $money = array_fill(1, 12, ['in' => 0.0, 'out' => 0.0, 'save' => 0.0]);
        foreach (Db::all('SELECT MONTH(date) m, type, SUM(amount) s FROM transactions WHERE user_id=? AND date BETWEEN ? AND ? GROUP BY m, type', [$uid, $a, $b]) as $r)
            $money[$r['m']][match ($r['type']) { 'income' => 'in', 'saving' => 'save', default => 'out' }] += (float) $r['s'];
        $done = array_replace(array_fill(1, 12, 0), Db::pairs('SELECT MONTH(done_at), COUNT(*) FROM tasks WHERE user_id=? AND done=1 AND done_at BETWEEN ? AND ? GROUP BY 1', [$uid, $a, "$b 23:59:59"]));
        $days = [];
        foreach (Db::all('SELECT date, energy, mood, water FROM day_entries WHERE user_id=? AND date BETWEEN ? AND ?', [$uid, $a, $b]) as $r) $days[$r['date']] = $r;
        page('stats', ['title' => "$y özeti", 'year' => $y, 'money' => $money, 'done' => $done, 'days' => $days,
            'planned' => (int) Db::val('SELECT COUNT(*) FROM tasks WHERE user_id=? AND date BETWEEN ? AND ?', [$uid, $a, min($b, today())]),
            'plannedDone' => (int) Db::val('SELECT COUNT(*) FROM tasks WHERE user_id=? AND done=1 AND date BETWEEN ? AND ?', [$uid, $a, min($b, today())]),
            'goals' => Db::one("SELECT COUNT(*) n, COALESCE(SUM(done),0) d FROM checklist WHERE user_id=? AND scope='year' AND period=?", [$uid, $y]),
            'focus' => (int) Db::val('SELECT SUM(minutes) FROM focus_sessions WHERE user_id=? AND date BETWEEN ? AND ?', [$uid, $a, $b]),
            'media' => Db::pairs("SELECT type, COUNT(*) FROM media WHERE user_id=? AND status='done' AND finished_on BETWEEN ? AND ? GROUP BY type", [$uid, $a, $b]),
            'habits' => Db::all('SELECT h.name, h.target, h.created_at, COUNT(l.date) n, MIN(l.date) f FROM habits h LEFT JOIN habit_logs l ON l.habit_id=h.id AND l.date BETWEEN ? AND ? WHERE h.user_id=? AND h.archived=0 GROUP BY h.id ORDER BY n DESC', [$a, $b, $uid])]);
    }

    public static function csv(string $y): never
    {
        self::year($y);
        header('Content-Type: text/csv; charset=utf-8');
        header("Content-Disposition: attachment; filename=\"butce-$y.csv\"");
        $f = fopen('php://output', 'w');
        fwrite($f, "\xEF\xBB\xBF");   // Excel Türkçe karakterleri doğru açsın
        $row = fn(array $r) => fputcsv($f, $r, ';', '"', '');
        // '=' ile başlayan hücreyi Excel formül sanmasın
        $safe = fn(string $s) => preg_match('/^[=+\-@\t\r]/', $s) ? "'" . $s : $s;
        $row(['Tarih', 'Tür', 'Açıklama', 'Kategori', 'Tutar']);
        $n = ['income' => 'Gelir', 'fixed' => 'Sabit gider', 'expense' => 'Harcama', 'saving' => 'Birikim'];
        foreach (Db::all('SELECT * FROM transactions WHERE user_id=? AND date BETWEEN ? AND ? ORDER BY date, id', [Auth::id(), "$y-01-01", "$y-12-31"]) as $t)
            $row([$t['date'], $n[$t['type']], $safe($t['title']), $safe($t['category']), str_replace('.', ',', $t['amount'])]);
        exit;
    }
}

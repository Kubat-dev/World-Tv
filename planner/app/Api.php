<?php
declare(strict_types=1);

/** Arayüzün kullandığı JSON uçları. Her sorgu oturumdaki kullanıcıyla sınırlıdır. */
final class Api
{
    private const REPEAT = 'none,daily,weekly,monthly,yearly';

    /** kaynak => [alan => kural]; burada olmayan alan yazılamaz. '!' zorunlu alan demektir. */
    private const RES = [
        'tasks' => ['title' => '!str:255', 'date' => 'date?', 'priority' => 'bool', 'category' => 'str:60', 'note' => 'text', 'repeat_every' => 'enum:none,daily,weekday,weekly,monthly,yearly', 'done' => 'bool'],
        'events' => ['title' => '!str:255', 'start_date' => '!date', 'start_time' => 'time?', 'end_date' => 'date', 'end_time' => 'time?', 'location' => 'str:190', 'note' => 'text',
            'color' => 'color', 'repeat_every' => 'enum:' . self::REPEAT, 'repeat_until' => 'date?', 'remind_min' => 'int?:0,10080'],
        'checklist' => ['scope' => '!enum:year,quarter,month,remember,week', 'period' => '!re:/^\d{4}(-(\d\d|Q[1-4]|W\d\d))?$/', 'area' => 'str:20', 'title' => '!str:255', 'done' => 'bool'],
        'habits' => ['name' => '!str:80', 'target' => 'int:1,7', 'archived' => 'bool'],
        'transactions' => ['type' => '!enum:income,fixed,expense,saving', 'date' => '!date', 'title' => '!str:190', 'category' => 'str:60', 'amount' => '!money'],
        'budget_limits' => ['category' => '!str:60', 'amount' => '!money'],
        'birthdays' => ['name' => '!str:120', 'month' => '!int:1,12', 'day' => '!int:1,31', 'year' => 'int?:1900,2100', 'note' => 'str:255'],
        'media' => ['type' => 'enum:book,film,series', 'title' => '!str:190', 'creator' => 'str:120', 'status' => 'enum:planned,active,done', 'rating' => 'int:0,5', 'note' => 'text', 'finished_on' => 'date?'],
        'notes' => ['title' => 'str:190', 'body' => 'long', 'pinned' => 'bool'],
        'leaves' => ['start_date' => '!date', 'end_date' => '!date', 'note' => 'str:190'],
        'focus_sessions' => ['date' => '!date', 'minutes' => '!int:1,240'],
        'holidays' => ['date' => '!date', 'name' => '!str:120', 'type' => 'enum:official,religious,special', 'half' => 'bool'],
    ];

    public static function handle(string $method, string $path): never
    {
        $uid = Auth::id();
        if ($method !== 'GET') csrf_check();
        $in = [];
        if ($method !== 'GET' && ($raw = (string) file_get_contents('php://input')) !== '') {
            $in = json_decode($raw, true);
            if (!is_array($in)) throw new AppError('İstek okunamadı.', 400);
        }
        $p = explode('/', $path);
        if ($method === 'GET' && $path === 'reminders') json_out(self::reminders($uid));
        if ($method === 'POST' && count($p) === 1 && method_exists(self::class, $fn = 'do' . str_replace('-', '', ucwords($path, '-')))) {
            self::$fn($uid, $in);
            json_out(['ok' => true]);
        }
        $res = $p[0];
        if (!isset(self::RES[$res])) throw new AppError('Bulunamadı.', 404);
        $own = ['user_id' => $uid];
        if ($res === 'holidays') {
            if (Auth::user()['role'] !== 'admin') throw new AppError('Bu işlem için yönetici olmalısın.', 403);
            $own = [];
        }
        if ($method === 'POST' && count($p) === 1) json_out(self::create($res, $in, $own), 201);
        $id = ctype_digit($p[1] ?? '') && count($p) === 2 ? (int) $p[1] : throw new AppError('Bulunamadı.', 404);
        $row = Db::one("SELECT * FROM `$res` WHERE id=?" . ($own ? ' AND user_id=?' : ''), [$id, ...array_values($own)]) ?? throw new AppError('Kayıt bulunamadı. Silinmiş olabilir.', 404);
        if ($method === 'PATCH') json_out(self::patch($res, $row, $in, $own));
        if ($method === 'DELETE') {
            Db::q("DELETE FROM `$res` WHERE id=?", [$id]);
            json_out(['deleted' => array_intersect_key($row, self::RES[$res])]);
        }
        throw new AppError('Desteklenmeyen işlem.', 405);
    }

    private static function create(string $res, array $in, array $own): array
    {
        if ($res === 'events') $in += ['end_date' => $in['start_date'] ?? null];
        $d = self::clean($res, $in, true);
        $d = self::rules($res, $d, null);
        try { $id = Db::insert($res, $d + $own); }
        catch (PDOException $e) { throw $e->getCode() === '23000' ? new AppError('Bu kayıt zaten var.') : $e; }
        return Db::one("SELECT * FROM `$res` WHERE id=?", [$id]);
    }

    private static function patch(string $res, array $row, array $in, array $own): array
    {
        $d = self::clean($res, $in, false);
        if (!$d) throw new AppError('Değişecek bir alan yok.');
        $d = self::rules($res, $d, $row);
        Db::tx(function () use ($res, $row, &$d): void {
            if ($res === 'tasks' && isset($d['done']) && $d['done'] !== (int) $row['done']) $d = self::toggleTask($row, $d);
            try { Db::update($res, $d, ['id' => $row['id']]); }
            catch (PDOException $e) { throw $e->getCode() === '23000' ? new AppError('Bu kayıt zaten var.') : $e; }
        });
        return Db::one("SELECT * FROM `$res` WHERE id=?", [$row['id']]);
    }

    /** Tekrarlayan görev bitince sıradakini açar; geri alınırsa açtığını kaldırır. */
    private static function toggleTask(array $row, array $d): array
    {
        $t = $d + $row;
        $d['done_at'] = $d['done'] ? date('Y-m-d H:i:s') : null;
        if ($d['done'] && $t['repeat_every'] !== 'none' && $t['date'] && !$t['next_id']) {
            $d['next_id'] = Db::insert('tasks', array_intersect_key($t, array_flip(['user_id', 'title', 'priority', 'category', 'note', 'repeat_every']))
                + ['date' => Calendar::nextRepeat($t['date'], $t['repeat_every'])]);
        } elseif (!$d['done'] && $row['next_id']) {
            Db::q('DELETE FROM tasks WHERE id=? AND user_id=? AND done=0', [$row['next_id'], $row['user_id']]);
            $d['next_id'] = null;
        }
        return $d;
    }

    /** Alanlar arası kurallar */
    private static function rules(string $res, array $d, ?array $row): array
    {
        $v = $d + ($row ?? []);
        if ($res === 'events') {
            if (empty($v['start_time'])) $d['end_time'] = $v['end_time'] = null;
            if ($v['end_date'] < $v['start_date']) throw new AppError('Bitiş tarihi başlangıçtan önce olamaz.');
            if (!empty($v['end_time']) && $v['end_date'] === $v['start_date'] && substr($v['end_time'], 0, 5) < substr($v['start_time'], 0, 5)) throw new AppError('Bitiş saati başlangıçtan önce olamaz.');
            if (Calendar::diff($v['start_date'], $v['end_date']) > 366) throw new AppError('Bir etkinlik en fazla bir yıl sürebilir.');
        }
        if ($res === 'leaves') {
            if ($v['end_date'] < $v['start_date']) throw new AppError('Bitiş tarihi başlangıçtan önce olamaz.');
            if (Calendar::diff($v['start_date'], $v['end_date']) > 366) throw new AppError('İzin en fazla bir yıl olabilir.');
        }
        if ($res === 'birthdays' && !checkdate((int) $v['month'], (int) $v['day'], (int) (($v['year'] ?? 0) ?: 2024))) throw new AppError('Böyle bir tarih yok.');
        if ($res === 'media' && isset($d['status'])) {
            if ($d['status'] !== 'done') $d['finished_on'] = null;
            elseif (empty($v['finished_on'])) $d['finished_on'] = today();
        }
        if ($res === 'tasks' && !$row && !empty($d['done'])) $d['done_at'] = date('Y-m-d H:i:s');
        return $d;
    }

    private static function clean(string $res, array $in, bool $new): array
    {
        $o = [];
        foreach (self::RES[$res] as $f => $rule) {
            $req = $rule[0] === '!';
            if (!array_key_exists($f, $in)) {
                if ($new && $req) throw new AppError('Eksik alan: ' . $f);
                continue;
            }
            $o[$f] = self::value($in[$f], ltrim($rule, '!'), $req);
        }
        return $o;
    }

    private static function value(mixed $v, string $rule, bool $req): mixed
    {
        if (is_array($v)) throw new AppError('Geçersiz değer.');
        [$t, $arg] = explode(':', $rule, 2) + ['', ''];
        $s = is_bool($v) ? (string) (int) $v : trim((string) $v);
        if (str_ends_with($t, '?')) { $t = substr($t, 0, -1); if ($s === '') return null; }
        if ($req && $s === '') throw new AppError('Boş bırakılamaz.');
        $bad = fn(string $m) => throw new AppError($m);
        switch ($t) {
            case 'str': return mb_strlen($s) <= (int) $arg ? $s : $bad("En fazla $arg karakter yazabilirsin.");
            case 'text': return strlen($s) <= 20000 ? $s : $bad('Metin çok uzun.');
            case 'long': return strlen($s) <= 500000 ? $s : $bad('Not çok uzun.');
            case 'bool': return in_array($s, ['1', 'true', 'on'], true) ? 1 : 0;
            case 'date': return Calendar::valid($s) ? $s : $bad('Geçerli bir tarih seç.');
            case 'time': return preg_match('/^([01]\d|2[0-3]):[0-5]\d(:\d\d)?$/', $s) ? substr($s, 0, 5) . ':00' : $bad('Geçerli bir saat yaz.');
            case 'int':
                [$a, $b] = array_map('intval', explode(',', $arg));
                return preg_match('/^\d{1,6}$/', $s) && $s >= $a && $s <= $b ? (int) $s : $bad("$a ile $b arasında bir sayı yaz.");
            case 'money': $m = parse_money($s); return $m !== null ? $m : $bad('Tutarı 1.250,50 gibi yaz.');
            case 'color': return preg_match('/^#[0-9a-f]{6}$/i', $s) ? strtolower($s) : $bad('Geçersiz renk.');
            case 'enum': return in_array($s, explode(',', $arg), true) ? $s : $bad('Geçersiz seçim.');
            case 're': return preg_match($arg, $s) ? $s : $bad('Geçersiz değer.');
        }
        throw new LogicException($rule);
    }

    private static function date(array $in): string { return self::value($in['date'] ?? '', 'date', true); }

    /** Gün sayfasının tekil alanları */
    private static function doDay(int $uid, array $in): void
    {
        $rules = ['notes' => 'text', 'win' => 'text', 'water' => 'int:0,30', 'energy' => 'int:0,5', 'mood' => 'int:0,5'];
        $f = (string) ($in['field'] ?? '');
        if (!isset($rules[$f])) throw new AppError('Geçersiz alan.');
        Db::upsert('day_entries', ['user_id' => $uid, 'date' => self::date($in), $f => self::value($in['value'] ?? '', $rules[$f], false)], [$f]);
    }

    private static function doSlot(int $uid, array $in): void
    {
        $k = [$uid, self::date($in), self::value($in['hour'] ?? '', 'int:0,23', true)];
        $b = self::value($in['value'] ?? '', 'str:255', false);
        if ($b === '') Db::q('DELETE FROM day_slots WHERE user_id=? AND date=? AND hour=?', $k);
        else Db::upsert('day_slots', ['user_id' => $k[0], 'date' => $k[1], 'hour' => $k[2], 'body' => $b], ['body']);
    }

    private static function doText(int $uid, array $in): void
    {
        $k = self::value($in['key'] ?? '', 're:/^(vision|quarter|focus|good|change):\d{4}(-(\d\d|Q[1-4]))?$/', true);
        $b = self::value($in['value'] ?? '', 'text', false);
        if ($b === '') Db::q('DELETE FROM page_texts WHERE user_id=? AND page_key=?', [$uid, $k]);
        else Db::upsert('page_texts', ['user_id' => $uid, 'page_key' => $k, 'body' => $b], ['body']);
    }

    private static function doHabitLog(int $uid, array $in): void
    {
        $id = (int) ($in['habit'] ?? 0);
        $d = self::date($in);
        if (!Db::val('SELECT 1 FROM habits WHERE id=? AND user_id=?', [$id, $uid])) throw new AppError('Alışkanlık bulunamadı.', 404);
        if (!empty($in['on'])) Db::q('INSERT IGNORE INTO habit_logs VALUES (?,?)', [$id, $d]);
        else Db::q('DELETE FROM habit_logs WHERE habit_id=? AND date=?', [$id, $d]);
    }

    /** Geçmişte kalan bitmemiş işleri bugüne taşır */
    private static function doRollover(int $uid): void
    {
        $n = Db::q('UPDATE tasks SET date=?, priority=0 WHERE user_id=? AND done=0 AND date < ?', [today(), $uid, today()])->rowCount();
        json_out(['ok' => true, 'message' => "$n iş bugüne taşındı."]);
    }

    private static function doCopyFixed(int $uid, array $in): void
    {
        $m = self::value($in['month'] ?? '', 're:/^(19|20|21)\d\d-(0[1-9]|1[0-2])$/', true);
        $prev = Calendar::add("$m-01", '-1 month');
        $last = (int) date('t', strtotime("$m-01"));
        $n = 0;
        Db::tx(function () use ($uid, $m, $prev, $last, &$n): void {
            $have = Db::q("SELECT CONCAT(type,'|',title) FROM transactions WHERE user_id=? AND type IN ('income','fixed') AND date BETWEEN ? AND ?", [$uid, "$m-01", "$m-$last"])->fetchAll(PDO::FETCH_COLUMN);
            foreach (Db::all("SELECT * FROM transactions WHERE user_id=? AND type IN ('income','fixed') AND date BETWEEN ? AND LAST_DAY(?) ORDER BY id", [$uid, $prev, $prev]) as $t) {
                if (in_array("{$t['type']}|{$t['title']}", $have, true)) continue;
                Db::insert('transactions', ['user_id' => $uid, 'type' => $t['type'], 'title' => $t['title'], 'category' => $t['category'], 'amount' => $t['amount'],
                    'date' => sprintf('%s-%02d', $m, min($last, (int) substr($t['date'], 8)))]);
                $n++;
            }
        });
        json_out(['ok' => true, 'message' => $n ? "$n satır geçen aydan kopyalandı." : 'Geçen ayda kopyalanacak yeni satır yok.']);
    }

    /** Tekrarlayan etkinliğin yalnızca bir gününü kaldırır */
    private static function doSkipEvent(int $uid, array $in): void
    {
        if (!Db::val('SELECT 1 FROM events WHERE id=? AND user_id=?', [(int) ($in['id'] ?? 0), $uid])) throw new AppError('Etkinlik bulunamadı.', 404);
        Db::q('INSERT IGNORE INTO event_skips VALUES (?,?)', [(int) $in['id'], self::date($in)]);
    }

    /** Açık sekmede tarayıcı bildirimi için: hatırlatma vakti gelmiş, henüz başlamamış etkinlikler */
    private static function reminders(int $uid): array
    {
        return array_map(fn($e) => ['key' => $e['id'] . ':' . $e['on'], 'title' => $e['title'], 'body' => $e['when'], 'url' => url('/gun/' . $e['on'])], self::due($uid));
    }

    public static function due(int $uid): array
    {
        $o = [];
        $now = time();
        foreach (Calendar::events($uid, today(), Calendar::add(today(), '+8 days')) as $e) {
            if ($e['remind_min'] === null || $e['on'] < today()) continue;
            $at = strtotime($e['on'] . ' ' . ($e['start_time'] ?? '09:00'));
            if ($now >= $at - 60 * $e['remind_min'] && $now < $at + 300)
                $o[] = $e + ['when' => Calendar::human($e['on'], false, true) . ($e['start_time'] ? ', ' . substr($e['start_time'], 0, 5) : '') . ($e['location'] !== '' ? ' · ' . $e['location'] : '')];
        }
        return $o;
    }
}

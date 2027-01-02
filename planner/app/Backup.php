<?php
declare(strict_types=1);

/** Kullanıcının tüm verisini JSON olarak verir ve aynı dosyadan geri yükler. */
final class Backup
{
    private const TABLES = ['tasks', 'events', 'checklist', 'page_texts', 'day_entries', 'day_slots', 'habits', 'transactions', 'budget_limits', 'birthdays', 'media', 'notes', 'leaves', 'focus_sessions'];
    private const CHILD = ['habit_logs' => ['habits', 'habit_id'], 'event_skips' => ['events', 'event_id']];

    public static function export(int $uid): array
    {
        $o = ['format' => 'planner', 'version' => 1, 'exported_at' => date('c')];
        foreach (self::TABLES as $t) $o[$t] = array_map(function ($r) { unset($r['user_id']); return $r; }, Db::all("SELECT * FROM `$t` WHERE user_id=?", [$uid]));
        foreach (self::CHILD as $t => [$parent, $fk]) $o[$t] = Db::all("SELECT c.* FROM `$t` c JOIN `$parent` p ON p.id=c.$fk WHERE p.user_id=?", [$uid]);
        return $o;
    }

    public static function import(int $uid, string $json): int
    {
        $in = json_decode($json, true);
        if (!is_array($in) || ($in['format'] ?? '') !== 'planner' || ($in['version'] ?? 0) !== 1) throw new AppError('Bu dosya bir planlayıcı yedeği değil.');
        try {
            return Db::tx(function () use ($uid, $in): int {
                $n = 0; $map = [];
                foreach (self::TABLES as $t) {
                    Db::q("DELETE FROM `$t` WHERE user_id=?", [$uid]);
                    $cols = Db::q("SHOW COLUMNS FROM `$t`")->fetchAll(PDO::FETCH_COLUMN);
                    foreach ($in[$t] ?? [] as $r) {
                        $old = $r['id'] ?? null;
                        unset($r['id'], $r['user_id'], $r['next_id']);
                        $new = Db::insert($t, array_intersect_key($r, array_flip($cols)) + ['user_id' => $uid]);
                        if ($old !== null) $map[$t][$old] = $new;
                        $n++;
                    }
                }
                foreach (self::CHILD as $t => [$parent, $fk]) foreach ($in[$t] ?? [] as $r)
                    if (isset($map[$parent][$r[$fk]])) { Db::insert($t, [$fk => $map[$parent][$r[$fk]], 'date' => $r['date']]); $n++; }
                return $n;
            });
        } catch (PDOException | TypeError $e) {
            throw new AppError('Yedek bozuk görünüyor. Mevcut verilerin olduğu gibi duruyor.');
        }
    }
}

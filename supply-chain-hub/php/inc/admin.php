<?php
/** The admin panel: one shared password, and every read and write behind it. */
declare(strict_types=1);

const COOKIE = 'hub_admin';
const SESSION_HOURS = 12;

/** The signature covers the password hash, so a new password ends every open session. */
function sign(string $until): string { return hash_hmac('sha256', $until . config()['admin'], config()['secret']); }
function is_admin(): bool
{
    [$until, $signature] = explode('.', (string) ($_COOKIE[COOKIE] ?? ''), 2) + ['', ''];
    return ctype_digit($until) && (int) $until > time() && hash_equals(sign($until), $signature);
}
function set_session(string $value, int $until): void
{
    $_COOKIE[COOKIE] = $value;
    setcookie(COOKIE, $value, ['expires' => $until, 'path' => base() . '/', 'httponly' => true, 'samesite' => 'Strict', 'secure' => https()]);
}
/** "ok", "wrong", or "wait" after too many attempts from one address or overall. */
function api_login(string $password): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $since = gmdate('Y-m-d H:i:s', time() - 900);
    if (value('SELECT COUNT(*) FROM {login_attempt} WHERE ip = ? AND createdAt > ?', [$ip, $since]) >= 5 || value('SELECT COUNT(*) FROM {login_attempt} WHERE createdAt > ?', [$since]) >= 50) return 'wait';
    if (!password_verify($password, config()['admin'])) {
        q('INSERT INTO {login_attempt} (ip, createdAt) VALUES (?, UTC_TIMESTAMP())', [$ip]);
        q('DELETE FROM {login_attempt} WHERE createdAt < ?', [$since]);
        return 'wrong';
    }
    q('DELETE FROM {login_attempt} WHERE ip = ?', [$ip]);
    $until = time() + SESSION_HOURS * 3600;
    set_session($until . '.' . sign((string) $until), $until);
    return 'ok';
}
function api_logout(): void { set_session('', 1); }
function api_isAdmin(): bool { return is_admin(); }

/* ---- Reads ---- */
function like(string $q): string { return '%' . addcslashes(mb_substr($q, 0, 100), '%_\\') . '%'; }
function admin_adminItems(array $f): array
{
    $where = ['1 = 1'];
    $args = [];
    foreach (['kind' => 'kind', 'status' => 'verification', 'state' => 'publishState'] as $key => $column) if (!empty($f[$key]) && is_string($f[$key])) { $where[] = "$column = ?"; $args[] = $f[$key]; }
    if (!empty($f['q']) && is_string($f['q'])) { $where[] = '(nameEn LIKE ? OR nameTr LIKE ? OR slug LIKE ? OR abbreviation LIKE ?)'; array_push($args, ...array_fill(0, 4, like($f['q']))); }
    $where = implode(' AND ', $where);
    $total = (int) value("SELECT COUNT(*) FROM {item} WHERE $where", $args);
    $pages = max(1, (int) ceil($total / 50));
    $page = min($pages, max(1, (int) ($f['page'] ?? 1)));
    $rows = rows("SELECT id, slug, kind, nameEn, nameTr, verification, publishState, updatedAt FROM {item} WHERE $where ORDER BY updatedAt DESC, nameEn LIMIT 50 OFFSET " . ($page - 1) * 50, $args);
    return ['rows' => array_map(fn($r) => ['updatedAt' => iso($r['updatedAt'])] + $r, $rows), 'total' => $total, 'page' => $page, 'pages' => $pages];
}
function admin_adminFind(string $q): array
{
    $q = trim($q);
    return $q === '' ? [] : rows('SELECT slug, nameEn, kind FROM {item} WHERE nameEn LIKE ? OR nameTr LIKE ? OR slug LIKE ? OR abbreviation = ? ORDER BY nameEn LIMIT 10', [like($q), like($q), like($q), $q]);
}
function admin_adminItem(string $slug): ?array
{
    $r = row('SELECT id, kind, nameEn, verification, version FROM {item} WHERE slug = ?', [$slug]);
    if (!$r) return null;
    $versions = rows('SELECT version, snapshot, note, createdAt FROM {item_version} WHERE itemId = ? ORDER BY version DESC LIMIT 51', [$r['id']]);
    return $r + ['versions' => array_map(fn($v) => ['snapshot' => json_decode($v['snapshot']), 'createdAt' => iso($v['createdAt'])] + $v, $versions)];
}
function admin_adminCategories(): array { return with_count('items', rows('SELECT c.*, (SELECT COUNT(*) FROM {item} i WHERE i.categoryId = c.id) n FROM {category} c ORDER BY c.position')); }
function admin_adminCategory(string $id): ?array
{
    $c = with_count('items', rows('SELECT c.*, (SELECT COUNT(*) FROM {item} i WHERE i.categoryId = c.id) n FROM {category} c WHERE c.id = ?', [$id]))[0] ?? null;
    return $c ? $c + ['subcategories' => rows('SELECT * FROM {subcategory} WHERE categoryId = ? ORDER BY position', [$id])] : null;
}
function admin_adminSources(): array { return with_count('citations', rows('SELECT s.*, (SELECT COUNT(*) FROM {citation} c WHERE c.sourceId = s.id) n FROM {source} s ORDER BY s.title')); }
function admin_adminSource(string $id): ?array { return with_count('citations', rows('SELECT s.*, (SELECT COUNT(*) FROM {citation} c WHERE c.sourceId = s.id) n FROM {source} s WHERE s.id = ?', [$id]))[0] ?? null; }

/* ---- Writes. Each returns what src/lib/admin.ts calls an Outcome. ---- */
function outcome(callable $work): array
{
    try {
        return transaction($work);
    } catch (Invalid $e) {
        return ['ok' => false, 'issues' => $e->issues];
    } catch (ContentError $e) {
        return ['ok' => false, 'message' => $e->getMessage()];
    }
}
/** $base is the version the form was opened with, or null for a new entry. */
function admin_saveItem($input, ?int $base, string $note): array
{
    return outcome(function () use ($input, $base, $note) {
        $i = check_item($input);
        $row = row('SELECT id, version FROM {item} WHERE slug = ? FOR UPDATE', [$i->slug]);
        if ($base === null && $row) throw invalid('slug', 'taken');
        if ($base !== null && !$row) throw new ContentError('gone');
        if ($row && $row['version'] !== $base) throw new ContentError('conflict');
        $before = $row ? snapshot($row['id']) : null;
        $words = fn($x) => [$x->name, $x->def, $x->detail, $x->equipment ?? null];
        // A check covers the text as it was; changed text needs a new check or none.
        if (isset($before->verified, $i->verified) && same($before->verified, $i->verified) && !same($words($before), $words($i))) throw invalid('verified', 'stale');
        $note = mb_substr(trim($note), 0, 200);
        $changed = save_item($i, true, $note === '' ? null : $note);
        save_links($i);
        q('DELETE FROM {removed} WHERE name = ?', ["item:$i->slug"]);
        return ['ok' => true, 'version' => ($row['version'] ?? 0) + ($changed ? 1 : 0), 'unchanged' => !$changed];
    });
}
function admin_deleteItem(string $slug): array { return outcome(function () use ($slug) { delete_item($slug); return ['ok' => true]; }); }

function admin_saveCategory($input, bool $isNew): array
{
    return outcome(function () use ($input, $isNew) {
        $c = check('category', $input);
        $row = row('SELECT * FROM {category} WHERE id = ? FOR UPDATE', [$c->id]);
        if ($isNew && $row) throw invalid('id', 'taken');
        if (!$isNew && !$row) throw new ContentError('gone');
        $ids = array_column($c->subs, 'id');
        if (count(array_unique($ids)) !== count($ids) || value('SELECT COUNT(*) FROM {subcategory} WHERE categoryId <> ? AND id IN (' . marks($ids) . ')', [$c->id, ...$ids])) throw invalid('subs', 'taken');
        $old = rows('SELECT s.*, (SELECT COUNT(*) FROM {item} i WHERE i.subcategoryId = s.id) n FROM {subcategory} s WHERE s.categoryId = ?', [$c->id]);
        foreach ($old as $s) if (!in_array($s['id'], $ids, true)) {
            if ($s['n']) throw invalid('subs', 'inUse');
            q('DELETE FROM {subcategory} WHERE id = ?', [$s['id']]);
        }
        save_category($c, $row['position'] ?? 1 + (int) value('SELECT COALESCE(MAX(position), -1) FROM {category}'));
        q('DELETE FROM {removed} WHERE name = ?', ["category:$c->id"]);
        // Category names are part of what search looks at.
        foreach ($row ? rows('SELECT id FROM {item} WHERE categoryId = ?', [$c->id]) : [] as $i) save_search($i['id'], snapshot($i['id']));
        return ['ok' => true];
    });
}
function admin_deleteCategory(string $id): array
{
    return outcome(function () use ($id) {
        if (value('SELECT COUNT(*) FROM {item} WHERE categoryId = ?', [$id])) throw new ContentError('inUse');
        q('DELETE FROM {category} WHERE id = ?', [$id]);
        mark_removed("category:$id");
        return ['ok' => true];
    });
}
function admin_saveSource($input, bool $isNew): array
{
    return outcome(function () use ($input, $isNew) {
        $s = check('source', $input);
        $exists = value('SELECT 1 FROM {source} WHERE id = ?', [$s->id]);
        if ($isNew && $exists) throw invalid('id', 'taken');
        if (!$isNew && !$exists) throw new ContentError('gone');
        save_source($s);
        q('DELETE FROM {removed} WHERE name = ?', ["source:$s->id"]);
        return ['ok' => true];
    });
}
function admin_deleteSource(string $id): array
{
    return outcome(function () use ($id) {
        if (value('SELECT COUNT(*) FROM {citation} WHERE sourceId = ?', [$id])) throw new ContentError('inUse');
        q('DELETE FROM {source} WHERE id = ?', [$id]);
        mark_removed("source:$id");
        return ['ok' => true];
    });
}

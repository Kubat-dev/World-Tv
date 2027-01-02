<?php
/**
 * The only way content enters the database, used by the installer and the admin
 * panel; the counterpart of src/content/save.ts. Entries stay stdClass objects
 * here so that an empty {} is not stored as an empty list.
 */
declare(strict_types=1);

class ContentError extends RuntimeException {}
class Invalid extends RuntimeException
{
    public array $issues;
    public function __construct(array $issues) { parent::__construct('invalid'); $this->issues = $issues; }
}
function invalid(string $path, string $message): Invalid { return new Invalid([['path' => $path, 'message' => $message]]); }

const RELATION_KEYS = [
    'related' => 'RELATED_TO', 'partOf' => 'PART_OF', 'usedIn' => 'USED_IN', 'measuredBy' => 'MEASURED_BY', 'dependsOn' => 'DEPENDS_ON',
    'similar' => 'SIMILAR_TO', 'opposite' => 'OPPOSITE_OF', 'hasStep' => 'PROCESS_STEP', 'equipmentIn' => 'EQUIPMENT_USED_IN', 'confused' => 'CONFUSED_WITH',
];

/* ---- Structure: schema.json is made from src/content/schema.ts by scripts/php.ts ---- */
function issues($v, object $s, string $path = ''): array
{
    $at = fn($key) => $path === '' ? (string) $key : "$path.$key";
    $bad = fn($message) => [['path' => $path, 'message' => $message]];
    if (isset($s->anyOf) || isset($s->oneOf)) {
        $best = null;
        foreach ($s->anyOf ?? $s->oneOf as $option) {
            $found = issues($v, $option, $path);
            if (!$found) return [];
            // Of several shapes, report on the one with the same "kind".
            $same = !isset($option->properties->kind->const) || ($v->kind ?? null) === $option->properties->kind->const;
            if ($best === null || $same) $best = $found;
        }
        return $best;
    }
    if (property_exists($s, 'const') && $v !== $s->const) return $bad('invalid');
    if (isset($s->enum) && !in_array($v, $s->enum, true)) return $bad($v === '' ? 'required' : 'invalid');
    $types = ['string' => is_string($v), 'number' => is_int($v) || is_float($v), 'integer' => is_int($v), 'boolean' => is_bool($v), 'null' => $v === null, 'array' => is_array($v), 'object' => is_object($v)];
    if (isset($s->type) && !array_filter((array) $s->type, fn($t) => $types[$t])) return $bad($v === null ? 'required' : 'invalid');
    if (is_string($v)) {
        if (mb_strlen($v) < ($s->minLength ?? 0)) return $bad($v === '' ? 'required' : 'invalid');
        if (isset($s->pattern) && !preg_match('~' . str_replace('~', '\~', $s->pattern) . '~u', $v)) return $bad('invalid');
        if (($s->format ?? '') === 'uri' && !preg_match('~^https?://[^\s/]+~i', $v)) return $bad('invalid');
    } elseif (is_int($v) || is_float($v)) {
        if ((isset($s->minimum) && $v < $s->minimum) || (isset($s->exclusiveMinimum) && $v <= $s->exclusiveMinimum)) return $bad('invalid');
    } elseif (is_array($v)) {
        if (count($v) < ($s->minItems ?? 0)) return $bad('required');
        $out = [];
        foreach ($v as $i => $x) array_push($out, ...issues($x, $s->items, $at($i)));
        return $out;
    } elseif (is_object($v)) {
        $out = [];
        foreach ($s->required ?? [] as $key) if (!property_exists($v, $key)) $out[] = ['path' => $at($key), 'message' => 'required'];
        foreach ($v as $key => $x) {
            if (isset($s->propertyNames) && issues($key, $s->propertyNames)) $out[] = ['path' => $at($key), 'message' => 'invalid'];
            elseif (isset($s->properties->$key)) array_push($out, ...issues($x, $s->properties->$key, $at($key)));
            elseif (is_object($s->additionalProperties ?? null)) array_push($out, ...issues($x, $s->additionalProperties, $at($key)));
            else $out[] = ['path' => $at($key), 'message' => 'invalid'];
        }
        return $out;
    }
    return [];
}
function check(string $schema, $value): object
{
    static $all = null;
    $all ??= json_decode(file_get_contents(__DIR__ . '/schema.json'), false, 128, JSON_THROW_ON_ERROR);
    $found = issues($value, $all->$schema);
    if ($found) throw new Invalid($found);
    return $value;
}
/** Rules that reach across fields. The formulas of KPIs are tried out in the browser before they are sent. */
function check_item($value): object
{
    $i = check('item', $value);
    if (isset($i->verified) && !$i->src) throw invalid('verified', 'a verified item needs a cited source');
    if (isset($i->equipment) && $i->kind !== 'TERM') throw invalid('equipment', 'only terms can be equipment');
    foreach ($i->kind === 'COURSE' ? $i->detail->quiz : [] as $n => $x) if ($x->answer >= count($x->options)) throw invalid("detail.quiz.$n", 'answer points past the last option');
    return $i;
}

/** The same value with its keys in order, to compare two entries. */
function sorted($v)
{
    if (is_array($v)) return array_map('sorted', $v);
    if (!is_object($v)) return is_float($v) && floor($v) === $v && abs($v) < 1e15 ? (int) $v : $v;
    $a = array_map('sorted', get_object_vars($v));
    ksort($a, SORT_STRING);
    return (object) $a;
}
function same($a, $b): bool { return encode(sorted($a)) === encode(sorted($b)); }
function snapshot(int $id): ?object
{
    $json = value('SELECT snapshot FROM {item_version} WHERE itemId = ? ORDER BY version DESC LIMIT 1', [$id]);
    return $json === null ? null : json_decode($json, false, 64, JSON_THROW_ON_ERROR);
}

function save_search(int $id, object $i): void
{
    $r = row('SELECT c.nameEn, c.nameTr, s.nameEn subEn, s.nameTr subTr FROM {item} i JOIN {category} c ON c.id = i.categoryId LEFT JOIN {subcategory} s ON s.id = i.subcategoryId WHERE i.id = ?', [$id]);
    $category = implode(' ', $r);
    $flat = function ($v) use (&$flat): string { return is_string($v) ? $v : (is_array($v) || is_object($v) ? implode(' ', array_map($flat, array_values((array) $v))) : ''); };
    $body = $i->kind === 'TERM' ? [$i->detail->operation ?? null, $i->detail->purpose ?? null] : ($i->kind === 'PROCESS' ? array_column($i->detail->steps, 'name') : []);
    // People look for machines by what they are, not only by name.
    $syn = isset($i->equipment) ? [...$i->syn, 'Warehouse Equipment', 'Depo Ekipmanı'] : $i->syn;
    $names = '|' . fold($i->name->en) . '|' . fold($i->name->tr) . '|';
    $keywords = '|' . implode('|', array_map('fold', $syn)) . '|' . fold($category) . '|';
    q('REPLACE INTO {search} (itemId, abbr, names, keywords, body) VALUES (?, ?, ?, ?, ?)', [$id, fold($i->abbr ?? ''), $names, $keywords, fold($flat([$i->def, $body, $i->syn, $category, $i->name]))]);
    q('DELETE FROM {gram} WHERE itemId = ?', [$id]);
    $grams = array_map('strval', array_keys(array_fill_keys([...trigrams($names), ...trigrams($keywords)], true)));
    $args = [];
    foreach ($grams as $g) array_push($args, $g, $id);
    if ($grams) q('INSERT INTO {gram} (gram, itemId) VALUES ' . implode(',', array_fill(0, count($grams), '(?, ?)')), $args);
}

/**
 * Creates or updates one entry with its search row and a version snapshot. Links
 * are separate because they may point at entries that are saved later. Returns
 * false when nothing changed.
 */
function save_item(object $i, bool $admin, ?string $note): bool
{
    $old = row('SELECT id, kind, version, editedInAdmin FROM {item} WHERE slug = ? FOR UPDATE', [$i->slug]);
    if ($old && $old['kind'] !== $i->kind) throw new ContentError("$i->slug is already a {$old['kind']}");
    if ($old && same(snapshot($old['id']), $i)) return false;
    if (!category_row($i->category)) throw invalid('category', 'gone');
    if (isset($i->sub) && !value('SELECT 1 FROM {subcategory} WHERE id = ? AND categoryId = ?', [$i->sub, $i->category])) throw invalid('sub', 'gone');

    $d = $i->detail;
    $missing = $i->kind === 'TERM' && array_filter(['operation', 'principle', 'purpose', 'example', 'pros', 'cons', 'sentence'], fn($part) => !isset($d->$part));
    $verification = $missing ? 'DRAFT' : (isset($i->verified) ? 'VERIFIED' : 'SOURCE_PENDING');
    $sides = $i->kind === 'COMPARISON' ? resolve_slugs([$d->left, $d->right]) : [];
    $now = gmdate('Y-m-d H:i:s');
    $r = [
        'kind' => $i->kind, 'slug' => $i->slug, 'nameEn' => $i->name->en, 'nameTr' => $i->name->tr, 'abbreviation' => $i->abbr ?? null, 'categoryId' => $i->category, 'subcategoryId' => $i->sub ?? null,
        'definitionEn' => $i->def->en, 'definitionTr' => $i->def->tr, 'synonyms' => encode($i->syn), 'industries' => encode($i->ind), 'publishState' => $i->published ? 'PUBLISHED' : 'DRAFT',
        'verification' => $verification, 'verificationNote' => $i->verified->note ?? null, 'verifiedAt' => $verification === 'VERIFIED' ? $i->verified->date : null,
        'editedInAdmin' => (int) ($admin || ($old['editedInAdmin'] ?? 0)), 'version' => ($old['version'] ?? 0) + 1, 'updatedAt' => $now,
        'detail' => encode($d), 'equipment' => isset($i->equipment) ? encode($i->equipment) : null, 'equipmentGroup' => $i->equipment->group ?? null, 'kpiGroup' => $i->kind === 'KPI' ? $d->group : null,
        'leftId' => $sides ? $sides[$d->left] : null, 'rightId' => $sides ? $sides[$d->right] : null,
    ];
    if ($old) {
        $id = $old['id'];
        q('UPDATE {item} SET ' . implode(', ', array_map(fn($k) => "$k = ?", array_keys($r))) . ' WHERE id = ?', [...array_values($r), $id]);
    } else {
        $r['createdAt'] = $now;
        q('INSERT INTO {item} (' . implode(', ', array_keys($r)) . ') VALUES (' . marks($r) . ')', array_values($r));
        $id = (int) db()->lastInsertId();
    }
    save_search($id, $i);
    q('INSERT INTO {item_version} (itemId, version, snapshot, note, createdAt) VALUES (?, ?, ?, ?, ?)', [$id, $r['version'], encode($i), $note, $now]);
    return true;
}

/** Slug => id, in the order asked. */
function resolve_slugs(array $slugs): array
{
    $ids = array_column(rows('SELECT id, slug FROM {item} WHERE slug IN (' . marks($slugs) . ')', $slugs), 'id', 'slug');
    $missing = array_diff($slugs, array_keys($ids));
    if ($missing) throw new ContentError('Unknown item: ' . implode(', ', $missing));
    return $ids;
}

/** Replaces the outgoing links and citations: written ones, and those implied by steps, compared entries and course material. */
function save_links(object $i): void
{
    $links = array_intersect_key((array) $i->rel, RELATION_KEYS);
    $add = function (string $key, array $slugs) use (&$links) { if ($slugs) $links[$key] = [...($links[$key] ?? []), ...$slugs]; };
    if ($i->kind === 'PROCESS') $add('hasStep', array_column($i->detail->steps, 'ref'));
    if ($i->kind === 'COMPARISON') $add('related', [$i->detail->left, $i->detail->right]);
    if ($i->kind === 'COURSE') $add('related', [...$i->detail->cards, ...array_merge(...array_column($i->detail->lessons, 'refs'))]);
    $ids = resolve_slugs(array_values(array_unique([$i->slug, ...array_merge(...array_values($links))])));
    $from = $ids[$i->slug];
    q('DELETE FROM {relation} WHERE fromId = ?', [$from]);
    $args = [];
    foreach ($links as $key => $targets) foreach (array_unique($targets) as $t) array_push($args, $from, $ids[$t], RELATION_KEYS[$key]);
    if ($args) q('INSERT INTO {relation} (fromId, toId, type) VALUES ' . implode(',', array_fill(0, count($args) / 3, '(?, ?, ?)')), $args);
    q('DELETE FROM {citation} WHERE itemId = ?', [$from]);
    foreach (array_values(array_unique($i->src)) as $position => $source) {
        if (!value('SELECT 1 FROM {source} WHERE id = ?', [$source])) throw invalid('src', 'gone');
        q('INSERT INTO {citation} (itemId, sourceId, position) VALUES (?, ?, ?)', [$from, $source, $position]);
    }
}

/** The entry without any link to $slug, or null when it cannot exist without it (a comparison side). */
function without_ref(object $i, string $slug): ?object
{
    $keep = fn($list) => array_values(array_filter($list, fn($s) => $s !== $slug));
    foreach ($i->rel as $key => $list) { $i->rel->$key = $keep($list); if (!$i->rel->$key) unset($i->rel->$key); }
    if ($i->kind === 'COMPARISON' && in_array($slug, [$i->detail->left, $i->detail->right], true)) return null;
    if ($i->kind === 'PROCESS') foreach ($i->detail->steps as $s) if (($s->ref ?? null) === $slug) unset($s->ref);
    if ($i->kind === 'COURSE') {
        $i->detail->cards = $keep($i->detail->cards);
        foreach ($i->detail->lessons as $l) $l->refs = $keep($l->refs);
    }
    return $i;
}
/** Remembers a deletion, so that loading the content files again does not bring it back. */
function mark_removed(string $name): void { q('REPLACE INTO {removed} (name, removedAt) VALUES (?, UTC_TIMESTAMP())', [$name]); }

function delete_item(string $slug): void
{
    $id = value('SELECT id FROM {item} WHERE slug = ? FOR UPDATE', [$slug]);
    if ($id === null) throw new ContentError("Unknown item: $slug");
    $changed = [];
    foreach (rows('SELECT DISTINCT i.id, i.slug FROM {relation} r JOIN {item} i ON i.id = r.fromId WHERE r.toId = ? AND i.id <> ?', [$id, $id]) as $r) {
        $next = without_ref(snapshot($r['id']), $slug);
        if (!$next) throw new ContentError("The comparison {$r['slug']} needs this item. Delete or change the comparison first.");
        $changed[] = $next;
    }
    foreach ($changed as $i) { save_item($i, true, "link to deleted $slug removed"); save_links($i); }
    q('DELETE FROM {item} WHERE id = ?', [$id]);
    mark_removed("item:$slug");
}

function save_category(object $c, int $position): void
{
    q('INSERT INTO {category} (id, nameEn, nameTr, descriptionEn, descriptionTr, icon, position) VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE nameEn = VALUES(nameEn), nameTr = VALUES(nameTr), descriptionEn = VALUES(descriptionEn), descriptionTr = VALUES(descriptionTr), icon = VALUES(icon)',
        [$c->id, $c->name->en, $c->name->tr, $c->description->en, $c->description->tr, $c->icon, $position]);
    foreach ($c->subs as $p => $s) q('INSERT INTO {subcategory} (id, categoryId, nameEn, nameTr, position) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE nameEn = VALUES(nameEn), nameTr = VALUES(nameTr), position = VALUES(position)', [$s->id, $c->id, $s->name->en, $s->name->tr, $p]);
}
function save_source(object $s): void
{
    q('INSERT INTO {source} (id, title, publisher, url, published, kind, supportsEn, supportsTr) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), publisher = VALUES(publisher), url = VALUES(url), published = VALUES(published), kind = VALUES(kind), supportsEn = VALUES(supportsEn), supportsTr = VALUES(supportsTr)',
        [$s->id, $s->title, $s->publisher, $s->url, $s->published ?? null, $s->kind, $s->supports->en, $s->supports->tr]);
}

/**
 * Loads setup/content.json. Safe to run again: entries edited or deleted in the
 * panel stay as they are, and so do categories and sources that already exist.
 */
function import_content(): array
{
    $content = json_decode(file_get_contents(ROOT . '/setup/content.json'), false, 128, JSON_THROW_ON_ERROR);
    return transaction(function () use ($content) {
        $skip = array_flip([
            ...array_column(rows('SELECT name FROM {removed}'), 'name'),
            ...array_map(fn($r) => "category:{$r['id']}", rows('SELECT id FROM {category}')), ...array_map(fn($r) => "source:{$r['id']}", rows('SELECT id FROM {source}')),
            ...array_map(fn($r) => "item:{$r['slug']}", rows('SELECT slug FROM {item} WHERE editedInAdmin = 1')),
        ]);
        foreach ($content->categories as $n => $c) if (!isset($skip["category:$c->id"])) save_category($c, $n);
        foreach ($content->sources as $s) if (!isset($skip["source:$s->id"])) save_source($s);
        q('DELETE FROM {organization}');
        foreach ($content->organizations as $n => $o) q('INSERT INTO {organization} (id, name, nameTr, url, aboutEn, aboutTr, frameworks, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [$o->id, $o->name->en, $o->name->tr, $o->url, $o->about->en, $o->about->tr, encode($o->frameworks), $n]);
        q('DELETE FROM {abbreviation}');
        foreach ($content->abbreviations as $a) q('INSERT INTO {abbreviation} (abbr, expansionEn, expansionTr, sectorEn, sectorTr, termSlug) VALUES (?, ?, ?, ?, ?, ?)', [$a->abbr, $a->means->en, $a->means->tr, $a->sector->en, $a->sector->tr, $a->term ?? null]);
        // Comparisons come last in the file: they need both compared entries to exist.
        $items = array_filter($content->items, fn($i) => !isset($skip["item:$i->slug"]));
        $changed = array_filter($items, fn($i) => save_item($i, false, 'content files'));
        foreach ($changed as $i) save_links($i);
        return ['saved' => count($changed), 'unchanged' => count($items) - count($changed), 'kept' => count($content->items) - count($items)];
    });
}

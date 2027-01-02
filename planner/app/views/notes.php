<div class="head"><h1>Notlar</h1><button type="button" class="btn" data-new-note>Yeni not</button></div>
<div class="notes<?= $note ? ' open' : '' ?>">
<ul class="note-list"><?php foreach ($list as $n): ?><li><a href="<?= url("/notlar/{$n['id']}") ?>"<?= $note && $note['id'] === $n['id'] ? ' aria-current="true"' : '' ?>><strong><?= e($n['title'] ?: 'Başlıksız not') ?></strong><span><?= $n['pinned'] ? 'Sabit · ' : '' ?><?= e(mb_strimwidth((string) $n['excerpt'], 0, 80, '…')) ?></span></a></li><?php endforeach ?>
<?php if (!$list): ?><li class="muted">Henüz not yok.</li><?php endif ?></ul>
<?php if ($note): ?><section class="card note" data-res="notes" data-id="<?= $note['id'] ?>"><a class="back" href="<?= url('/notlar') ?>">‹ Tüm notlar</a>
<input class="note-title" data-f="title" maxlength="190" placeholder="Başlık" aria-label="Başlık" value="<?= e($note['title']) ?>">
<textarea class="ruled" data-f="body" rows="14" placeholder="Yazmaya başla, kendiliğinden kaydedilir." aria-label="Not"><?= e($note['body']) ?></textarea>
<p class="actions"><button type="button" class="btn ghost" data-patch="notes/<?= $note['id'] ?>" data-body="<?= j(['pinned' => 1 - $note['pinned']]) ?>"><?= $note['pinned'] ? 'Sabitlemeyi kaldır' : 'Üste sabitle' ?></button> <button type="button" class="btn danger" data-del data-go="<?= url('/notlar') ?>">Notu sil</button></p></section>
<?php else: ?><p class="muted pick">Soldan bir not seç ya da yeni not aç.</p><?php endif ?></div>

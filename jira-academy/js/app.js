/* Uygulama: yönlendirme, sayfa görünümleri, tema ve genel etkileşimler. */
(() => {
  const { $, $$, esc, icon, md, store: S, LEVELS } = JA, main = $('#main');
  const pct = (p, l) => `<div class="bar" role="img" aria-label="${l || ''} %${p}"><i style="width:${p}%"></i></div>`;
  const mins = l => l.reduce((a, t) => a + t.min, 0);
  JA.topicList = (l, mod) => `<ul class="lst">${l.map(t => `<li class="${S.isDone(t.id) ? 'dn' : ''}"><a href="#${t.id}"><span class="key">${t.key}</span><span>${esc(t.title)}</span><small>${mod ? esc(t.mod.title) + ' · ' : ''}${t.min} dk</small>${S.isDone(t.id) ? icon('check') : ''}</a></li>`).join('')}</ul>`;
  JA.copy = async (t, b) => { const o = b.innerHTML; try { await navigator.clipboard.writeText(t); b.textContent = 'Kopyalandı'; } catch (e) { b.textContent = 'Kopyalanamadı'; } setTimeout(() => { b.innerHTML = o; }, 1400); };
  const nextTopic = () => { const r = JA.byId[S.s.recent[0]]; if (r && !S.isDone(r.id)) return r; const i = r ? JA.topics.indexOf(r) : 0; return JA.topics.slice(i).find(t => !S.isDone(t.id)) || JA.topics.find(t => !S.isDone(t.id)) || JA.topics[0]; };

  /* ---------- Ana sayfa ---------- */
  function home() {
    const cols = [[], [], [], []]; for (const m of JA.modules) { const p = S.mod(m), seen = m.topics.some(t => S.s.recent.includes(t.id)); cols[p.pct === 100 ? 3 : p.done || seen ? 2 : 0].push(m); }
    cols[1] = cols[0].splice(0, 2); const nx = nextTopic(), all = S.all();
    const card = m => { const p = S.mod(m); return `<a class="jc" href="#modul-${m.id}"><p>${m.title}</p>${p.done ? pct(p.pct, m.title) : ''}<div>${JA.typeIcon(['task', 'story', 'epic', 'bug'][m.level - 1] === 'bug' ? 'subtask' : ['task', 'story', 'epic'][m.level - 1])}<span class="key">ACAD-${JA.modules.indexOf(m) + 1}</span><small>${p.done ? `${p.done}/${p.total}` : p.total + ' konu'}</small></div></a>`; };
    const col = (n, l, e, lim = 3) => `<div class="jcol"><header>${n} <span>${l.length}</span></header>${l.slice(0, lim).map(card).join('') || `<p class="ghost">${e}</p>`}${l.length > lim ? `<a class="more" href="#konular">+${l.length - lim} modül daha</a>` : ''}</div>`;
    const ml = (ids) => ids.map(i => JA.byId[i]).filter(Boolean).map(t => `<a href="#${t.id}">${esc(t.title)}</a>`).join('');
    const M = id => JA.modules.find(m => m.id === id);
    const sec = [['concepts', 'Jira Temel Kavramları', 'Issue, Epic, Sprint, Workflow… Yirmi altı kavram, her biri tanımı, şeması ve sık yapılan hatalarıyla.', ['issue', 'epic', 'story', 'workflow', 'status', 'resolution']],
      ['projects', 'Proje Yönetimi', 'Doğru proje tipini seç, ekibi ekle, rolleri ve izinleri kur, işi bitince arşivle.', ['proje-olusturma', 'company-managed', 'team-managed', 'proje-izinler']],
      ['issues', 'Görev Yönetimi', 'Oluşturmadan toplu güncellemeye kadar bir issue üzerinde yapabileceğin her işlem.', ['issue-olusturma', 'issue-baglama', 'toplu-guncelleme', 'issue-history']],
      ['scrum', 'Scrum', 'Backlog’dan retrospektife tam bir sprint; gerçekçi bir mobil ödeme projesi üzerinden.', ['sprint-planning', 'sprint-baslatma', 'story-point-hesaplama', 'velocity']],
      ['kanban', 'Kanban', 'Kolonlar, WIP limitleri, swimlane’ler ve akışı okumayı öğreten grafikler.', ['kanban-nedir', 'wip-limit', 'cfd']],
      ['jql', 'JQL Sorgulama', 'Basit filtreden WAS ve CHANGED ile geçmiş sorgularına. Her sorgu canlı sonucuyla birlikte.', ['jql-nedir', 'jql-assignee', 'jql-was', 'jql-changed']],
      ['automation', 'Jira Otomasyonları', 'Trigger, condition, branch, action. Kopyalayıp kurabileceğin altı hazır kural.', ['automation-nedir', 'smart-values', 'oto-atama', 'oto-gecikme']],
      ['dashboards', 'Raporlama ve Analiz', 'Hangi gadget hangi soruya cevap verir ve grafikte ne aranır?', ['dashboard-olusturma', 'burndown-gadget', 'control-chart']],
      ['advanced', 'Jira İleri Seviye Kullanım', 'Özel alanlar, şemalar, Plans, REST API ve webhook’lar.', ['custom-fields', 'rest-api', 'plans', 'webhooks']],
      ['admin', 'Yönetici Rehberi', 'Kullanıcılar, global izinler, şema bakımı, audit log ve yedekleme.', ['user-management', 'global-permissions', 'backup']]];
    main.innerHTML = `<section class="hero"><div class="in"><div class="ht"><h1>Jira’yı baştan sona, Türkçe öğren</h1><p>${JA.topics.length} konu, ${JA.topics.reduce((a, t) => a + t.quiz.length, 0)} test sorusu, canlı bir JQL laboratuvarı ve iş akışı simülatörü. Aşağıdaki pano senin: modüller ilerledikçe sağa taşınır.</p><p class="jq-b"><a class="btn pr" href="#${nx.id}">${all.done || S.s.recent.length ? 'Kaldığın yerden devam et' : 'İlk konuyla başla'}</a><a class="btn gh" href="#jql-playground">JQL Playground’u aç</a></p></div>
      <div class="jb hb" aria-label="Öğrenme panosu">${col('YAPILACAK', cols[0], 'Bekleyen modül kalmadı.')}${col('SIRADA', cols[1], 'Sırada modül yok.')}${col('DEVAM EDİYOR', cols[2], 'Bir konu açtığında modülün kartı buraya gelir.')}${col('TAMAMLANDI', cols[3], 'Bütün konularını bitirdiğin modüller burada birikir.')}</div></div></section>
    <section class="band"><div class="in two-c"><div><h2>Jira nedir?</h2><p>Jira, ekiplerin işini görünür kılan bir takip sistemidir. Yapılacak her iş bir <b>issue</b> olur; kimin üzerinde, hangi aşamada, ne kadar acil olduğu tek yerde durur. Ekip aynı panoya baktığı için “Bu iş ne oldu?” sorusu toplantı gerektirmez.</p><p>Yazılım ekipleri için doğdu; bugün pazarlama, insan kaynakları, hukuk ve destek ekipleri de kullanıyor.</p><p><a class="tx" href="#jira-nedir">Jira nedir konusunu oku</a></p></div>
      <div class="dash can"><div><header>Planla</header><p>Fikirleri backlog’da topla, önceliklendir, sprintlere ve sürümlere böl.</p></div><div><header>Takip et</header><p>Scrum ve Kanban panolarında işin nerede durduğunu anında gör.</p></div><div><header>Bul</header><p>JQL ile binlerce kayıt içinden tam istediğin listeyi çıkar.</p></div><div><header>Otomatikleştir</header><p>Atama, bildirim ve güncellemeleri kurallara bırak.</p></div><div><header>Ölç</header><p>Burndown, velocity ve cycle time ile tahminlerini gerçekle karşılaştır.</p></div><div><header>Yönet</header><p>Yetkileri, iş akışlarını ve alanları kurumuna göre şekillendir.</p></div></div></div></section>
    <section class="band tint"><div class="in"><h2>Öğrenme yolculuğu</h2><div class="lvls">${LEVELS.map(l => { const p = S.level(l.n), ts = JA.topics.filter(t => t.mod.level === l.n); return `<article class="l${l.n}"><h3>${l.name}</h3><p>${l.desc}</p>${pct(p.pct, l.name)}<p class="mut">${p.done} / ${p.total} konu · yaklaşık ${Math.round(mins(ts) / 60)} saat</p><ul>${JA.modules.filter(m => m.level === l.n).map(m => `<li><a href="#modul-${m.id}">${m.title}<span>${m.topics.length}</span></a></li>`).join('')}</ul></article>`; }).join('')}</div></div></section>
    <section class="band"><div class="in two-c"><div><h2>Başlangıç rehberi</h2><p>Jira’ya bugün davet edildiysen ilk bir saatini şöyle geçir. Her adım ilgili konuya açılır.</p><p class="mut">Daha deneyimliysen Ctrl + K ile doğrudan aradığın konuya gidebilirsin.</p></div><ol class="steps lk">${[['arayuz', 'Ekranı tanı', 'Menü, arama, oluştur düğmesi ve pano nerede?'], ['profil-ayarlari', 'Profilini ve saat dilimini ayarla', 'Fotoğraf, dil ve zaman dilimi doğru olsun.'], ['bildirimler', 'Bildirimleri sadeleştir', 'İlk gün e-posta seline kapılma.'], ['issue', 'Bir issue’nun parçalarını öğren', 'Assignee, status ve priority ne söylüyor?'], ['durum-degistirme', 'İlk işini ilerlet', 'Kartı In Progress’e taşı.'], ['yorum-ekleme', 'Yorum yaz ve birini etiketle', 'Soruyu işin içinde sor.'], ['jql-assignee', 'Sana atanan işleri listele', 'İlk JQL sorgun tek satır.']].map(([i, t, d]) => `<li><div><a href="#${i}"><b>${t}</b></a> <span>${d}</span></div></li>`).join('')}</ol></div></section>
    <section class="band tint"><div class="in"><h2>Konu alanları</h2><div class="areas">${sec.map(([i, t, d, l]) => `<article><h3><a href="#modul-${i}">${t}</a></h3><p>${d}</p><p class="chips">${ml(l)}</p></article>`).join('')}</div></div></section>
    <section class="band navy"><div class="in two-c"><div><h2>Gerçek iş üzerinde dene</h2><p>Beş senaryo, kavramları uçtan uca birbirine bağlar: yeni proje kurmak, bir hatayı kapatmak, sprint planlamak, gecikenleri bulmak ve acil işleri yöneticiye bildirmek.</p><p><a class="btn pr" href="#modul-scenarios">Senaryolara geç</a></p></div><ul class="lst">${M('scenarios').topics.map(t => `<li><a href="#${t.id}"><span class="key">${t.key}</span><span>${esc(t.title)}</span><small>${t.min} dk</small></a></li>`).join('')}</ul></div></section>
    <section class="band"><div class="in"><h2>Arayüzdeki adlar değişti</h2><p>Atlassian, Jira Cloud’da bazı temel terimleri 2025’ten itibaren yeniledi. Bu kılavuz yerleşik terimleri kullanır ve gerektiğinde yenisini belirtir; ekranında sağdaki adı görürsen aynı şeyden söz ediyoruz.</p>${md(`| Yerleşik terim | Cloud arayüzünde | Değişmeyen |
| Project | Space | JQL’de project, otomasyonda {{project}} |
| Issue | Work item | {{issue}} smart value’su, API uç noktaları |
| Issue type | Work type | JQL’de issuetype |
| Epic link, Parent link | Parent | Eski filtreler çalışmaya devam eder |`)}</div></section>
    <footer class="foot"><div class="in"><p><b>Jira Academy</b> bağımsız bir eğitim içeriğidir; Atlassian ile bağlantısı yoktur. Jira ve Atlassian, Atlassian’ın ticari markalarıdır. Ekran görselleri şematik çizimdir, kişi ve veriler örnektir.</p><p>Plan limitleri ve arayüz adları Ocak 2027 itibarıyla derlendi. Değişebilen konularda son söz <a href="https://support.atlassian.com/jira-software-cloud/" rel="noopener" target="_blank">resmi Atlassian dokümantasyonundadır</a>.</p></div></footer>`;
  }

  /* ---------- Modül ve konu ---------- */
  function modView(m) { const p = S.mod(m), ex = S.s.exam[m.id], n = m.topics.find(t => !S.isDone(t.id)) || m.topics[0];
    main.innerHTML = `<div class="lab"><p class="bc"><a href="#home">Ana sayfa</a> / ${LEVELS[m.level - 1].name}</p><header class="lab-h"><h1>${m.title}</h1><p>${m.desc}</p></header>${pct(p.pct, m.title)}<p class="mut">${p.done} / ${p.total} konu tamamlandı · yaklaşık ${mins(m.topics)} dakika${ex != null ? ` · en iyi sınav sonucu %${ex}` : ''}</p><p class="jq-b"><a class="btn pr" href="#${n.id}">${p.done && p.done < p.total ? 'Devam et' : 'Başla'}: ${esc(n.title)}</a><a class="btn" href="#sinav-${m.id}">Modül sınavına gir</a></p>${JA.topicList(m.topics)}</div>`; }

  function topicView(t) { S.visit(t.id); const q = S.s.quiz[t.id];
    main.innerHTML = `<article class="doc"><p class="bc"><a href="#home">Ana sayfa</a> / <a href="#modul-${t.mod.id}">${t.mod.title}</a> / <span class="key">${t.key}</span></p><h1>${esc(t.title)}</h1>
      <div class="meta"><span class="lvb l${t.mod.level}">${LEVELS[t.mod.level - 1].name}</span><span>${t.min} dk okuma</span>${q ? `<span>Test: ${q[0]}/${q[1]}</span>` : ''}<span class="sp-r"></span><button type="button" class="btn sm" data-act="fav"></button><button type="button" class="btn sm" data-act="done"></button></div>
      <details class="toc-m"><summary>Bu sayfada</summary><div></div></details><div class="body">${md(t.body)}</div><div id="quiz"></div>
      <section class="notes"><h2 id="h-notlarim">Notlarım</h2><label for="note-t">Bu konuya özel not. Yazdıkça bu tarayıcıda saklanır.</label><textarea id="note-t" rows="4" placeholder="Kendi projende nasıl kullanacağını yaz"></textarea><p class="mut" id="note-s" aria-live="polite"></p></section>
      <p class="fin"><button type="button" class="btn pr" data-act="done2"></button></p>${JA.nav.pager(t)}</article>`;
    JA.quiz.topic(t, $('#quiz')); JA.liveResults(main); marks(t);
    const n = $('#note-t'); n.value = S.s.notes[t.id]?.t || ''; let h; n.oninput = () => { clearTimeout(h); const id = t.id, v = n.value; h = setTimeout(() => { S.note(id, v); const s = $('#note-s'); if (s) s.textContent = S.ok ? 'Kaydedildi' : 'Bu tarayıcı kayda izin vermiyor; not sayfa kapanınca silinir.'; }, 350); };
    const hs = $$('.doc h2'); const tm = $('.toc-m div'); tm.innerHTML = hs.map(x => `<button type="button" data-h="${x.id}">${x.textContent}</button>`).join(''); tm.onclick = e => { const b = e.target.closest('button'); if (b) { $('.toc-m').open = false; document.getElementById(b.dataset.h).scrollIntoView(); } };
  }
  const marks = t => { const d = S.isDone(t.id), f = S.isFav(t.id), D = $('[data-act=done]'), F = $('[data-act=fav]'), E = $('[data-act=done2]'), n = JA.nav.near(t)[1];
    D.innerHTML = icon('check') + (d ? 'Tamamlandı' : 'Tamamlandı işaretle'); D.setAttribute('aria-pressed', d); F.innerHTML = icon('star') + (f ? 'Favorilerde' : 'Favorilere ekle'); F.setAttribute('aria-pressed', f); E.textContent = d ? 'Tamamlandı işaretini kaldır' : n ? 'Tamamla ve sonraki konuya geç' : 'Konuyu tamamla'; E.classList.toggle('pr', !d); };

  function mine() { const s = S.s, nt = Object.entries(s.notes).filter(([k]) => JA.byId[k]).sort((a, b) => b[1].at - a[1].at), g = a => a.map(i => JA.byId[i]).filter(Boolean), rec = g(s.recent), fv = g(s.fav), a = S.all(), ex = Object.entries(s.exam);
    main.innerHTML = `<div class="lab"><header class="lab-h"><h1>Çalışmalarım</h1><p>%${a.pct} tamamlandı: ${a.done} / ${a.total} konu. Kayıtlar yalnızca bu tarayıcıda durur.</p></header>${pct(a.pct, 'Genel ilerleme')}
      <div class="jq-2"><section><h2>Son görüntülenenler</h2>${rec.length ? JA.topicList(rec, 1) : '<p class="empty">Henüz konu açmadın.</p>'}</section><section><h2>Favoriler</h2>${fv.length ? JA.topicList(fv, 1) : '<p class="empty">Konu başlığındaki yıldızla favori ekleyebilirsin.</p>'}</section></div>
      <section><h2>Notlarım</h2>${nt.length ? `<p class="jq-b"><button type="button" class="btn" id="cp-n">${icon('copy')}Tüm notları kopyala</button></p>` + nt.map(([k, n]) => `<div class="nt"><a href="#${k}">${esc(JA.byId[k].title)}</a><p>${esc(n.t)}</p></div>`).join('') : '<p class="empty">Konu sayfalarının sonundaki not alanına yazdıkların burada toplanır.</p>'}</section>
      <section><h2>Sınav sonuçları</h2>${ex.length ? `<ul class="lst">${ex.map(([k, v]) => `<li><a href="#sinav-${k}"><span>${JA.modules.find(m => m.id === k)?.title || k}</span><small>%${v}</small></a></li>`).join('')}</ul>` : '<p class="empty">Modül sayfalarından 10 soruluk sınava girebilirsin.</p>'}</section>
      <section><h2>Kayıtları sıfırla</h2><p>İlerleme, favori, not ve sınav sonuçlarının tümü silinir. Geri alınamaz.</p><p class="jq-b"><button type="button" class="btn" id="rst">Her şeyi sıfırla</button></p></section></div>`;
    const c = $('#cp-n'); if (c) c.onclick = () => JA.copy(nt.map(([k, n]) => `${JA.byId[k].title}\n${n.t}`).join('\n\n'), c);
    $('#rst').onclick = e => { const b = e.target; if (b.dataset.y) { S.reset(); JA.route(); } else { b.dataset.y = 1; b.textContent = 'Eminim, hepsini sil'; b.classList.add('dg'); } }; }

  /* ---------- Yönlendirme ---------- */
  JA.route = () => { const h = decodeURIComponent(location.hash.slice(1)) || 'home', t = JA.byId[h]; let title = 'Jira Academy', view = true; main.onclick = main.oninput = main.onsubmit = main.onchange = null; JA.cur = h;
    const m = h.match(/^(modul|sinav)-(.+)$/), mo = m && JA.modules.find(x => x.id === m[2]); main.className = '';
    if (t) { topicView(t); title = t.title; } else if (mo && m[1] === 'modul') { modView(mo); title = mo.title; } else if (mo) { JA.quiz.exam(mo, main); title = mo.title + ' sınavı'; }
    else if (h === 'konular' || h === 'favoriler') { JA.viewCatalog(main, h === 'favoriler' ? { st: 'fav' } : {}); title = 'Tüm konular'; } else if (h === 'jql-playground') { JA.viewPlayground(main); title = 'JQL Playground'; } else if (h === 'workflow-lab') { JA.viewWorkflow(main); title = 'Workflow Lab'; } else if (h === 'calismalarim') { mine(); title = 'Çalışmalarım'; }
    else { JA.cur = 'home'; home(); view = false; }
    document.title = title === 'Jira Academy' ? title : title + ' – Jira Academy'; document.body.classList.toggle('is-home', !view); document.body.classList.remove('nav-open'); $('#b-menu').setAttribute('aria-expanded', 'false');
    JA.nav.side(JA.cur); JA.nav.toc(t ? main : null); scrollTo(0, 0); };
  addEventListener('hashchange', () => { JA.route(); main.focus({ preventScroll: true }); });
  document.addEventListener('ja:change', () => { JA.nav.side(JA.cur); const a = S.all(); $('#hp').textContent = `%${a.pct}`; });
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { if (e.target.id === 'veil') document.body.classList.remove('nav-open'); return; } const t = JA.byId[JA.cur], d = b.dataset;
    if (d.copy != null) JA.copy(d.copy, b); else if (d.run != null) JA.openPlayground(d.run);
    else if (d.act === 'fav') { S.toggleFav(t.id); marks(t); } else if (d.act === 'done') { S.toggleDone(t.id); marks(t); }
    else if (d.act === 'done2') { const on = S.toggleDone(t.id), n = JA.nav.near(t)[1]; if (on && n) location.hash = n.id; else marks(t); }
    else if (b.id === 'b-search') JA.openSearch(); else if (b.id === 'b-menu') { const o = document.body.classList.toggle('nav-open'); b.setAttribute('aria-expanded', o); }
    else if (b.id === 'b-theme') { const dk = getComputedStyle(document.documentElement).colorScheme.includes('dark') && !getComputedStyle(document.documentElement).colorScheme.includes('light') || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme:dark)').matches); S.s.theme = dk ? 'light' : 'dark'; document.documentElement.dataset.theme = S.s.theme; S.save(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('nav-open'); });
  if (S.s.theme) document.documentElement.dataset.theme = S.s.theme;
  $('#hp').textContent = `%${S.all().pct}`; JA.route();
})();

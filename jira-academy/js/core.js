/* Jira Academy çekirdeği: içerik kaydı, yardımcılar ve içerik biçimlendirici.
   İçerik dosyaları JA.module(...) ve JA.topic(...) ile kendini kaydeder. */
window.JA = (() => {
  const LEVELS = [
    { n: 1, id: 'beginner', name: 'Başlangıç (Beginner)', desc: 'Jira’yı hiç görmemiş biri için: arayüz, kavramlar ve ilk proje.' },
    { n: 2, id: 'intermediate', name: 'Orta Seviye (Intermediate)', desc: 'Günlük işi yürütmek: proje, iş kaydı (issue), sprint ve Kanban panosu yönetimi.' },
    { n: 3, id: 'advanced', name: 'İleri Seviye (Advanced)', desc: 'Sistemi kendine çalıştırmak: iş akışı (workflow), JQL, gösterge paneli (dashboard) ve otomasyon.' },
    { n: 4, id: 'expert', name: 'Uzman (Expert)', desc: 'Jira’yı kuran kişi olmak: şemalar, API, güvenlik ve yönetim.' }
  ];
  const modules = [], topics = [], byId = {};
  let current = null;

  const module = m => { current = { ...m, topics: [] }; modules.push(current); };
  /* quiz satırı: [soru, doğru, yanlış1, yanlış2, yanlış3, açıklama] */
  const topic = (id, title, min, body, ...quiz) => {
    if (byId[id]) throw new Error('Yinelenen konu: ' + id);
    const t = { id, title, min, body: body.trim(), quiz, mod: current, key: current.key + '-' + (current.topics.length + 1) };
    current.topics.push(t); topics.push(t); byId[id] = t;
  };
  /* Kavram sayfaları hep aynı yedi başlığı taşır. */
  const concept = (id, title, c, ...quiz) => topic(id, title, c.min || 5,
    `## Tanım\n${c.tanim}\n\n## Ne işe yarar?\n${c.ise}\n\n## Nerede kullanılır?\n${c.nerede}\n\n## Nasıl oluşturulur?\n${c.nasil}\n\n## Şematik görünüm\n${c.gorsel}\n\n## Gerçek hayattan örnek\n${c.ornek}\n\n## Sık yapılan hatalar\n${c.hata}`, ...quiz);
  /* JQL sayfaları: beş sabit bölüm + canlı sonuç. */
  const query = (id, title, q, c, ...quiz) => topic(id, title, c.min || 4,
    `:::jql\n${q}\n:::\n\n## Sorgunun açıklaması\n${c.aciklama}\n\n## Kullanım amacı\n${c.amac}\n\n## Örnekler\n${c.ornek}\n\n## Beklenen sonuç\n${c.sonuc}\n\n:::result\n${c.calistir || q}\n:::\n\n## Gerçek kullanım senaryosu\n${c.senaryo}`, ...quiz);

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', star: '<path d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>', down: '<path d="m6 9 6 6 6-6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>', play: '<path d="M8 5v14l11-7z"/>', note: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.1"/>', grid: '<path d="M5 5h3v3H5zM10.500 5h3v3h-3zM16 5h3v3h-3zM5 10.500h3v3H5zM10.500 10.500h3v3h-3zM16 10.500h3v3h-3zM5 16h3v3H5zM10.500 16h3v3h-3zM16 16h3v3h-3z"/>'
  };
  const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
  const TYPE_ICON = { epic: '<path d="M9.500 2.500 4 9h3.500L6.500 13.500 12 7H8.500z"/>', story: '<path d="M4.500 3h7v10L8 10.200 4.500 13z"/>', task: '<path d="m4 8.200 2.800 2.800L12 5.500" fill="none" stroke="#fff" stroke-width="2"/>', subtask: '<path d="M4 4h5v5H4zM8 8h4v4H8z"/>', bug: '<circle cx="8" cy="8" r="3.500"/>' };
  const typeIcon = t => `<svg class="ty ty-${t}" viewBox="0 0 16 16" role="img" aria-label="${t}"><rect width="16" height="16" rx="3"/><g fill="#fff">${TYPE_ICON[t] || TYPE_ICON.task}</g></svg>`;

  /* ---- Satır içi biçimler: **kalın**, ^kod^, [metin](#konu) ---- */
  const inline = s => esc(s)
    .replace(/\^([^^]+)\^/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((#[\w-]+|https:[^)\s]+)\)/g, (m, t, u) => `<a href="${u}"${u[0] === '#' ? '' : ' rel="noopener" target="_blank"'}>${t}</a>`);

  const CALL = { ipucu: 'İpucu', dikkat: 'Dikkat', not: 'Not', ornek: 'Örnek', dc: 'Cloud ve Data Center farkı', degisti: 'Güncel arayüz' };
  const visuals = {};

  function highlight(code, lang) {
    if (lang === 'jql') return JA.jqlHighlight ? JA.jqlHighlight(code) : esc(code);
    let h = esc(code);
    if (lang === 'json') h = h.replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<b class="k">$1</b>$2').replace(/(:\s*|\[\s*)(&quot;.*?&quot;)/g, '$1<b class="s">$2</b>');
    return h.replace(/(\{\{.*?\}\})/g, '<b class="v">$1</b>');
  }
  const codeBlock = (code, lang) => `<div class="code"><div class="code-h"><span>${({ jql: 'JQL', json: 'JSON', bash: 'Komut satırı', smart: 'Smart value', text: 'Metin' })[lang] || lang}</span>${lang === 'jql' ? `<button type="button" data-run="${esc(code)}">${icon('play')}Playground’da aç</button>` : ''}<button type="button" data-copy="${esc(code)}">${icon('copy')}Kopyala</button></div><pre tabindex="0"><code>${highlight(code, lang)}</code></pre></div>`;

  function md(src) {
    const L = src.split('\n'), out = []; let i = 0;
    const list = (re, tag, cls) => {
      const items = [];
      while (i < L.length && re.test(L[i])) {
        let t = L[i].replace(re, ''); i++;
        const sub = [];
        while (i < L.length && /^ {2,}- /.test(L[i])) sub.push(L[i++].replace(/^ +- /, ''));
        items.push(`<li><div>${inline(t)}${sub.length ? `<ul>${sub.map(x => `<li>${inline(x)}</li>`).join('')}</ul>` : ''}</div></li>`);
      }
      out.push(`<${tag}${cls ? ` class="${cls}"` : ''}>${items.join('')}</${tag}>`);
    };
    while (i < L.length) {
      const s = L[i]; let m;
      if (!s.trim()) { i++; continue; }
      if ((m = s.match(/^:::(\w+)\s*(.*)$/))) {
        const body = []; i++;
        while (i < L.length && L[i].trim() !== ':::') body.push(L[i++]);
        i++;
        const txt = body.join('\n');
        out.push(visuals[m[1]] ? visuals[m[1]](txt, m[2]) : codeBlock(txt, m[1]));
      } else if ((m = s.match(/^(##+) (.*)$/))) {
        const t = m[1].length; out.push(`<h${t} id="h-${slug(m[2])}">${inline(m[2])}</h${t}>`); i++;
      } else if ((m = s.match(/^!(\w+) (.*)$/)) && CALL[m[1]]) {
        out.push(`<aside class="call ${m[1]}"><strong>${CALL[m[1]]}</strong><p>${inline(m[2])}</p></aside>`); i++;
      } else if (/^\|/.test(s)) {
        const rows = [];
        while (i < L.length && /^\|/.test(L[i])) rows.push(L[i++].replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
        const [h, ...b] = rows;
        out.push(`<div class="scroll"><table class="stack"><thead><tr>${h.map(c => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${b.map(r => `<tr>${r.map((c, k) => `<td data-l="${esc(h[k] || "")}"><div>${inline(c)}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      } else if (/^- /.test(s)) list(/^- /, 'ul');
      else if (/^\d+\. /.test(s)) list(/^\d+\. /, 'ol', 'steps');
      else {
        const p = [s]; i++;
        while (i < L.length && L[i].trim() && !/^(:::|##|!\w+ |\||- |\d+\. )/.test(L[i])) p.push(L[i++]);
        out.push(`<p>${inline(p.join(' '))}</p>`);
      }
    }
    return out.join('\n');
  }
  const plain = t => t.body.replace(/:::\w*/g, ' ').replace(/[*^#|]|\]\(#[\w-]+\)/g, ' ').replace(/\s+/g, ' ');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  return { LEVELS, modules, topics, byId, module, topic, concept, query, esc, norm, slug, icon, typeIcon, inline, md, plain, visuals, codeBlock, $, $$ };
})();

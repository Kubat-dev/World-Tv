/* Şematik görseller: Jira ekran maketleri, akış şemaları ve rapor grafikleri.
   Her görsel içerikte :::ad başlık ... ::: bloğu olarak çağrılır. */
(() => {
  const { esc, inline, icon, typeIcon, visuals: V } = JA;
  const fig = (html, cap, cls = '') => `<figure class="vis ${cls}"><div class="vis-b">${html}</div>${cap ? `<figcaption>${inline(cap)}</figcaption>` : ''}</figure>`;
  const lines = b => b.split('\n').filter(x => x.trim());
  const cat = s => /^(done|closed|resolved|cancelled|canceled|released|bitti|kapalı)/i.test(s) ? 'd' : /^(to do|open|backlog|new|selected|ready|reopened|yeni)/i.test(s) ? 't' : 'p';
  const loz = s => `<span lang="en" class="loz ${cat(s)}">${esc(s)}</span>`;
  const ava = n => n && n !== '-' ? `<span class="ava" style="--h:${[...n].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 5}" title="${esc(n)}">${esc(n.slice(0, 2))}</span>` : '<span class="ava no" title="Atanmamış">–</span>';
  JA.loz = loz; JA.ava = ava; JA.statusCat = cat;
  /* kart satırı: ANAHTAR tür puan Kişi | özet */
  const card = l => { const [a, t] = l.split('|'), [k, ty, sp, who] = a.trim().split(/\s+/); return { k, ty, sp, who, t: (t || '').trim() }; };
  const cardH = c => `<div class="jc"><p>${esc(c.t)}</p><div>${typeIcon(c.ty)}<span class="key">${c.k}</span>${c.sp && c.sp !== '-' ? `<span class="sp">${c.sp}</span>` : ''}${ava(c.who)}</div></div>`;

  V.board = (b, cap) => { const cols = []; lines(b).forEach(l => { if (l[0] === '#') { const [n, w] = l.slice(1).split('|').map(x => x.trim()); cols.push({ n, w, c: [] }); } else cols.at(-1).c.push(card(l)); });
    return fig(`<div class="jb">${cols.map(c => { const over = c.w && c.c.length > +c.w; return `<div class="jcol${over ? ' over' : ''}"><header>${esc(c.n)} <span>${c.c.length}${c.w ? ` / en çok ${c.w}` : ''}</span></header>${c.c.map(cardH).join('')}</div>`; }).join('')}</div>`, cap); };
  V.backlog = (b, cap) => fig(`<div class="jbl">${lines(b).map(l => { if (l[0] === '#') { const [n, d, g] = l.slice(1).split('|').map(x => x.trim()); return `<header><b>${esc(n)}</b> <span>${esc(d || '')}</span>${g ? `<em>${esc(g)}</em>` : ''}</header>`; } const c = card(l); return `<div class="row">${typeIcon(c.ty)}<span class="key">${c.k}</span><span class="t">${esc(c.t)}</span>${c.sp && c.sp !== '-' ? `<span class="sp">${c.sp}</span>` : ''}${ava(c.who)}</div>`; }).join('')}</div>`, cap);
  V.tree = (b, cap) => fig(`<div class="tree">${lines(b).map(l => { const d = l.match(/^ */)[0].length / 2, m = l.trim().match(/^(epic|story|task|subtask|bug)\s+(.*)$/); return `<div style="--d:${d}"${d ? ' class="ch"' : ''}><span>${m ? typeIcon(m[1]) + inline(m[2]) : inline(l.trim())}</span></div>`; }).join('')}</div>`, cap);
  V.dialog = (b, cap) => { const ls = lines(b); return fig(`<div class="dlg"><header>${esc(ls[0])}<span aria-hidden="true">${icon('close')}</span></header>${ls.slice(1).map(l => { if (l[0] === '>') return `<footer>${l.slice(1).split(',').map((x, i, a) => `<span class="fb${i === a.length - 1 ? ' pr' : ''}">${esc(x.trim())}</span>`).join('')}</footer>`; const [k, v = ''] = l.split('='); const rq = k.trim().endsWith('*'); return `<div class="fl"><label>${esc(k.replace('*', ''))}${rq ? '<i>*</i>' : ''}</label><div>${esc(v)}</div></div>`; }).join('')}</div>`, cap); };
  const RN = { T: ['Trigger', 'Ne zaman?'], C: ['Condition', 'Hangi koşulda?'], B: ['Branch', 'Hangi ilişkili kayıtlar için?'], A: ['Action', 'Ne yapılsın?'] };
  V.rule = (b, cap) => fig(`<div class="rule">${lines(b).map(l => { const k = l.trim()[0], [t, d] = l.trim().slice(2).split('|'); return `<div class="r${k}${/^\s/.test(l) ? ' in' : ''}"><small>${RN[k][0]}</small><b>${inline(t.trim())}</b>${d ? `<span>${inline(d.trim())}</span>` : ''}</div>`; }).join('')}</div>`, cap);
  V.line = (b, cap) => fig(`<ol class="tl">${lines(b).map(l => { const [w, t, d] = l.split('|').map(x => x.trim()); return `<li><small>${esc(w)}</small><div><b>${inline(t)}</b>${d ? `<span>${inline(d)}</span>` : ''}</div></li>`; }).join('')}</ol>`, cap);

  /* Issue detay ekranı; verilen alanı vurgular. */
  V.issue = (b, hl) => { const [h, cap] = hl.split('|').map(x => x.trim()); const on = k => h.split(',').includes(k) ? ' class="hl"' : '';
    const f = [['assignee', 'Assignee', `${ava('Elif')} Elif Aydın`], ['reporter', 'Reporter', `${ava('Mert')} Mert Kaya`], ['priority', 'Priority', '<b class="pri">▲</b> High'], ['labels', 'Labels', '<span class="tag">mobil</span><span class="tag">ödeme</span>'], ['parent', 'Parent', `${typeIcon('epic')} ABC-10 Mobil Ödeme`], ['sprint', 'Sprint', 'ABC Sprint 12'], ['points', 'Story point estimate', '<span class="sp">5</span>'], ['component', 'Components', 'Ödeme Servisi'], ['version', 'Fix versions', '2.4.0'], ['resolution', 'Resolution', 'Unresolved']];
    return fig(`<div class="iss"><div class="im"><p class="bc"><span>ABC Mobil</span> / <span${on('parent')}>${typeIcon('epic')} ABC-10</span> / <span${on('key')}><span${on('type')}>${typeIcon('story')}</span> ABC-11</span></p><h4>Kullanıcı kayıtlı kartıyla ödeme yapabilmeli</h4><p class="lab">Description</p><p>Kullanıcı olarak kayıtlı kartımla ödemek istiyorum, böylece kart bilgilerimi her seferinde girmem.</p><p class="lab">Subtasks</p><div${on('subtask')}><p class="mini">${typeIcon('subtask')} ABC-14 Kart listesi servisi ${loz('DONE')}</p><p class="mini">${typeIcon('subtask')} ABC-15 Ödeme butonu ${loz('IN PROGRESS')}</p></div><p class="lab">Linked work items</p><div${on('link')}><p class="mini">is blocked by ${typeIcon('bug')} ABC-16 3D Secure dönüşü hatalı</p></div></div><div class="is"><p${on('status')}>${loz('IN PROGRESS')}</p><dl>${f.map(([k, l, v]) => `<div${on(k)}><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl></div></div>`, cap || ''); };

  /* Genel arayüz: numaralı bölgeler. */
  V.ui = (b, cap) => { const n = x => `<i class="no-${x}">${x}</i>`;
    return fig(`<div class="ui"><div class="ut">${n(1)}<span>${icon('grid')}</span><b>Jira</b>${n(2)}<span class="us">${icon('search')} Search</span>${n(3)}<span class="fb pr">+ Create</span>${n(4)}<span>${icon('bell')}</span><span>${icon('help')}</span><span>${icon('gear')}</span>${ava('Elif')}</div><div class="un">${n(5)}<p>For you</p><p>Recent</p><p>Starred</p><p>Plans</p><p class="on">Spaces</p><p class="sub">ABC Mobil</p><p class="sub">XYZ Web</p><p>Filters</p><p>Dashboards</p></div><div class="uc">${n(6)}<p class="bc">Spaces / ABC Mobil</p><p class="tabs">${n(7)}<span>Summary</span><span>Backlog</span><span class="on">Board</span><span>Timeline</span><span>Reports</span></p>${n(8)}<div class="jb">${[['TO DO', 'ABC-12 task - Can|Bildirim metinleri'], ['IN PROGRESS', 'ABC-11 story 5 Elif|Kayıtlı kartla ödeme'], ['DONE', 'ABC-9 bug - Mert|Açılış hatası']].map(([a, c]) => `<div class="jcol"><header>${a}</header>${cardH(card(c))}</div>`).join('')}</div></div></div>`, cap, 'wide'); };
  V.dash = (b, cap) => fig(`<div class="dash">${lines(b).map(l => { const [t, d, w] = l.split('|').map(x => x.trim()); return `<div${w ? ' class="w"' : ''}><header>${esc(t)}</header><p>${inline(d)}</p></div>`; }).join('')}</div>`, cap);

  /* ---- Akış şeması ----  satır 1: durumlar (virgülle), sonraki satırlar: a>b etiket  */
  JA.flowSvg = (nodes, edges, cur = -1) => {
    const W = Math.max(...nodes.map(n => n.length)) * 8 + 34, gap = nodes.slice(1).map((_, i) => Math.max(44, ...edges.filter(e => e[0] === i && e[1] === i + 1 && e[2]).map(e => e[2].length * 6.6 + 22))), H = 40, pos = gap.reduce((a, g) => [...a, a[a.length - 1] + W + g], [2]);
    const back = edges.filter(e => e[1] < e[0]).length, skip = edges.filter(e => e[1] > e[0] + 1).length;
    const top = 16 + skip * 26 + (skip ? 10 : 0), w = pos[pos.length - 1] + W + 2, h = top + H + 16 + back * 28 + (back ? 8 : 0);
    let bi = 0, si = 0; const X = i => pos[i];
    const E = edges.map(([a, b, t]) => {
      let p, lx, ly;
      if (b === a + 1) { p = `M${X(a) + W} ${top + H / 2}H${X(b) - 3}`; lx = (X(a) + W + X(b)) / 2 - 3; ly = top + H / 2 - 8; }
      else if (b > a) { const y = top - 14 - 26 * si++; p = `M${X(a) + W * .62} ${top}V${y + 8}q0-8 8-8H${X(b) + W * .38 - 8}q8 0 8 8V${top - 3}`; lx = (X(a) + X(b) + W) / 2; ly = y - 5; }
      else { const y = top + H + 20 + 28 * bi++, o = Math.min(bi * 15, W * .42); p = `M${X(a) + W * .5 - o} ${top + H}V${y - 8}q0 8-8 8H${X(b) + W * .5 + o + 8}q-8 0-8-8V${top + H + 3}`; lx = (X(a) + X(b) + W) / 2; ly = y - 5; }
      return `<path d="${p}" class="e${b < a ? ' bk' : ''}" marker-end="url(#ar)"/>${t ? `<text x="${lx}" y="${ly}" class="el">${esc(t)}</text>` : ''}`;
    }).join('');
    const N = nodes.map((n, i) => `<g class="n ${cat(n)}${i === cur ? ' cur' : ''}"><rect x="${X(i)}" y="${top}" width="${W}" height="${H}" rx="6"/><text x="${X(i) + W / 2}" y="${top + H / 2 + 4.500}">${esc(n)}</text></g>`).join('');
    return `<svg class="flow" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(nodes.join(' → '))}"><defs><marker id="ar" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="context-stroke"/></marker></defs>${E}${N}</svg>`;
  };
  V.flow = (b, cap) => { const ls = lines(b), bad = ls[0] === 'bad'; if (bad) ls.shift(); let nodes = ls[0].split(',').map(x => x.trim()), ed = ls.slice(1).map(l => { const m = l.match(/^(\d+)>(\d+)\s*(.*)$/); return [m[1] - 1, m[2] - 1, m[3]]; });
    if (!ed.some(e => e[1] === e[0] + 1)) ed = [...nodes.slice(1).map((_, i) => [i, i + 1, '']), ...ed];
    return fig(`<div class="scroll">${JA.flowSvg(nodes, ed)}</div>`, cap, bad ? 'bad' : ''); };

  /* ---- Rapor grafikleri (örnek veri) ---- */
  const S = ['var(--s1)', 'var(--s2)', 'var(--s3)'], W = 620, H = 250, L = 40, B = 28, T = 14, R = 14;
  const axis = (max, labels, step, band) => { const pw = W - L - R, ph = H - T - B, y = v => T + ph - v / max * ph, x = i => band ? L + pw * (i + .5) / labels.length : L + pw * i / (labels.length - 1);
    let g = ''; for (let v = 0; v <= max; v += step) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="gr"/><text x="${L - 8}" y="${y(v) + 4}" class="ax r">${v}</text>`;
    labels.forEach((l, i) => { if (labels.length < 9 || i % 2 === 0) g += `<text x="${x(i)}" y="${H - 8}" class="ax">${l}</text>`; }); return { g, x, y }; };
  const poly = (v, a) => v.map((n, i) => n == null ? '' : `${i ? 'L' : 'M'}${a.x(i)} ${a.y(n)}`).join('');
  const dots = (v, a, c, n, lab) => v.map((d, i) => d == null ? '' : `<circle cx="${a.x(i)}" cy="${a.y(d)}" r="4" fill="${c}" class="dt" data-tip="${lab[i]} · ${n}: ${d}"/><circle cx="${a.x(i)}" cy="${a.y(d)}" r="14" fill="transparent" data-tip="${lab[i]} · ${n}: ${d}"/>`).join('');
  const bar = (x, y, w, h, c, tip) => `<path d="M${x} ${y + h}V${y + Math.min(4, h)}q0-${Math.min(4, h)} ${Math.min(4, h)}-${Math.min(4, h)}H${x + w - Math.min(4, h)}q${Math.min(4, h)} 0 ${Math.min(4, h)} ${Math.min(4, h)}V${y + h}z" fill="${c}" data-tip="${tip}"/>`;
  const svg = (s, l) => `<div class="scroll"><svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(l)}">${s}</svg></div>`;
  const leg = a => `<p class="leg">${a.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</p>`;
  const tab = (h, r) => `<details class="dt-t"><summary>Tablo olarak göster</summary><div class="scroll"><table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x => `<tr>${x.map(y => `<td>${y ?? '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  const C = {
    burndown() { const d = [...'0123456789'].map((_, i) => 'Gün ' + (i + 1)), id = d.map((_, i) => Math.round(40 - 40 * i / 9)), r = [40, 40, 37, 32, 32, 27, 19, 14, 8, 3], a = axis(40, d, 10);
      return leg([['İdeal çizgi', 'var(--mut)'], ['Kalan iş (story point)', S[0]]]) + svg(a.g + `<path d="${poly(id, a)}" class="ln" style="stroke:var(--mut)" stroke-dasharray="5 5"/><path d="${poly(r, a)}" class="ln" style="stroke:${S[0]}"/>` + dots(r, a, S[0], 'kalan', d), 'Sprint burndown') + tab(['Gün', 'İdeal', 'Kalan'], d.map((x, i) => [x, id[i], r[i]])); },
    velocity() { const d = ['Sprint 8', 'Sprint 9', 'Sprint 10', 'Sprint 11', 'Sprint 12'], c = [34, 38, 36, 40, 38], k = [26, 31, 35, 36, 38], a = axis(40, d, 10, 1), w = 28;
      return leg([['Taahhüt edilen (Commitment)', S[0]], ['Tamamlanan (Completed)', S[1]]]) + svg(a.g + d.map((x, i) => bar(a.x(i) - w - 1, a.y(c[i]), w, a.y(0) - a.y(c[i]), S[0], `${x} · taahhüt: ${c[i]}`) + bar(a.x(i) + 1, a.y(k[i]), w, a.y(0) - a.y(k[i]), S[1], `${x} · tamamlanan: ${k[i]}`)).join(''), 'Velocity chart') + tab(['Sprint', 'Taahhüt', 'Tamamlanan'], d.map((x, i) => [x, c[i], k[i]])); },
    cfd() { const d = ['1 Mar', '4 Mar', '7 Mar', '10 Mar', '13 Mar', '16 Mar', '19 Mar', '22 Mar'], dn = [0, 2, 5, 8, 11, 15, 19, 24], ip = [3, 5, 6, 9, 12, 11, 8, 6], td = [12, 12, 13, 11, 9, 8, 8, 6], a = axis(40, d, 10), s1 = dn, s2 = dn.map((v, i) => v + ip[i]), s3 = s2.map((v, i) => v + td[i]);
      const ar = (u, l, c) => `<path d="${poly(u, a)}${[...l].reverse().map((v, j) => `L${a.x(l.length - 1 - j)} ${a.y(v)}`).join('')}Z" fill="${c}" stroke="var(--card)" stroke-width="2"/>`;
      return leg([['To Do', S[2]], ['In Progress', S[1]], ['Done', S[0]]]) + svg(a.g + ar(s3, s2, S[2]) + ar(s2, s1, S[1]) + ar(s1, s1.map(() => 0), S[0]) + d.map((x, i) => `<rect x="${a.x(i) - 30}" y="${T}" width="60" height="${H - T - B}" fill="transparent" data-tip="${x} · To Do ${td[i]}, In Progress ${ip[i]}, Done ${dn[i]}"/>`).join(''), 'Cumulative flow diagram') + tab(['Tarih', 'To Do', 'In Progress', 'Done'], d.map((x, i) => [x, td[i], ip[i], dn[i]])); },
    control() { const d = ['1 Mar', '5 Mar', '9 Mar', '13 Mar', '17 Mar', '21 Mar', '25 Mar', '29 Mar'], v = [3, 5, 4, 12, 4, 3, 5, 2], av = [4, 4, 5, 6, 6, 5, 4, 4], a = axis(12, d, 3);
      return leg([['Issue (cycle time, gün)', S[0]], ['Hareketli ortalama', S[1]]]) + svg(a.g + `<path d="${poly(av, a)}" class="ln" style="stroke:${S[1]}"/>` + dots(v, a, S[0], 'cycle time', d), 'Control chart') + tab(['Tarih', 'Cycle time (gün)', 'Ortalama'], d.map((x, i) => [x, v[i], av[i]])); },
    cvr() { const d = ['1. hf', '2. hf', '3. hf', '4. hf', '5. hf', '6. hf'], c = [8, 18, 29, 38, 46, 52], r = [5, 12, 20, 31, 43, 55], a = axis(60, d, 20);
      return leg([['Oluşturulan (Created)', S[1]], ['Çözülen (Resolved)', S[0]]]) + svg(a.g + `<path d="${poly(c, a)}" class="ln" style="stroke:${S[1]}"/><path d="${poly(r, a)}" class="ln" style="stroke:${S[0]}"/>` + dots(c, a, S[1], 'oluşturulan', d) + dots(r, a, S[0], 'çözülen', d), 'Created vs resolved') + tab(['Hafta', 'Oluşturulan', 'Çözülen'], d.map((x, i) => [x, c[i], r[i]])); },
    age() { const d = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz'], v = [14, 17, 21, 26, 22, 18], a = axis(30, d, 10, 1);
      return svg(a.g + d.map((x, i) => bar(a.x(i) - 18, a.y(v[i]), 36, a.y(0) - a.y(v[i]), S[0], `${x} · ortalama yaş: ${v[i]} gün`)).join(''), 'Average age') + tab(['Ay', 'Ortalama yaş (gün)'], d.map((x, i) => [x, v[i]])); },
    pie() { const v = [['To Do', 9, S[2]], ['In Progress', 6, S[1]], ['Done', 15, S[0]]], t = 30; let g = 0; const r = 70, c = 2 * Math.PI * r;
      return `<div class="pie"><svg viewBox="0 0 200 200" width="180" role="img" aria-label="Statü dağılımı">${v.map(([n, q, k]) => { const o = `<circle cx="100" cy="100" r="${r}" fill="none" stroke="${k}" stroke-width="44" stroke-dasharray="${q / t * c - 3} ${c}" stroke-dashoffset="${-g}" transform="rotate(-90 100 100)" data-tip="${n}: ${q}"/>`; g += q / t * c; return o; }).join('')}</svg><ul>${v.map(([n, q, k]) => `<li><i style="background:${k}"></i>${n}<b>${q}</b><span>%${q / t * 100}</span></li>`).join('')}</ul></div>`; },
    two() { const c = ['To Do', 'In Progress', 'Done'], r = [['Elif', 2, 3, 6], ['Mert', 4, 1, 5], ['Can', 1, 2, 4], ['Zeynep', 2, 0, 0]]; return `<div class="scroll"><table class="two"><thead><tr><th>Assignee</th>${c.map(x => `<th>${x}</th>`).join('')}<th>Toplam</th></tr></thead><tbody>${r.map(x => `<tr><th>${x[0]}</th>${x.slice(1).map(v => `<td style="--a:${v * 7}%">${v}</td>`).join('')}<td><b>${x[1] + x[2] + x[3]}</b></td></tr>`).join('')}</tbody></table></div>`; }
  };
  V.chart = (b, a) => { const [k, ...c] = a.split(' '); return fig(C[k](), (c.join(' ') || '') + ' (örnek veri)', 'cht'); };
  V.result = b => `<div class="live" data-jql="${esc(b.trim())}"></div>`;

  /* Tek ipucu balonu */
  const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true;
  document.addEventListener('pointerover', e => { const t = e.target.closest?.('[data-tip]'); if (!t) { tip.hidden = true; return; } tip.textContent = t.dataset.tip; tip.hidden = false; });
  document.addEventListener('pointermove', e => { if (!tip.hidden) { tip.style.left = Math.min(innerWidth - 210, e.clientX + 12) + 'px'; tip.style.top = e.clientY + 14 + 'px'; } });
  document.addEventListener('DOMContentLoaded', () => document.body.append(tip));
})();

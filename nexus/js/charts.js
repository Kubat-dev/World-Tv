/* NEXUS charts: dependency-free, responsive SVG with shared tooltip, legend toggles, keyboard access and drill-down. */
(() => {
  const { t, html, $, $$ } = NX, slots = new Map(), esc = NX.esc;
  let seq = 0;
  /* Views place NX.chart(cfg) in their markup; hydrate() draws it once the element is in the page */
  NX.chart = cfg => { const id = 'ch' + seq++; slots.set(id, cfg); return html`<div class="chart" data-chart="${id}" style="min-height:${cfg.h || 220}px"></div>`; };
  const ro = new ResizeObserver(es => es.forEach(e => { const el = e.target; if (!el.isConnected) return ro.unobserve(el); if (Math.abs((el._w || 0) - el.clientWidth) > 1) draw(el); }));
  NX.hydrate = root => {
    $$('[data-chart]', root).forEach(el => { if (el._cfg) return; el._cfg = slots.get(el.dataset.chart); slots.delete(el.dataset.chart); el._off = new Set(); draw(el); ro.observe(el); });
    if (slots.size > 60) slots.clear();
  };
  NX.redraw = () => $$('[data-chart]').forEach(draw);

  /* ---------- Tooltip ---------- */
  const tip = () => $('#tip');
  const showTip = (x, y, title, rows, foot) => {
    const t = tip();
    t.innerHTML = html`<b>${title}</b>${rows.map(r => html`<div><i style="background:${r.color}"></i><span>${r.name}</span><strong>${r.value}</strong></div>`)}${foot && html`<small>${foot}</small>`}`;
    t.hidden = false;
    const w = t.offsetWidth, h = t.offsetHeight;
    t.style.left = (x + 16 + w > innerWidth ? Math.max(8, x - w - 14) : x + 14) + 'px';
    t.style.top = NX.clamp(y - h / 2, 8, innerHeight - h - 8) + 'px';
  };
  const hideTip = () => { tip().hidden = true; };
  NX.hideTip = hideTip;
  document.addEventListener('scroll', hideTip, true);

  const nice = m => { if (m <= 5) return { max: Math.max(1, Math.ceil(m)), step: m <= 2 ? 1 : m <= 4 ? 1 : 1 }; const p = 10 ** Math.floor(Math.log10(m / 4)), s = [1, 2, 2.5, 5, 10].map(k => k * p).find(s => m / s <= 5 && s % 1 === 0) || Math.ceil(m / 4); return { max: Math.ceil(m / s) * s, step: s }; };
  const legend = (el, items) => html`<div class="legend">${items.map((s, k) => html`<button type="button" data-leg="${k}" aria-pressed="${String(!el._off.has(k))}" title="Show or hide ${s.name}"><i class="${s.dashed ? 'dash' : ''}" style="--c:${s.color}"></i>${s.name}</button>`)}</div>`;

  function draw(el) {
    const c = el._cfg; if (!c || !el.clientWidth) return;
    el._w = el.clientWidth;
    c.type === 'donut' ? donut(el, c) : c.type === 'hbar' ? hbar(el, c) : xy(el, c);
    $$('[data-leg]', el).forEach(b => b.onclick = () => { const k = +b.dataset.leg; el._off.has(k) ? el._off.delete(k) : el._off.size < c.series.length - 1 && el._off.add(k); draw(el); $(`[data-leg="${k}"]`, el)?.focus(); });
  }

  /* ---------- Line, area, column (grouped or stacked) ---------- */
  function xy(el, c) {
    const W = el.clientWidth, H = c.h || 220, L = 34, Rr = 10, T = 10, B = 26, pw = W - L - Rr, ph = H - T - B, n = c.x.length;
    const S = c.series.map((s, k) => ({ ...s, k })).filter(s => !el._off.has(s.k)), stacked = c.stacked || c.type === 'area';
    const fmt = c.fmt || (v => v), val = (s, i) => s.values[i] ?? 0;
    const top = Math.max(1, ...(c.refs || []).map(r => r.value), ...c.x.map((_, i) => stacked ? NX.sum(S, s => val(s, i)) : Math.max(0, ...S.map(s => val(s, i)))));
    const { max, step } = nice(top * 1.04), y = v => T + ph - v / max * ph, band = pw / n, bars = c.type === 'bar';
    const x = bars ? i => L + band * (i + 0.5) : i => L + (n > 1 ? pw * i / (n - 1) : pw / 2);
    let g = '';
    for (let v = 0; v <= max + 1e-9; v += step) g += `<line class="${v ? 'grid' : 'axis'}" x1="${L}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}"/><text class="tk" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${esc(fmt(v))}</text>`;
    const lw = Math.max(...c.x.map(l => String(l).length)) * 6.6 + 12, every = Math.max(1, Math.ceil(n * lw / pw));
    c.x.forEach((l, i) => { if (i % every === 0) { const edge = !bars && (i === 0 ? 'start' : i === n - 1 ? 'end' : ''); g += `<text class="tk" x="${x(i)}" y="${H - 7}" text-anchor="${edge || 'middle'}">${esc(l)}</text>`; } });
    const base = c.x.map(() => 0);
    if (bars) {
      const live = S.filter(s => !s.line), bw = Math.min(24, stacked ? band * 0.56 : band * 0.7 / live.length - 2), R = 4;
      c.x.forEach((_, i) => {
        const up = live.filter(s => val(s, i) > 0);
        live.forEach((s, j) => {
          const v = val(s, i); if (v <= 0) return;
          const x0 = stacked ? x(i) - bw / 2 : x(i) - (live.length * (bw + 2) - 2) / 2 + j * (bw + 2), y1 = y(base[i] + v), y0 = y(base[i]) - (stacked && base[i] ? 2 : 0), h = Math.max(1, y0 - y1);
          const r = !stacked || s === up[up.length - 1] ? Math.min(R, h, bw / 2) : 0;
          const col = s.colors ? s.colors[i] : s.color;
          g += `<path class="mark" data-i="${i}" fill="${col}" d="M${x0},${y0}V${y1 + r}q0,${-r} ${r},${-r}h${bw - 2 * r}q${r},0 ${r},${r}V${y0}z"/>`;
          if (stacked) base[i] += v;
          else if (c.labels && live.length === 1) g += `<text class="vl" x="${x(i)}" y="${y1 - 6}" text-anchor="middle">${esc(fmt(v))}</text>`;
        });
      });
    }
    S.filter(s => !bars || s.line).forEach(s => {
      const p = s.values.map((v, i) => v == null ? null : [x(i), y(c.type === 'area' ? base[i] + v : v)]).map((q, i) => q && [...q, i]).filter(Boolean);
      if (!p.length) return;
      if (c.type === 'area') {
        const lo = p.map(([a, , i]) => [a, y(base[i])]).reverse();
        g += `<path class="area" fill="${s.color}" d="M${p.map(a => a[0] + ',' + a[1]).join('L')}L${lo.map(a => a.join(',')).join('L')}z"/>`;
        p.forEach(([, , i]) => { base[i] += s.values[i]; });
      } else {
        if (s.fill) g += `<path fill="${s.color}" opacity=".1" d="M${p[0][0]},${y(0)}L${p.map(a => a[0] + ',' + a[1]).join('L')}L${p[p.length - 1][0]},${y(0)}z"/>`;
        g += `<path class="line" stroke="${s.color}" ${s.dashed ? 'stroke-dasharray="6 4" stroke-width="1.5"' : ''} d="M${p.map(a => a[0] + ',' + a[1]).join('L')}"/>`;
        const e = p[p.length - 1]; if (!s.dashed) g += `<circle class="dot" cx="${e[0]}" cy="${e[1]}" r="4.5" fill="${s.color}"/>`;
      }
    });
    (c.refs || []).forEach(r => { g += `<line class="ref" x1="${L}" x2="${W - Rr}" y1="${y(r.value)}" y2="${y(r.value)}"/><text class="rl" x="${W - Rr}" y="${y(r.value) - 6}" text-anchor="end">${esc(r.label)} ${esc(fmt(r.value))}</text>`; });
    el.innerHTML = html`${c.series.length > 1 && legend(el, c.series)}<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" tabindex="0" aria-label="${c.label || c.series.map(s => s.name).join(', ')}. Use arrow keys to read values.">${NX.raw(g)}<line class="cross" y1="${T}" y2="${T + ph}" hidden></line></svg>`;
    const svg = $('svg', el), cross = $('.cross', svg);
    let cur = -1;
    const show = (i, px, py) => {
      cur = i;
      $$('.mark', svg).forEach(m => m.classList.toggle('dim', +m.dataset.i !== i));
      if (!bars) { cross.removeAttribute('hidden'); cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); }
      const rows = S.filter(s => s.values[i] != null).map(s => ({ name: s.name, color: s.colors ? s.colors[i] : s.color, value: fmt(s.values[i]) }));
      if (c.type === 'area') rows.reverse();
      if (rows.length) showTip(px, py, c.tips?.[i] || c.x[i], rows, c.onClick && (c.hint || t('Click to open'))); else hideTip();
    };
    const clear = () => { cur = -1; hideTip(); cross.setAttribute('hidden', ''); $$('.mark', svg).forEach(m => m.classList.remove('dim')); };
    const at = e => { const px = e.clientX - svg.getBoundingClientRect().left; return NX.clamp(bars ? Math.floor((px - L) / band) : Math.round((px - L) / pw * (n - 1)), 0, n - 1); };
    svg.onpointermove = e => show(at(e), e.clientX, e.clientY);
    svg.onpointerleave = clear; svg.onblur = clear;
    if (c.onClick) { svg.classList.add('hit'); svg.onclick = e => { const i = at(e); clear(); c.onClick(i); }; }
    svg.onkeydown = e => {
      if (e.key === 'Enter' && cur >= 0 && c.onClick) { const i = cur; clear(); return c.onClick(i); }
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const i = NX.clamp(cur + d, 0, n - 1), r = svg.getBoundingClientRect(); show(i, r.left + x(i), r.top + H / 2);
    };
  }

  /* ---------- Donut with a readable key ---------- */
  function donut(el, c) {
    const tot = NX.sum(c.items, i => i.value), R = 62, r = 44, C = 74;
    let a = -Math.PI / 2, g = '';
    const live = c.items.filter(i => i.value > 0);
    live.forEach(it => {
      const k = c.items.indexOf(it), da = it.value / tot * Math.PI * 2, gap = live.length > 1 ? 0.018 : 0, s = a + gap, e = a + Math.min(da, Math.PI * 1.9999) - gap, big = e - s > Math.PI ? 1 : 0, pt = (q, t) => `${C + q * Math.cos(t)},${C + q * Math.sin(t)}`;
      g += `<path class="mark" data-k="${k}" fill="${it.color}" d="M${pt(R, s)}A${R},${R} 0 ${big} 1 ${pt(R, e)}L${pt(r, e)}A${r},${r} 0 ${big} 0 ${pt(r, s)}z"/>`; a += da;
    });
    if (!tot) g = `<circle cx="${C}" cy="${C}" r="${(R + r) / 2}" fill="none" class="void" stroke-width="${R - r}"/>`;
    el.innerHTML = html`<div class="donut"><svg width="148" height="148" viewBox="0 0 148 148" role="img" aria-label="${c.label}">${NX.raw(g)}<text class="big" x="${C}" y="${C + 4}" text-anchor="middle">${c.center ?? tot}</text><text class="tk" x="${C}" y="${C + 21}" text-anchor="middle">${c.unit}</text></svg>
      <ul>${c.items.map((it, k) => html`<li><button type="button" data-k="${k}"><i style="background:${it.color}"></i><span>${it.label}</span><b>${it.value}</b><small>${NX.pct(it.value, tot)}%</small></button></li>`)}</ul></div>`;
    $$('[data-k]', el).forEach(m => {
      const k = +m.dataset.k, it = c.items[k];
      m.onpointerenter = m.onfocus = () => $$('.mark', el).forEach(x => x.classList.toggle('dim', +x.dataset.k !== k));
      if (m.tagName === 'path') m.onpointermove = e => showTip(e.clientX, e.clientY, it.label, [{ name: c.unit, color: it.color, value: `${it.value} (${NX.pc(NX.pct(it.value, tot))})` }], c.onClick && t('Click to open'));
      m.onpointerleave = m.onblur = () => { hideTip(); $$('.mark', el).forEach(x => x.classList.remove('dim')); };
      if (c.onClick) m.onclick = () => { hideTip(); c.onClick(k); };
    });
  }

  /* ---------- Horizontal bars; items may hold stacked parts ---------- */
  function hbar(el, c) {
    const max = Math.max(1, c.max || 0, ...c.items.map(i => NX.sum(i.parts, p => p.value))), fmt = c.fmt || (v => v);
    const keys = c.keys || [];
    el.innerHTML = html`${keys.length > 1 && html`<div class="legend">${keys.map(k => html`<span><i style="--c:${k.color}"></i>${k.name}</span>`)}</div>`}<div class="hbars">${c.items.map((it, k) => html`<button type="button" data-k="${k}"><span class="hl">${it.lead}${it.label}</span><span class="ht">${it.parts.map(p => p.value > 0 && html`<i style="width:${p.value / max * 100}%;background:${p.color}"></i>`)}</span><b>${it.text ?? fmt(NX.sum(it.parts, p => p.value))}</b></button>`)}</div>`;
    $$('[data-k]', el).forEach(b => {
      const it = c.items[b.dataset.k];
      b.onpointermove = e => showTip(e.clientX, e.clientY, it.label, it.parts.map(p => ({ name: p.name, color: p.color, value: fmt(p.value) })), c.onClick && t('Click to open'));
      b.onpointerleave = hideTip;
      b.onclick = () => { hideTip(); c.onClick?.(+b.dataset.k); };
    });
  }

  NX.spark = (vals, color) => {
    if (!vals.length) return '';
    const m = Math.max(1, ...vals), w = 72, h = 26, p = vals.map((v, i) => `${(i / Math.max(1, vals.length - 1) * (w - 6) + 3).toFixed(1)},${(h - 3 - v / m * (h - 8)).toFixed(1)}`);
    return html`<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M${p.join('L')}" stroke="${color}"/><circle cx="${p[p.length - 1].split(',')[0]}" cy="${p[p.length - 1].split(',')[1]}" r="2.5" fill="${color}"/></svg>`;
  };
  NX.ring = (v, color, size = 44) => { const r = size / 2 - 4, c = 2 * Math.PI * r; return html`<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${NX.pc(v)}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" style="stroke:${color};stroke-dasharray:${c * NX.clamp(v, 0, 100) / 100} ${c}"/></svg>`; };

  /* Rasterise a chart for export: computed styles are copied inline because the SVG leaves the page */
  NX.chartPng = (el, name) => {
    const src = $('svg', el); if (!src) return NX.toast(t('This report has no chart image'), { kind: 'warn' });
    const c = src.cloneNode(true), a = [src, ...$$('*', src)], b = [c, ...$$('*', c)], W = src.clientWidth || +src.getAttribute('width'), H = src.clientHeight || +src.getAttribute('height');
    a.forEach((n, i) => { const s = getComputedStyle(n); for (const p of ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'font-size', 'font-weight', 'fill-opacity']) b[i].style.setProperty(p, s.getPropertyValue(p)); b[i].style.fontFamily = 'sans-serif'; });
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const im = new Image(), bg = getComputedStyle(document.body).getPropertyValue('--surface');
    im.onload = () => { const k = document.createElement('canvas'); k.width = W * 2; k.height = H * 2; const x = k.getContext('2d'); x.scale(2, 2); x.fillStyle = bg; x.fillRect(0, 0, W, H); x.drawImage(im, 0, 0, W, H); k.toBlob(bl => NX.save(name + '.png', bl, 'image/png')); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
  };
})();

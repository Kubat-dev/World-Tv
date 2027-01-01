/* JQL motoru (ayrıştırıcı + değerlendirici) ve Playground arayüzü.
   Jira davranışı örnek veri üzerinde taklit edilir; hiçbir sunucuya istek gitmez. */
(() => {
  const DAY = 864e5, now0 = new Date(), at = (d, h = 10) => { const x = new Date(now0); x.setHours(h, 0, 0, 0); return +new Date(x.getTime() + d * DAY); };
  const ME = 'Elif';
  const USERS = ['Elif', 'Mert', 'Can', 'Zeynep', 'Deniz'];
  const GROUPS = { 'jira-developers': ['Elif', 'Mert', 'Can'], 'jira-testers': ['Zeynep'], 'product-team': ['Deniz'] };
  const SPRINTS = { 'ABC Sprint 11': 'closed', 'ABC Sprint 12': 'open', 'ABC Sprint 13': 'future' };
  const VERSIONS = { '2.3.0': true, '2.4.0': false, '3.0.0': false };
  const PRI = ['Lowest', 'Low', 'Medium', 'High', 'Highest'], STAT = ['To Do', 'In Progress', 'In Review', 'Testing', 'Done'], TYPES = ['Epic', 'Story', 'Task', 'Bug', 'Sub-task'];
  /* anahtar|tür|özet|statü|öncelik|assignee|reporter|oluşturma|güncelleme|bitiş|çözüm günü|sprint|etiket|bileşen|fixVersion|SP|parent|geçmiş(statü@gün@kim) */
  const RAW = `ABC-10|Epic|Mobil ödeme deneyimi|In Progress|High|Deniz|Deniz|-60|-1|20|||mobil,ödeme|Ödeme Servisi|2.4.0|||In Progress@-40@Deniz
ABC-11|Story|Kayıtlı kartla ödeme|In Progress|High|Elif|Deniz|-20|0|4||ABC Sprint 12|mobil,ödeme|Ödeme Servisi|2.4.0|5|ABC-10|In Progress@-3@Elif
ABC-12|Task|Ödeme bildirimi metinleri|To Do|Medium|Can|Deniz|-12|-4|-2||ABC Sprint 12|içerik|Bildirim|2.4.0|2|ABC-10|
ABC-13|Story|Taksit seçenekleri|To Do|Medium||Deniz|-18|-9|||ABC Sprint 13|ödeme|Ödeme Servisi|3.0.0|8|ABC-10|
ABC-14|Sub-task|Kart listesi servisi|Done|Medium|Mert|Elif|-9|-2||-2|ABC Sprint 12||Ödeme Servisi|2.4.0||ABC-11|In Progress@-6@Mert;Done@-2@Mert
ABC-15|Sub-task|Ödeme butonu|In Progress|Medium|Elif|Elif|-9|-1|||ABC Sprint 12||Mobil Arayüz|2.4.0||ABC-11|In Progress@-1@Elif
ABC-16|Bug|3D Secure dönüşü hatalı|In Review|Highest|Mert|Zeynep|-5|0|-1||ABC Sprint 12|ödeme,canlı|Ödeme Servisi|2.4.0|3|ABC-10|In Progress@-4@Mert;In Review@-1@Mert
ABC-17|Bug|Android 15 açılış çökmesi|To Do|Highest||Zeynep|-2|-2|1|||canlı,android|Mobil Arayüz||||
ABC-18|Story|Ödeme geçmişi ekranı|Testing|Medium|Zeynep|Deniz|-25|-1|3||ABC Sprint 12|mobil|Mobil Arayüz|2.4.0|5|ABC-10|In Progress@-10@Can;In Review@-5@Can;Testing@-2@Zeynep
ABC-19|Bug|Tutar yanlış para biriminde|Done|High|Can|Zeynep|-14|-6|-7|-6|ABC Sprint 11|ödeme|Ödeme Servisi|2.3.0|2|ABC-10|In Progress@-12@Can;Testing@-8@Can;In Progress@-7@Zeynep;Done@-6@Zeynep
ABC-20|Task|Ödeme API sözleşmesi|Done|High|Mert|Mert|-35|-16||-16|ABC Sprint 11|api|Ödeme Servisi|2.3.0|3|ABC-10|In Progress@-20@Mert;Done@-16@Mert
ABC-21|Story|Biyometrik onay|To Do|Low||Deniz|-50|-45|||||Mobil Arayüz|3.0.0|8|ABC-10|
ABC-22|Task|Eski ödeme kütüphanesini kaldır|In Progress|Low|Mert|Mert|-48|-31|-20|||teknik-borç|Ödeme Servisi|||ABC-10|In Progress@-31@Mert
ABC-23|Bug|Bildirim iki kez geliyor|To Do|Medium|Can|Zeynep|-1|-1|0||ABC Sprint 12||Bildirim|2.4.0|1|ABC-10|
XYZ-4|Epic|Web sitesi yenileme|In Progress|Medium|Deniz|Deniz|-70|-5|45|||web|||||In Progress@-60@Deniz
XYZ-5|Story|Yeni ana sayfa|In Review|High|Elif|Deniz|-28|-1|-3|||web,seo||||XYZ-4|In Progress@-14@Elif;In Review@-1@Elif
XYZ-6|Task|Blog içeriklerini taşı|In Progress|Low|Deniz|Deniz|-22|-13|7|||içerik||||XYZ-4|In Progress@-13@Deniz
XYZ-7|Bug|Form gönderilmiyor|To Do|High||Mert|0|0|||||||||
XYZ-8|Task|Site haritası|Done|Low|Can|Deniz|-30|-9|-10|-9||seo||||XYZ-4|In Progress@-15@Can;Done@-9@Can
XYZ-9|Story|Çerez tercihleri|To Do|Medium|Zeynep|Deniz|-6|-3|6|||web,hukuk||||XYZ-4|
XYZ-10|Bug|Mobil menü kapanmıyor|Done|Medium|Elif|Zeynep|-8|-3||-3||web|||||In Progress@-5@Elif;Done@-3@Elif
IK-1|Task|Yeni çalışan karşılama listesi|In Progress|Medium|Deniz|Deniz|-10|-1|2|||onboarding|||||In Progress@-4@Deniz
IK-2|Task|Dizüstü bilgisayar siparişi|To Do|High|Can|Deniz|-3|-3|-1|||onboarding||||IK-1|
IK-3|Task|İzin politikası güncellemesi|To Do|Lowest||Deniz|-90|-80|-30||||||||`;
  const D = s => s === '' ? null : at(+s), A = s => s ? s.split(',') : [];
  const DATA = RAW.split('\n').map(l => { const c = l.split('|');
    const hist = [{ v: 'To Do', at: D(c[7]), by: c[6] }, ...(c[17] ? c[17].split(';').map(h => { const [v, d, by] = h.split('@'); return { v, at: at(+d, 9), by }; }) : [])];
    return { key: c[0], project: c[0].split('-')[0], type: c[1], summary: c[2], status: c[3], priority: c[4], assignee: c[5] || null, reporter: c[6], created: Math.min(D(c[7]), +now0 - 6e5), updated: c[8] === '0' ? +now0 - 3e5 : D(c[8]), due: D(c[9]), resolutiondate: D(c[10]), resolution: c[10] ? 'Done' : null, sprint: c[11] || null, labels: A(c[12]), component: A(c[13]), fixVersion: A(c[14]), points: c[15] ? +c[15] : null, parent: c[16] || null, hist }; });

  const F = { /* ad: [veri alanı, tür, geçmişi var mı] */
    project: ['project', 'proj'], space: ['project', 'proj'], key: ['key', 'key'], issuekey: ['key', 'key'], id: ['key', 'key'], issue: ['key', 'key'], issuetype: ['type', 'type'], type: ['type', 'type'], summary: ['summary', 'text'], text: ['summary', 'text'], description: ['summary', 'text'],
    status: ['status', 'status', 1], statuscategory: ['cat', 'cat'], priority: ['priority', 'pri'], assignee: ['assignee', 'user'], reporter: ['reporter', 'user'], creator: ['reporter', 'user'], created: ['created', 'date'], createddate: ['created', 'date'], updated: ['updated', 'date'], updateddate: ['updated', 'date'], due: ['due', 'date'], duedate: ['due', 'date'], resolved: ['resolutiondate', 'date'], resolutiondate: ['resolutiondate', 'date'],
    resolution: ['resolution', 'res'], sprint: ['sprint', 'sprint'], labels: ['labels', 'multi'], component: ['component', 'multi'], fixversion: ['fixVersion', 'ver'], 'story points': ['points', 'num'], 'story point estimate': ['points', 'num'], parent: ['parent', 'key'], 'epic link': ['parent', 'key']
  };
  const val = (i, f) => f === 'cat' ? (i.status === 'Done' ? 'Done' : i.status === 'To Do' ? 'To Do' : 'In Progress') : i[f];
  class JqlError extends Error { constructor(m, p) { super(m); this.pos = p; } }

  function lex(s) {
    const T = [], re = /\s+|"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|(!=|!~|<=|>=|=|~|<|>)|([(),])|([^\s"'(),=<>~!]+)|(.)/gy; let m;
    while (re.lastIndex < s.length && (m = re.exec(s))) {
      const p = m.index;
      if (m[1] != null || m[2] != null) T.push({ k: 'str', v: (m[1] ?? m[2]).replace(/\\(.)/g, '$1'), p });
      else if (m[3]) T.push({ k: 'op', v: m[3], p }); else if (m[4]) T.push({ k: m[4], v: m[4], p });
      else if (m[5]) T.push({ k: 'w', v: m[5], p });
      else if (m[6]) throw new JqlError(/["']/.test(m[6]) ? 'Açılan tırnak kapatılmamış.' : `Beklenmeyen karakter: ${m[6]}`, p);
    }
    T.push({ k: 'end', v: '', p: s.length }); return T;
  }

  function parse(src) {
    const T = lex(src); let i = 0;
    const pk = (o = 0) => T[Math.min(i + o, T.length - 1)], is = (w, o = 0) => pk(o).k === 'w' && pk(o).v.toUpperCase() === w, eat = w => is(w) && (i++, true);
    const need = k => { if (pk().k !== k) throw new JqlError(`Burada “${k}” bekleniyordu${pk().k === 'end' ? ' ama sorgu bitti' : `, “${pk().v}” bulundu`}.`, pk().p); return T[i++]; };
    const or = () => { let a = and(); while (eat('OR')) a = { o: 'or', a, b: and() }; return a; };
    const and = () => { let a = not(); while (eat('AND')) a = { o: 'and', a, b: not() }; return a; };
    const not = () => { if (eat('NOT')) return { o: 'not', a: not() }; if (pk().k === '(') { i++; const e = or(); need(')'); return e; } return clause(); };
    const operand = () => { const t = pk();
      if (t.k === '(') { i++; const l = [operand()]; while (pk().k === ',') { i++; l.push(operand()); } need(')'); return { k: 'list', l }; }
      if (t.k === 'str') { i++; return { k: 'v', v: t.v, p: t.p }; }
      if (t.k !== 'w') throw new JqlError(t.k === 'end' ? 'Operatörden sonra bir değer bekleniyordu.' : `Değer bekleniyordu, “${t.v}” bulundu.`, t.p);
      if (/^(AND|OR|ORDER)$/i.test(t.v)) throw new JqlError(`“${t.v}” öncesinde değer eksik.`, t.p);
      i++;
      if (pk().k === '(') { i++; const a = []; while (pk().k !== ')') { a.push(operand().v); if (pk().k === ',') i++; else if (pk().k !== ')') throw new JqlError('Fonksiyon parantezi kapatılmamış.', pk().p); } i++; return { k: 'fn', f: t.v, a, p: t.p }; }
      const nx = pk(), nf = nx.k === 'w' && F[nx.v.toLowerCase()] && (pk(1).k === 'op' || /^(in|is|not|was|changed)$/i.test(pk(1).v));
      if (nx.k === 'w' && !nf && !/^(AND|OR|ORDER|AFTER|BEFORE|BY|DURING|ON|FROM|TO)$/i.test(pk().v)) throw new JqlError(`Boşluk içeren değerler tırnak ister: "${t.v} ${pk().v}"`, t.p);
      return { k: 'v', v: t.v, p: t.p }; };
    const preds = ws => { const r = []; for (;;) { const t = pk(); if (t.k === 'w' && ws.includes(t.v.toUpperCase())) { i++; r.push([t.v.toUpperCase(), operand()]); } else return r; } };
    const clause = () => { const t = pk(); if (t.k !== 'w' && t.k !== 'str') throw new JqlError(t.k === 'end' ? 'Sorgu eksik: bir alan adı bekleniyordu.' : `Alan adı bekleniyordu, “${t.v}” bulundu.`, t.p); i++;
      let name = t.v.toLowerCase(); if (name === 'story' && /^(points?|point)$/i.test(pk().v)) throw new JqlError('Boşluk içeren alan adı tırnak ister: "Story Points"', t.p);
      const f = F[name]; if (!f) { const near = Object.keys(F).find(k => k.startsWith(name.slice(0, 3))); throw new JqlError(`“${t.v}” adında bir alan yok.${near ? ` Bunu mu demek istedin: ${near}?` : ''}`, t.p); }
      const o = pk(); let op, v, pr = [];
      if (o.k === 'op') { i++; op = o.v; v = operand(); }
      else if (eat('IN')) { op = 'in'; v = operand(); }
      else if (is('NOT') && is('IN', 1)) { i += 2; op = 'not in'; v = operand(); }
      else if (eat('IS')) { op = eat('NOT') ? 'is not' : 'is'; const e = pk(); if (!is('EMPTY') && !is('NULL')) throw new JqlError('IS / IS NOT yalnızca EMPTY veya NULL ile kullanılır.', e.p); i++; }
      else if (eat('WAS')) { op = 'was'; if (eat('NOT')) op = 'was not'; if (eat('IN')) op += ' in'; v = operand(); pr = preds(['AFTER', 'BEFORE', 'BY', 'ON', 'DURING']); }
      else if (eat('CHANGED')) { op = 'changed'; pr = preds(['AFTER', 'BEFORE', 'BY', 'ON', 'DURING', 'FROM', 'TO']); }
      else throw new JqlError(o.k === 'end' ? `“${t.v}” alanından sonra operatör bekleniyordu (=, in, is…).` : `“${o.v}” bir operatör değil.`, o.p);
      if (/^(was|changed)/.test(op) && !f[2]) throw new JqlError('Playground’da WAS ve CHANGED yalnızca status alanı için geçmiş verisi içerir. Jira’da assignee, priority, reporter, resolution ve fixVersion gibi alanlarda da çalışır.', t.p);
      if (/^[<>]/.test(op) && !/date|num|pri|key|ver/.test(f[1])) throw new JqlError(`“${op}” operatörü ${t.v} alanında kullanılamaz; tarih, sayı, öncelik ve sürüm alanları içindir.`, o.p);
      if (/~/.test(op) && f[1] !== 'text') throw new JqlError(`“${op}” metin araması içindir; ${t.v} için = veya in kullan.`, o.p);
      if (/^!?=$/.test(op) && f[1] === 'text') throw new JqlError(`${t.v} alanında = yerine ~ (içerir) kullanılır.`, o.p);
      if (op === 'in' || op === 'not in') { if (v.k === 'v') throw new JqlError('IN parantezli liste ister: in (A, B)', v.p); } else if (v && v.k === 'list' && !/ in$/.test(op)) throw new JqlError('Liste yalnızca IN ile kullanılır.', o.p);
      const n = { o: 'c', f, name: t.v, op, v, pr }; check(n); return n; };
    const check = n => { const sets = { proj: ['ABC', 'XYZ', 'IK'], type: TYPES, status: STAT, pri: PRI, user: USERS, cat: ['To Do', 'In Progress', 'Done'], res: ['Done', 'Unresolved'], sprint: Object.keys(SPRINTS), ver: Object.keys(VERSIONS) }[n.f[1]];
      const one = x => { if (!x) return; if (x.k === 'list') return x.l.forEach(one); if (x.k === 'fn') return run(x, n.f); if (/^(empty|null)$/i.test(x.v)) return; if (n.f[1] === 'date') return void toDate(x); if (n.f[1] === 'num' && isNaN(x.v)) throw new JqlError('Sayısal değer bekleniyordu.', x.p); if (n.f[1] === 'type' && /^subtask$/i.test(x.v)) return; if (sets && !sets.some(s => s.toLowerCase() === x.v.toLowerCase())) throw new JqlError(`“${x.v}” değeri ${n.name} alanında yok. Geçerli değerler: ${sets.join(', ')}.`, x.p); };
      one(n.v); };
    let w = null, ord = [];
    if (pk().k !== 'end' && !is('ORDER')) w = or();
    if (eat('ORDER')) { if (!eat('BY')) throw new JqlError('ORDER’dan sonra BY gelmeli.', pk().p); do { const t = T[i++], f = F[t.v.toLowerCase()]; if (!f) throw new JqlError(`“${t.v}” alanına göre sıralanamaz.`, t.p); let d = 1; if (eat('DESC')) d = -1; else eat('ASC'); ord.push([f, d]); } while (pk().k === ',' && ++i); }
    if (pk().k !== 'end') throw new JqlError(`“${pk().v}” beklenmiyordu. İki koşul arasına AND veya OR koy.`, pk().p);
    return { w, ord };
  }

  const rel = (s, base = new Date()) => { const m = String(s).match(/^([+-]?\d+)(m|h|d|w)$/); if (!m) return null; const n = +m[1], x = new Date(base); if (m[2] === 'm') x.setMinutes(x.getMinutes() + n); if (m[2] === 'h') x.setHours(x.getHours() + n); if (m[2] === 'd') x.setDate(x.getDate() + n); if (m[2] === 'w') x.setDate(x.getDate() + 7 * n); return +x; };
  function bound(f, arg, p) {
    const m = f.toLowerCase().match(/^(start|end)of(day|week|month|year)$/); const x = new Date(); x.setHours(0, 0, 0, 0);
    if (m[2] === 'week') x.setDate(x.getDate() - x.getDay()); if (m[2] === 'month') x.setDate(1); if (m[2] === 'year') x.setMonth(0, 1);
    const step = (u, n) => u === 'day' ? x.setDate(x.getDate() + n) : u === 'week' ? x.setDate(x.getDate() + 7 * n) : u === 'month' ? x.setMonth(x.getMonth() + n) : x.setFullYear(x.getFullYear() + n);
    if (m[1] === 'end') step(m[2], 1);
    if (arg) { const a = String(arg).match(/^([+-]?\d+)([dwMy])?$/); if (!a) throw new JqlError(`Geçersiz kaydırma değeri “${arg}”. Örnek: startOfDay(-1d)`, p); step(a[2] ? { d: 'day', w: 'week', M: 'month', y: 'year' }[a[2]] : m[2], +a[1]); }
    return +x - (m[1] === 'end' ? 1 : 0);
  }
  function run(x, f) {
    const n = x.f.toLowerCase(), bad = () => { throw new JqlError(`${x.f}() fonksiyonu bu alanda kullanılamaz.`, x.p); };
    if (/^(start|end)of(day|week|month|year)$/.test(n)) { if (f[1] !== 'date') bad(); return bound(n, x.a[0], x.p); }
    if (n === 'now') return Date.now(); if (n === 'currentuser') return f[1] === 'user' ? ME : bad();
    if (n === 'membersof') { if (f[1] !== 'user') bad(); const g = GROUPS[x.a[0]]; if (!g) throw new JqlError(`“${x.a[0] ?? ''}” grubu yok. Gruplar: ${Object.keys(GROUPS).join(', ')}.`, x.p); return g; }
    const sp = { opensprints: 'open', closedsprints: 'closed', futuresprints: 'future' }[n]; if (sp) return f[1] === 'sprint' ? Object.keys(SPRINTS).filter(k => SPRINTS[k] === sp) : bad();
    if (n === 'releasedversions' || n === 'unreleasedversions') return f[1] === 'ver' ? Object.keys(VERSIONS).filter(k => VERSIONS[k] === (n[0] === 'r')) : bad();
    throw new JqlError(`“${x.f}()” fonksiyonu Playground’da tanımlı değil.`, x.p);
  }
  function toDate(x) { if (x.k === 'fn') return run(x, F.created); const r = rel(x.v); if (r != null) return r; const m = x.v.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?: (\d{1,2}):(\d{2}))?$/); if (!m) throw new JqlError(`“${x.v}” geçerli bir tarih değil. Örnek: -7d, "2027-01-31", startOfDay()`, x.p); return +new Date(m[1], m[2] - 1, m[3], m[4] || 0, m[5] || 0); }
  const vals = (x, f) => x.k === 'list' ? x.l.flatMap(y => vals(y, f)) : x.k === 'fn' ? [run(x, f)].flat() : [f[1] === 'date' ? toDate(x) : f[1] === 'num' ? +x.v : x.v];
  const lc = s => typeof s === 'string' ? s.toLowerCase().replace(/^subtask$/, 'sub-task') : s;
  const rank = (v, f) => f[1] === 'pri' ? PRI.findIndex(p => lc(p) === lc(v)) : f[1] === 'key' && typeof v === 'string' ? v.replace(/\d+/, n => n.padStart(6, '0')).toLowerCase() : f[0] === 'status' ? STAT.indexOf(v) : v;
  const isE = v => v == null || (Array.isArray(v) && !v.length);
  const inPr = (h, pr) => pr.every(([p, x]) => { if (p === 'BY') return vals(x, F.assignee).map(lc).includes(lc(h.by)); if (p === 'FROM' || p === 'TO') return vals(x, F.status).map(lc).includes(lc(p === 'FROM' ? h.from : h.v)); if (p === 'DURING') { const [a, b] = vals(x, F.created); return h.at >= a && h.at <= b; } const t = vals(x, F.created)[0]; return p === 'AFTER' ? (h.end ?? h.at) > t : p === 'BEFORE' ? h.at < t : Math.abs(h.at - t) < DAY; });
  function ev(n, i) {
    if (!n) return true; if (n.o === 'and') return ev(n.a, i) && ev(n.b, i); if (n.o === 'or') return ev(n.a, i) || ev(n.b, i); if (n.o === 'not') return !ev(n.a, i);
    const { f, op } = n, v = val(i, f[0]);
    if (op === 'is') return isE(v); if (op === 'is not') return !isE(v);
    if (op.startsWith('was')) { const w = vals(n.v, f).map(lc), hit = i.hist.some((h, k) => w.includes(lc(h.v)) && inPr({ ...h, end: i.hist[k + 1]?.at ?? Infinity }, n.pr)); return /not/.test(op) ? !hit : hit; }
    if (op === 'changed') return i.hist.slice(1).some((h, k) => inPr({ ...h, from: i.hist[k].v }, n.pr));
    if (f[1] === 'text') { const q = JA.norm(n.v.v), s = JA.norm(v), hit = q.replace(/["']/g, '').split(/\s+/).every(w => w.endsWith('*') ? s.split(/\s+/).some(t => t.startsWith(w.slice(0, -1))) : s.split(/[^a-z0-9]+/).includes(w)); return op === '~' ? hit : !hit; }
    const q = n.v.k === 'v' && /^(empty|null)$/i.test(n.v.v) ? null : vals(n.v, f);
    if (q === null) return op === '=' ? isE(v) : !isE(v);
    const a = Array.isArray(v) ? v : [v], lst = q.map(lc);
    if (f[1] === 'res' && lst.includes('unresolved')) return /^(!=|not in)$/.test(op) ? !isE(v) : isE(v) || lst.includes(lc(v));
    const has = a.some(x => lst.includes(lc(x)));
    if (op === '=' || op === 'in') return !isE(v) && has;
    if (op === '!=' || op === 'not in') return !isE(v) && !has; /* Jira: boş alanlar != sonucuna girmez */
    if (isE(v)) return false; const x = rank(a[0], f), y = rank(q[0], f);
    return op === '>' ? x > y : op === '>=' ? x >= y : op === '<' ? x < y : x <= y;
  }
  function exec(src) { const { w, ord } = parse(src), r = DATA.filter(i => ev(w, i)); const o = ord.length ? ord : [[F.created, -1]];
    return r.sort((a, b) => { for (const [f, d] of o) { let x = val(a, f[0]), y = val(b, f[0]); x = isE(x) ? null : rank(Array.isArray(x) ? x[0] : x, f); y = isE(y) ? null : rank(Array.isArray(y) ? y[0] : y, f); if (x === y) continue; if (x === null) return 1; if (y === null) return -1; return (typeof x === 'string' ? x.localeCompare(y, 'tr') : x - y) * d; } return 0; }); }
  JA.jql = { exec, DATA, ME };

  const { esc, $, $$, icon } = JA;
  JA.jqlHighlight = s => s.replace(/("(?:[^"\\]|\\.)*"?)|(\b\w+(?=\())|(\b(?:AND|OR|NOT|IN|IS|EMPTY|NULL|WAS|CHANGED|ORDER BY|ASC|DESC|AFTER|BEFORE|BY|FROM|TO|DURING)\b)|([=!<>~]+)|([&<>])|([^"=!<>~&\w]+|\w+)/gi, (m, a, b, c, d, e) => a ? `<b class="s">${esc(m)}</b>` : b && !/^(in|and|or|not)$/i.test(b) ? `<b class="v">${esc(m)}</b>` : c || b ? `<b class="k">${m}</b>` : d ? `<b class="o">${esc(m)}</b>` : esc(m));
  const day = t => t ? new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '–';
  const TY = { Epic: 'epic', Story: 'story', Task: 'task', Bug: 'bug', 'Sub-task': 'subtask' };
  JA.jqlTable = (r, full) => r.length ? `<div class="scroll"><table class="res"><thead><tr><th>Anahtar</th><th>Özet</th><th>Statü (Status)</th><th>Öncelik (Priority)</th><th>Atanan (Assignee)</th><th>Due</th>${full ? '<th>Created</th><th>Updated</th><th>Sprint</th>' : ''}</tr></thead><tbody>${r.map(i => `<tr><td class="nw">${JA.typeIcon(TY[i.type])} <b>${i.key}</b></td><td>${esc(i.summary)}</td><td>${JA.loz(i.status)}</td><td>${i.priority}</td><td>${i.assignee || '<span class="mut">Unassigned</span>'}</td><td class="nw${i.due && i.due < new Date().setHours(0, 0, 0, 0) && !i.resolution ? ' late' : ''}">${day(i.due)}</td>${full ? `<td class="nw">${day(i.created)}</td><td class="nw">${day(i.updated)}</td><td>${i.sprint ? i.sprint.replace('ABC ', '') : '–'}</td>` : ''}</tr>`).join('')}</tbody></table></div>` : '<p class="empty">Bu sorguyla eşleşen iş kaydı (issue) yok. Koşullardan birini gevşetmeyi dene.</p>';
  JA.liveResults = root => $$('.live', root).forEach(el => { const q = el.dataset.jql; try { const r = exec(q); el.innerHTML = `<p class="live-h"><b>${r.length} iş kaydı</b> örnek veride eşleşti</p>${JA.jqlTable(r.slice(0, 6))}${r.length > 6 ? `<p class="mut">İlk 6 kayıt gösteriliyor.</p>` : ''}`; } catch (e) { el.innerHTML = `<p class="err">${esc(e.message)}</p>`; } });

  const EX = [['Bana atanmış açık işler', 'assignee = currentUser() AND resolution is EMPTY ORDER BY priority DESC'], ['Geciken işler', 'due < startOfDay() AND resolution is EMPTY ORDER BY due ASC'], ['Sahipsiz acil hatalar', 'issuetype = Bug AND priority >= High AND assignee is EMPTY'], ['Aktif sprintteki işler', 'project = ABC AND sprint in openSprints()'], ['Testten geri dönenler', 'status CHANGED FROM Testing TO "In Progress"'], ['10 gündür dokunulmayanlar', 'updated <= -10d AND statusCategory != Done'], ['Geliştirici grubunun işleri', 'assignee in membersOf("jira-developers") AND status != Done']];
  const TASKS = [
    ['ABC projesindeki tüm hataları (Bug) listele.', 'project = ABC AND issuetype = Bug', 'İki koşulu AND ile bağla.'],
    ['Hiç kimseye atanmamış ve çözülmemiş işleri bul.', 'assignee is EMPTY AND resolution is EMPTY', 'Boş alan kontrolü IS EMPTY ile yapılır.'],
    ['Son 7 günde oluşturulan kayıtları getir.', 'created >= -7d', 'Göreli tarih: -7d'],
    ['ABC ve XYZ projelerinde önceliği High veya Highest olan, henüz çözülmemiş işleri bul.', 'project in (ABC, XYZ) AND priority in (High, Highest) AND resolution is EMPTY', 'IN iki kez kullanılabilir.'],
    ['Bitiş tarihi bugünden önce olan ve çözülmemiş işleri bul.', 'due < startOfDay() AND resolution is EMPTY', 'startOfDay() bugünün başlangıcıdır.'],
    ['Bir zamanlar “In Review” statüsünde bulunmuş ama şu an orada olmayan işleri bul.', 'status WAS "In Review" AND status != "In Review"', 'WAS geçmişe bakar.'],
    ['Açık sprintte olup jira-developers grubuna atanmamış (ama birine atanmış) işleri bul.', 'sprint in openSprints() AND assignee not in membersOf("jira-developers")', 'NOT IN boş alanları zaten dışarıda bırakır.'],
    ['Statüsü son 3 gün içinde “Done” olarak değişen işleri bul.', 'status CHANGED TO Done AFTER -3d', 'CHANGED TO … AFTER …']
  ];
  const SUG = ['project', 'issuetype', 'status', 'statusCategory', 'priority', 'assignee', 'reporter', 'created', 'updated', 'due', 'resolution', 'sprint', 'labels', 'component', 'fixVersion', 'parent', 'summary', '"Story Points"'];
  let q = EX[0][1], task = 0;
  JA.openPlayground = s => { q = s; if (location.hash === '#jql-playground') JA.route(); else location.hash = 'jql-playground'; };
  JA.viewPlayground = root => {
    root.innerHTML = `<div class="lab"><header class="lab-h"><h1>JQL Playground</h1><p>Sorgunu yaz, ${DATA.length} iş kaydından (issue) oluşan örnek veri üzerinde anında çalıştır. Oturum açan kullanıcı <b>Elif</b>; tarihler bugüne göre hesaplanır.</p></header>
    <div class="jq"><div class="jq-e"><pre aria-hidden="true" id="jq-hl"></pre><textarea id="jql-input" rows="3" spellcheck="false" autocapitalize="off" aria-label="JQL sorgusu"></textarea></div><div class="jq-s" id="jq-sug" aria-label="Öneriler"></div><div class="jq-b"><button type="button" class="btn pr" id="jq-run">${icon('play')}Çalıştır</button><span class="mut kbd">Ctrl + Enter</span><button type="button" class="btn" id="jq-cp">${icon('copy')}Kopyala</button><button type="button" class="btn" id="jq-clr">Temizle</button></div></div>
    <div id="jq-out" aria-live="polite"></div>
    <div class="jq-2"><section><h2>Hazır sorgular</h2><div class="exs">${EX.map(([n, s], i) => `<button type="button" data-ex="${i}"><b>${n}</b><code>${JA.jqlHighlight(s)}</code></button>`).join('')}</div><h2>Son çalıştırılanlar</h2><div class="exs" id="jq-hist"></div></section>
    <section><h2>Görevler</h2><div id="jq-task"></div></section></div>
    <section><h2>Örnek verinin sözlüğü</h2>${JA.md(`| Alan | Değerler |
| project | ABC, XYZ, IK |
| issuetype | ${TYPES.join(', ')} |
| status | ${STAT.join(', ')} |
| priority | ${PRI.join(' < ')} |
| assignee, reporter | ${USERS.join(', ')} |
| sprint | ABC Sprint 11 (kapalı), ABC Sprint 12 (açık), ABC Sprint 13 (gelecek) |
| fixVersion | 2.3.0 (yayınlandı), 2.4.0, 3.0.0 |
| membersOf | jira-developers (Elif, Mert, Can), jira-testers (Zeynep), product-team (Deniz) |`)}</section></div>`;
    const ta = $('#jql-input', root), hl = $('#jq-hl', root), out = $('#jq-out', root);
    const sync = () => { q = ta.value; hl.innerHTML = JA.jqlHighlight(q) + '\n'; ta.style.height = 'auto'; ta.style.height = Math.max(84, ta.scrollHeight) + 'px'; sug(); };
    const sug = () => { const b = q.slice(0, ta.selectionStart), w = (b.match(/["\w]*$/) || [''])[0].toLowerCase(), prev = b.slice(0, b.length - w.length).trim(); let l;
      const fm = prev.match(/(?:"([^"]+)"|(\w+))\s*(?:=|!=|in\s*\((?:[^)]*,)?|not in\s*\((?:[^)]*,)?|>=|<=|<|>|was|to|from)$/i), f = fm && F[(fm[1] || fm[2]).toLowerCase()];
      const qs = a => a.map(x => /\s/.test(x) ? `"${x}"` : x);
      if (f) l = qs({ proj: ['ABC', 'XYZ', 'IK'], type: TYPES, status: STAT, pri: PRI, user: ['currentUser()', ...USERS], date: ['-7d', 'startOfDay()', 'endOfDay()', 'endOfWeek()'], sprint: Object.keys(SPRINTS), cat: ['To Do', 'In Progress', 'Done'], ver: Object.keys(VERSIONS), res: ['Unresolved', 'Done'] }[f[1]] || []);
      else if (!prev || /(and|or|not|\()$/i.test(prev)) l = SUG; else if (/order by$/i.test(prev)) l = ['created DESC', 'priority DESC', 'due ASC', 'updated DESC'];
      else if (F[prev.split(/\s+/).at(-1)?.toLowerCase()]) l = ['=', '!=', 'in (', 'not in (', 'is EMPTY', 'is not EMPTY', '>=', '<='];
      else l = ['AND', 'OR', 'ORDER BY'];
      l = l.filter(x => x.toLowerCase().replace('"', '').startsWith(w.replace('"', ''))).slice(0, 10);
      $('#jq-sug', root).innerHTML = l.map(x => `<button type="button" data-s="${esc(x)}" data-w="${w.length}">${esc(x)}</button>`).join(''); };
    const go = (rec = true) => { sync(); try { const r = exec(q); out.innerHTML = `<p class="live-h"><b>${r.length} iş kaydı</b> bulundu${r.length ? '' : '.'}</p>${JA.jqlTable(r, 1)}`; if (rec && q.trim()) { const s = JA.store; s.s.hist = [q.trim(), ...s.s.hist.filter(x => x !== q.trim())].slice(0, 6); s.save(); hist(); } } catch (e) { const p = e.pos ?? 0; out.innerHTML = `<div class="err"><b>Sorgu çalıştırılamadı.</b> ${esc(e.message)}${q ? `<pre>${esc(q.slice(0, p))}<mark>${esc(q.slice(p, p + 12) || ' ')}</mark>${esc(q.slice(p + 12))}</pre>` : ''}</div>`; } };
    const set = s => { ta.value = s; go(); ta.focus(); ta.scrollIntoView({ block: 'center' }); };
    const hist = () => { $('#jq-hist', root).innerHTML = JA.store.s.hist.map((h, i) => `<button type="button" data-h="${i}"><code>${JA.jqlHighlight(h)}</code></button>`).join('') || '<p class="mut">Henüz sorgu çalıştırmadın.</p>'; };
    const tsk = (msg = '') => { const [t, , h] = TASKS[task], sv = JA.store.s.solved; $('#jq-task', root).innerHTML = `<div class="task"><p class="mut">${task + 1} / ${TASKS.length} · çözülen: ${sv.length}</p><p class="tq">${t}</p><p class="jq-b"><button type="button" class="btn pr" data-t="chk">Sorgumu kontrol et</button><button type="button" class="btn" data-t="hint">İpucu</button><button type="button" class="btn" data-t="sol">Çözümü göster</button></p><div aria-live="polite">${msg}</div><p class="jq-b"><button type="button" class="btn" data-t="prev" ${task ? '' : 'disabled'}>Önceki</button><button type="button" class="btn" data-t="next" ${task < TASKS.length - 1 ? '' : 'disabled'}>Sonraki</button></p></div>`; };
    root.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.ex) set(EX[d.ex][1]); else if (d.h) set(JA.store.s.hist[d.h]); else if (b.id === 'jq-run') go(); else if (b.id === 'jq-clr') { ta.value = ''; sync(); out.innerHTML = '<p class="empty">Alan adıyla başla: project, status, assignee…</p>'; ta.focus(); } else if (b.id === 'jq-cp') JA.copy(q, b);
      else if (d.s) { const p = ta.selectionStart, w = +d.w; ta.setRangeText((w || !p || /[\s(]$/.test(q.slice(0, p)) ? '' : ' ') + d.s + (d.s.endsWith('(') ? '' : ' '), p - w, p, 'end'); ta.focus(); sync(); }
      else if (d.t) { const sol = TASKS[task][1]; if (d.t === 'prev') { task--; tsk(); } if (d.t === 'next') { task++; tsk(); } if (d.t === 'hint') tsk(`<p class="call ipucu">${TASKS[task][2]}</p>`); if (d.t === 'sol') tsk(JA.codeBlock(sol, 'jql'));
        if (d.t === 'chk') { let a; try { a = exec(ta.value).map(i => i.key).sort().join(); } catch (x) { return tsk(`<p class="err">${esc(x.message)}</p>`); } const s = exec(sol).map(i => i.key).sort(); if (ta.value.trim() && a === s.join()) { const st = JA.store; if (!st.s.solved.includes(task)) { st.s.solved.push(task); st.save(); } tsk('<p class="okm">Doğru. Sonuç kümesi beklenenle birebir aynı.</p>'); } else tsk(`<p class="err">Henüz değil: beklenen ${s.length} iş kaydı, sorgun ${a ? a.split(',').length : 0} iş kaydı getiriyor${a && a.split(',').length === s.length ? ' ama kayıtlar farklı' : ''}.</p>`); } } };
    ta.oninput = sync; ta.onclick = ta.onkeyup = sug; ta.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); } };
    ta.value = q; hist(); tsk(); go(false);
  };
})();

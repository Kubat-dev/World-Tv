/* Konu sonu mini testleri ve modül sınavları. */
JA.quiz = (() => {
  const { esc, inline, $, icon } = JA;
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const qHtml = (q, n, name) => { const o = shuffle([1, 2, 3, 4].filter(k => q[k])); return `<form class="q" data-n="${n}"><fieldset><legend>${inline(q[0])}</legend>${o.map(k => `<label><input type="radio" name="${name}-${n}" value="${k}"><span>${inline(q[k])}</span></label>`).join('')}</fieldset><button type="submit" class="btn">Cevabı kontrol et</button><div class="fb-box" aria-live="polite"></div></form>`; };
  const grade = (f, q) => { const pick = $('input:checked', f), box = $('.fb-box', f); if (!pick) { box.innerHTML = '<p class="err">Önce bir seçenek işaretle.</p>'; return null; }
    const ok = pick.value === '1'; f.querySelectorAll('input').forEach(i => { i.disabled = true; if (i.value === '1') i.closest('label').classList.add('ok'); else if (i.checked) i.closest('label').classList.add('no'); });
    box.innerHTML = `<div class="${ok ? 'okm' : 'err'}"><b>${ok ? 'Doğru.' : 'Yanlış.'}</b> ${ok ? '' : `Doğru cevap: <b>${inline(q[1])}</b>. `}${inline(q[5] || q.at(-1))}</div>`; $('button[type=submit]', f).hidden = true; return ok; };
  function topic(t, root) {
    if (!t.quiz.length) return;
    const draw = () => { root.innerHTML = `<section class="quiz"><header><h2 id="h-mini-test">Mini test</h2><p class="mut">${t.quiz.length} soru</p></header>${t.quiz.map((q, n) => qHtml(q, n, t.id)).join('')}<p class="jq-b"><button type="button" class="btn" data-again>Testi yeniden karıştır</button></p></section>`; };
    draw(); const r = {};
    root.onsubmit = e => { e.preventDefault(); const n = +e.target.dataset.n, ok = grade(e.target, t.quiz[n]); if (ok === null) return; r[n] = ok; if (Object.keys(r).length === t.quiz.length) { const s = Object.values(r).filter(Boolean).length; JA.store.s.quiz[t.id] = [s, t.quiz.length]; JA.store.save(); } };
    root.onclick = e => { if (e.target.closest('[data-again]')) { for (const k in r) delete r[k]; draw(); } };
  }
  /* Modül sınavı: konulardan rastgele 10 soru, geçme notu %70 */
  function exam(m, root) {
    const pool = m.topics.flatMap(t => t.quiz.map(q => ({ q, t }))), set = shuffle(pool).slice(0, 10); let i = 0, res = [];
    const head = `<p class="bc"><a href="#modul-${m.id}">${m.title}</a> / Modül sınavı</p><h1>${m.title}: modül sınavı</h1>`;
    const step = () => { if (i === set.length) return end(); root.innerHTML = `<div class="lab exam">${head}<div class="bar"><i style="width:${i / set.length * 100}%"></i></div><p class="mut">Soru ${i + 1} / ${set.length}</p>${qHtml(set[i].q, i, 'ex')}<p class="jq-b"><button type="button" class="btn pr" data-nx hidden>${i < set.length - 1 ? 'Sonraki soru' : 'Sonucu gör'}</button></p></div>`; };
    const end = () => { const ok = res.filter(Boolean).length, p = Math.round(ok / set.length * 100), s = JA.store; s.s.exam[m.id] = Math.max(p, s.s.exam[m.id] || 0); s.save(); const miss = set.filter((_, k) => !res[k]);
      root.innerHTML = `<div class="lab exam">${head}<p class="score ${p >= 70 ? 'ok' : ''}">%${p}</p><p>${ok} / ${set.length} doğru. ${p >= 70 ? 'Modülü geçtin.' : 'Geçme notu %70. Aşağıdaki konuları gözden geçirip tekrar dene.'}</p>${miss.length ? `<h2>Gözden geçir</h2><ul class="lst">${[...new Set(miss.map(x => x.t))].map(t => `<li><a href="#${t.id}"><span class="key">${t.key}</span>${esc(t.title)}</a></li>`).join('')}</ul>` : ''}<p class="jq-b"><button type="button" class="btn pr" data-re>Yeni sorularla tekrar</button><a class="btn" href="#modul-${m.id}">Modüle dön</a></p></div>`; };
    root.onsubmit = e => { e.preventDefault(); const r = grade(e.target, set[i].q); if (r === null) return; res[i] = r; $('[data-nx]', root).hidden = false; $('[data-nx]', root).focus(); };
    root.onclick = e => { if (e.target.closest('[data-nx]')) { i++; step(); scrollTo(0, 0); } else if (e.target.closest('[data-re]')) exam(m, root); };
    step();
  }
  return { topic, exam };
})();

/** Activitats: problemes autocorregibles, classificacions amb imatges i preguntes. Estat desat en local. */
import { h, icon, toast } from '../ui/dom.js';
import { ACTIVITIES, TOPICS, LEVELS } from '../data/activities.js';
import { fmt } from '../physics/units.js';
import { store, save, markVisited } from '../state.js';
import { renderFigure } from '../ui/figures.js';

const G = 9.81;
const st = () => (store.progress.activities ||= {});
const rec = (id) => (st()[id] ||= { done: false, ok: false, ans: [] });

function parseNum(v) {
  if (v == null) return NaN;
  let t = String(v).trim().replace(/\s/g, '');
  if (t.includes(',') && t.includes('.')) t = t.replace(/\./g, ''); // 1.177,2 → separador de milers
  t = t.replace(',', '.');
  return t === '' ? NaN : Number(t);
}

const near = (a, b, rel = 0.015, abs = 0.011) => Math.abs(a - b) <= Math.max(abs, rel * Math.abs(b));

/** Retroacció útil segons l'error comès. */
function diagnose(user, correct, mistakes = []) {
  for (const [v, msg] of mistakes) if (near(user, v, 0.02)) return msg;
  const r = user / correct;
  if (near(r, G, 0.02)) return 'Sembla que has multiplicat per g de més, o has fet servir el pes on calia la massa.';
  if (near(r, 1 / G, 0.02)) return 'Has introduït la massa en quilograms, però necessitem el pes en newtons (P = m · g).';
  if ([100, 0.01, 1000, 0.001].some((k) => near(r, k, 0.02))) return 'Revisa les unitats: potser cal passar cm a m (o g a kg).';
  if (near(user, -correct, 0.02)) return 'El valor és correcte però el signe no: aquí treballem amb mòduls positius.';
  if (near(r, 1, 0.08)) return 'Gairebé! Revisa l\'arrodoniment o fes servir g = 9,81 m/s².';
  return 'No és correcte. Revisa quina fórmula has d\'aplicar i torna-ho a calcular.';
}

export function activitiesView(main) {
  markVisited('activitats');
  const filters = { topic: 'tots', level: 0, state: 'totes' };
  const list = h('div', { class: 'act-list' });
  const counter = h('span', { class: 'act-count' });
  const bar = h('div', {});
  const pbar = h('div', { class: 'pbar', style: { flex: 1, minWidth: '160px' } }, bar);

  const topicSel = h('select', { 'aria-label': 'Tema', onchange: (e) => { filters.topic = e.target.value; render(); } },
    h('option', { value: 'tots' }, 'Tots els temes'), Object.entries(TOPICS).map(([k, v]) => h('option', { value: k }, v)));
  const levelSel = h('select', { 'aria-label': 'Nivell', onchange: (e) => { filters.level = +e.target.value; render(); } },
    h('option', { value: 0 }, 'Tots els nivells'), Object.entries(LEVELS).map(([k, v]) => h('option', { value: k }, `${'★'.repeat(+k)} ${v}`)));
  const stateSel = h('select', { 'aria-label': 'Estat', onchange: (e) => { filters.state = e.target.value; render(); } },
    h('option', { value: 'totes' }, 'Totes'), h('option', { value: 'pendents' }, 'Pendents'), h('option', { value: 'fetes' }, 'Fetes'));

  const fileIn = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: importProgress });

  main.append(h('div', { class: 'page view-enter' },
    h('div', { class: 'eyebrow' }, 'Practica'),
    h('h1', { class: 'page-title' }, 'Activitats'),
    h('p', { class: 'lead' }, `${ACTIVITIES.length} activitats de tres nivells. Resol-les, comprova el resultat i marca-les com a fetes. El que marquis queda desat en aquest ordinador i navegador.`),
    h('div', { class: 'act-toolbar' },
      h('div', { class: 'act-progress' }, counter, pbar),
      h('div', { class: 'act-filters' }, topicSel, levelSel, stateSel),
      h('div', { class: 'act-io' },
        h('button', { class: 'btn small ghost', title: 'Descarrega un fitxer amb el teu progrés per portar-lo a un altre ordinador', onclick: exportProgress }, icon('save'), 'Desa una còpia'),
        h('button', { class: 'btn small ghost', title: 'Recupera el progrés des d\'un fitxer', onclick: () => fileIn.click() }, icon('reset'), 'Recupera'),
        fileIn)),
    list,
  ));

  function updateCount() {
    const done = ACTIVITIES.filter((a) => st()[a.id]?.done).length;
    counter.textContent = `${done} de ${ACTIVITIES.length} fetes`;
    bar.style.width = `${(done / ACTIVITIES.length) * 100}%`;
  }

  function render() {
    list.replaceChildren();
    let shown = 0;
    let lastTopic = null;
    ACTIVITIES.forEach((a, i) => {
      if (filters.topic !== 'tots' && a.topic !== filters.topic) return;
      if (filters.level && a.level !== filters.level) return;
      const done = !!st()[a.id]?.done;
      if (filters.state === 'pendents' && done) return;
      if (filters.state === 'fetes' && !done) return;
      if (a.topic !== lastTopic) { list.append(h('h2', { class: 'demo-group-title' }, TOPICS[a.topic])); lastTopic = a.topic; }
      list.append(card(a, i + 1, updateCount));
      shown++;
    });
    if (!shown) list.append(h('p', { class: 'hint' }, 'No hi ha cap activitat amb aquests filtres.'));
    updateCount();
  }

  function exportProgress() {
    const blob = new Blob([JSON.stringify({ app: 'labmecanic', date: new Date().toISOString(), progress: store.progress }, null, 1)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `labmecanic-progres-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove();
    toast('Fitxer de progrés descarregat');
  }
  function importProgress(e) {
    const f = e.target.files[0];
    if (!f) return;
    f.text().then((t) => {
      const data = JSON.parse(t);
      if (data.app !== 'labmecanic' || !data.progress) throw new Error();
      const cur = store.progress;
      const inc = data.progress;
      cur.activities = { ...(inc.activities || {}), ...Object.fromEntries(Object.entries(cur.activities || {}).filter(([, v]) => v.done)) };
      cur.demos = { ...(inc.demos || {}), ...cur.demos };
      cur.visited = { ...(inc.visited || {}), ...cur.visited };
      cur.predictions = { ...(inc.predictions || {}), ...cur.predictions };
      save(); render(); toast('Progrés recuperat');
    }).catch(() => toast('Aquest fitxer no és un progrés de LabMecànic'));
    e.target.value = '';
  }

  render();
}

function card(a, num, onChange) {
  const r = rec(a.id);
  const body = h('div', { class: 'act-body' });
  let open = false;
  const doneBox = h('input', { type: 'checkbox', 'aria-label': `Marca l'activitat ${num} com a feta` });
  doneBox.checked = !!r.done;
  const el = h('article', { class: `act-card ${r.done ? 'is-done' : ''}`, id: `act-${a.id}` });
  const toggleBtn = h('button', { class: 'act-head-btn', 'aria-expanded': 'false', onclick: () => setOpen(!open) },
    h('span', { class: 'act-num' }, String(num).padStart(2, '0')),
    h('span', { class: 'act-title' }, a.title),
    h('span', { class: 'act-meta' },
      h('span', { class: `lvl lvl-${a.level}`, title: LEVELS[a.level] }, '★'.repeat(a.level), h('span', { class: 'sr-only' }, ` ${LEVELS[a.level]}`)),
      r.ok ? h('span', { class: 'chip ok-chip' }, 'Correcta') : null),
    icon('next', 'class="chev"'));
  doneBox.addEventListener('change', () => { r.done = doneBox.checked; el.classList.toggle('is-done', r.done); save(); onChange(); });
  el.append(h('div', { class: 'act-head' }, h('label', { class: 'act-check', title: 'Marca com a feta' }, doneBox, h('span', { class: 'sr-only' }, 'Feta')), toggleBtn), body);

  function setOpen(v) {
    open = v;
    toggleBtn.setAttribute('aria-expanded', String(v));
    el.classList.toggle('open', v);
    if (v && !body.firstChild) build();
  }
  function markOk() {
    r.ok = true;
    if (!r.done) { r.done = true; doneBox.checked = true; el.classList.add('is-done'); }
    save(); onChange();
  }

  function build() {
    body.append(h('p', { class: 'act-text', html: a.text }));
    if (a.fig) body.append(h('div', { class: `act-fig fig-${a.fig.type}`, html: renderFigure(a.fig) }));
    if (a.type === 'classify') return buildClassify();
    if (a.type === 'choice') return buildChoice();
    const sol = a.solve();
    const fields = a.ask.map((q, i) => {
      const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: r.ans?.[i] ?? '', 'aria-label': q.label });
      const fb = h('div', { class: 'act-fb', 'aria-live': 'polite' });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      return { q, inp, fb, el: h('div', { class: 'act-field' }, h('label', {}, h('span', {}, q.label), h('span', { class: 'act-in' }, inp, q.unit ? h('span', { class: 'unit' }, q.unit) : null)), fb) };
    });
    // Només es mostra el valor final (sense el procediment) per evitar que es copiï.
    const solBox = h('div', { class: 'act-sol', hidden: true },
      h('p', { class: 'act-final' }, 'Resultat: ', a.ask.map((q, i) => `${q.label} = ${fmt(sol.ans[i], q.int ? 0 : 2)}${q.unit ? ' ' + q.unit : ''}`).join(' · ')));
    const solBtn = h('button', { class: 'btn small ghost', disabled: !r.tried, onclick: () => { solBox.hidden = !solBox.hidden; solBtn.lastChild.textContent = solBox.hidden ? 'Mostra el resultat' : 'Amaga el resultat'; } }, icon('book'), h('span', {}, 'Mostra el resultat'));
    const checkBtn = h('button', { class: 'btn primary small', onclick: check }, 'Comprova');
    const summary = h('div', { class: 'act-summary', 'aria-live': 'polite' });
    body.append(h('div', { class: 'act-fields' }, fields.map((f) => f.el)), h('div', { class: 'row act-actions' }, checkBtn, solBtn), summary, solBox,
      h('p', { class: 'act-note' }, `${a.fig ? '' : 'Consell: abans de calcular, fes un esquema amb les dades i la incògnita. '}Fes servir g = 9,81 m/s². Pots escriure decimals amb coma o amb punt.`));

    function check() {
      let allOk = true;
      r.ans = fields.map((f) => f.inp.value);
      fields.forEach((f, i) => {
        const v = parseNum(f.inp.value);
        const c = sol.ans[i];
        f.inp.classList.remove('right', 'wrong');
        if (!Number.isFinite(v)) { f.fb.textContent = 'Escriu un nombre.'; f.fb.className = 'act-fb warn'; allOk = false; return; }
        const ok = f.q.int ? v === c : near(v, c);
        f.inp.classList.add(ok ? 'right' : 'wrong');
        f.fb.className = `act-fb ${ok ? 'good' : 'bad'}`;
        f.fb.textContent = ok ? 'Correcte!' : (f.q.int && Math.abs(v - c) < 1 ? 'Ha de ser un nombre enter.' : diagnose(v, c, sol.mistakes));
        if (!ok) allOk = false;
      });
      r.tried = true;
      solBtn.disabled = false;
      summary.className = `act-summary ${allOk ? 'good' : ''}`;
      summary.textContent = allOk ? 'Activitat resolta correctament. S\'ha marcat com a feta.' : '';
      if (allOk) markOk(); else save();
    }
  }

  function buildClassify() {
    const answers = r.ans?.length ? r.ans : a.items.map(() => -1);
    const cells = a.items.map((it, i) => {
      const fb = h('div', { class: 'act-fb' });
      const btns = a.cats.map((c, k) => h('button', { type: 'button', 'aria-pressed': String(answers[i] === k), onclick: () => { answers[i] = k; btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === k))); r.ans = [...answers]; save(); } }, c));
      let media = null;
      if (it.src) {
        const fallback = h('div', { class: 'img-fallback', hidden: true }, icon('question'), h('span', {}, 'Imatge no disponible sense connexió'));
        const im = h('img', { src: it.src, alt: it.name, loading: 'lazy', referrerpolicy: 'no-referrer', onerror: () => { im.hidden = true; fallback.hidden = false; } });
        media = h('figure', { class: 'cls-fig' }, im, fallback, h('figcaption', {}, h('a', { href: it.page, target: '_blank', rel: 'noopener' }, 'Font: Wikimedia Commons')));
      }
      const elx = h('div', { class: `cls-item ${it.src ? '' : 'no-img'}` }, media, h('b', {}, it.name), h('div', { class: 'seg cls-seg', role: 'group', 'aria-label': `Categoria de ${it.name}` }, btns), fb);
      return { it, btns, fb, el: elx };
    });
    const summary = h('div', { class: 'act-summary', 'aria-live': 'polite' });
    const checkBtn = h('button', { class: 'btn primary small', onclick: () => {
      let ok = 0;
      cells.forEach((c, i) => {
        const good = answers[i] === c.it.cat;
        if (good) ok++;
        c.el.classList.remove('right', 'wrong');
        if (answers[i] === -1) { c.fb.className = 'act-fb warn'; c.fb.textContent = 'Tria una opció.'; return; }
        c.el.classList.add(good ? 'right' : 'wrong');
        c.fb.className = `act-fb ${good ? 'good' : 'bad'}`;
        c.fb.textContent = good ? `Correcte. ${c.it.why}` : `No. ${c.it.why}`;
      });
      summary.className = `act-summary ${ok === cells.length ? 'good' : ''}`;
      summary.textContent = `${ok} de ${cells.length} correctes.${ok === cells.length ? ' S\'ha marcat com a feta.' : ''}`;
      r.tried = true;
      if (ok === cells.length) markOk(); else save();
    } }, 'Comprova');
    // Ordre barrejat cada vegada (les respostes es desen per element, no per posició)
    const order = cells.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    body.append(h('div', { class: a.items[0].src ? 'cls-grid' : 'cls-grid compact' }, order.map((i) => cells[i].el)), h('div', { class: 'row act-actions' }, checkBtn), summary);
  }

  function buildChoice() {
    const answers = r.ans?.length ? r.ans : a.questions.map(() => -1);
    const qs = a.questions.map((q, i) => {
      const fb = h('div', { class: 'act-fb' });
      const btns = q.opts.map((o, k) => h('button', { type: 'button', 'aria-pressed': String(answers[i] === k), onclick: () => { answers[i] = k; btns.forEach((b, j) => { b.setAttribute('aria-pressed', String(j === k)); b.className = ''; }); r.ans = [...answers]; save(); } }, o));
      return { q, btns, fb, el: h('div', { class: 'predict' }, h('p', { style: { margin: '0 0 6px', fontWeight: 600 } }, `${i + 1}. ${q.q}`), h('div', { class: 'opts' }, btns), fb) };
    });
    const summary = h('div', { class: 'act-summary', 'aria-live': 'polite' });
    const checkBtn = h('button', { class: 'btn primary small', onclick: () => {
      let ok = 0;
      qs.forEach((x, i) => {
        x.btns.forEach((b) => { b.className = ''; });
        if (answers[i] === -1) { x.fb.className = 'act-fb warn'; x.fb.textContent = 'Tria una opció.'; return; }
        const good = answers[i] === x.q.ok;
        if (good) ok++;
        x.btns[answers[i]].className = good ? 'right' : 'wrong';
        x.fb.className = `act-fb ${good ? 'good' : 'bad'}`;
        x.fb.textContent = good ? `Correcte. ${x.q.why}` : `No. ${x.q.why}`;
      });
      summary.className = `act-summary ${ok === qs.length ? 'good' : ''}`;
      summary.textContent = `${ok} de ${qs.length} correctes.${ok === qs.length ? ' S\'ha marcat com a feta.' : ''}`;
      r.tried = true;
      if (ok === qs.length) markOk(); else save();
    } }, 'Comprova');
    body.append(...qs.map((x) => x.el), h('div', { class: 'row act-actions' }, checkBtn), summary);
  }

  return el;
}

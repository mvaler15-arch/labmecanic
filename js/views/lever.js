/** Mòdul de palanques: Aprèn, Laboratori i Gèneres. */
import { h, icon } from '../ui/dom.js';
import { slider, toggle, seg, statusBadge, compareBars } from '../ui/controls.js';
import { createLeverScene } from '../scenes/lever-scene.js';
import { G, fmt } from '../physics/units.js';
import { store, markVisited } from '../state.js';
import { moduleHead, labLayout, stageToolbar, explainCard, predictBox, listenBtn, resultsList, sleep, copyLink, decodeConfig, MODULE_ICONS } from './common.js';

export const LEVER_TABS = [
  { id: 'apren', label: 'Què és una palanca?' },
  { id: 'laboratori', label: 'Laboratori' },
  { id: 'generes', label: 'Els tres gèneres' },
];

const STATE_TEXT = {
  equilibri: ['Equilibri: els moments s\'igualen', 'ok'],
  aixeca: ['La palanca aixeca la càrrega', 'info'],
  'no-aixeca': ['No aconsegueix aixecar la càrrega', 'bad'],
  contrari: ['Gira en sentit contrari: la força empeny cap al costat equivocat', 'warn'],
  impossible: ['La força s\'aplica sobre el fulcre: no fa girar la barra', 'bad'],
  desequilibri: ['Desequilibri: gira cap al costat amb més moment', 'warn'],
};

const GENRE_TEXT = {
  1: ['1r gènere', 'el fulcre és entre la potència i la resistència'],
  2: ['2n gènere', 'la resistència és entre el fulcre i la potència'],
  3: ['3r gènere', 'la potència és entre el fulcre i la resistència'],
  0: ['Configuració no vàlida', 'hi ha elements al mateix punt'],
};

export const GENRE_PRESETS = {
  1: { barLength: 4, fulcrum: 1, loads: [{ x: 0.3, m: 40 }], effortX: 3.8 },
  2: { barLength: 4, fulcrum: 0.2, loads: [{ x: 1.2, m: 40 }], effortX: 3.8 },
  3: { barLength: 4, fulcrum: 0.2, loads: [{ x: 3.8, m: 10 }], effortX: 1.4 },
};

// ---------------------------------------------------------------- Aprèn
function learnView(main) {
  const stage = h('div', { class: 'stage' });
  const card = explainCard(stage);
  const scene = createLeverScene(stage, { ...GENRE_PRESETS[1], loads: [{ x: 0.3, m: 60 }], mode: 'auto' });
  const CONCEPTS = [
    ['fulcre', 'Fulcre o punt de suport', 'El punt fix sobre el qual gira la barra.', 'var(--c-fulcrum)'],
    ['potencia', 'Potència (F)', 'La força que fem nosaltres per moure la palanca. En màquines simples «potència» vol dir força motriu, no watts.', 'var(--c-effort)'],
    ['resistencia', 'Resistència (R)', 'La força que volem vèncer: normalment el pes de la càrrega, R = m · g.', 'var(--c-load)'],
    ['braç-potencia', 'Braç de potència (dF)', 'Distància des del fulcre fins al punt on s\'aplica la potència.', 'var(--c-dist)'],
    ['braç-resistencia', 'Braç de resistència (dR)', 'Distància des del fulcre fins a la resistència.', 'var(--c-dist)'],
  ];
  const btns = CONCEPTS.map(([id, name, text, color]) => h('button', {
    class: 'concept', type: 'button', 'aria-pressed': 'false',
    onclick: (e) => {
      btns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      e.currentTarget.setAttribute('aria-pressed', 'true');
      scene.highlight(id);
      card.show(name, text, color);
    },
  }, h('span', { class: 'dot', style: { background: color } }), h('div', {}, h('b', {}, name), h('span', {}, text))));

  const demoBtn = h('button', { class: 'btn primary' }, icon('play'), 'Mira com funciona');
  demoBtn.addEventListener('click', async () => {
    demoBtn.disabled = true;
    scene.highlight(null); card.hide();
    scene.set({ mode: 'manual', F: 0, dir: -1 }, { resetAngle: true });
    card.show('Una càrrega pesada…', `La caixa té 60 kg: pesa ${fmt(60 * G, 0)} N. Aixecar-la directament costaria molt.`, 'var(--c-load)');
    await sleep(2200);
    const need = scene.result.Freq;
    card.show('…amb poca força', `Com que el braç de potència és molt més llarg que el de resistència, n'hi ha prou amb uns ${fmt(need, 0)} N.`, 'var(--c-effort)');
    for (let f = 0; f <= need * 1.12; f += need / 40) { scene.set({ F: f }); await sleep(35); }
    await sleep(1600);
    card.show('El secret: la distància', 'Com més lluny del fulcre empenyem, menys força cal. A canvi, la nostra mà recorre més distància que la càrrega.', 'var(--c-dist)');
    demoBtn.disabled = false;
  });

  const text = h('div', { class: 'learn-text' },
    h('div', { class: 'eyebrow' }, 'Palanques · Observa i comprèn'),
    h('h2', {}, 'Què és una palanca?'),
    h('p', {}, 'Una barra rígida que gira al voltant d\'un punt fix. Permet vèncer una força gran (la resistència) fent-ne una de més petita (la potència).'),
    h('div', { class: 'row', style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, demoBtn, listenBtn(() => 'Una palanca és una barra rígida que gira al voltant d\'un punt fix, el fulcre. Si empenyem lluny del fulcre, necessitem menys força.')),
    h('h3', { style: { marginTop: '20px', fontSize: '1rem' } }, 'Elements d\'una palanca'),
    h('p', { style: { fontSize: '.9rem' } }, 'Toca cada element per veure\'l a l\'esquema.'),
    h('div', { class: 'concepts' }, btns),
    h('div', { class: 'not-visual' },
      h('h3', { style: { marginTop: '20px', fontSize: '1rem' } }, 'Llei de la palanca'),
      h('div', { class: 'formula-box' }, h('span', { style: { color: 'var(--c-effort)' } }, 'F'), ' · ', h('span', { style: { color: 'var(--c-dist)' } }, 'dF'), ' = ', h('span', { style: { color: 'var(--c-load)' } }, 'R'), ' · ', h('span', { style: { color: 'var(--c-dist)' } }, 'dR')),
      h('p', { style: { fontSize: '.9rem' } }, 'Hi ha equilibri quan el moment de la potència (F · dF) és igual al de la resistència (R · dR).')),
    predictBox({
      id: 'lever-dF',
      question: 'Què passarà amb la força necessària si allunyem el punt d\'aplicació de la força del fulcre?',
      options: ['Augmentarà.', 'Disminuirà.', 'Es mantindrà igual.'],
      correct: 1,
      explain: 'Si dF creix, F · dF arriba abans a R · dR: cal menys força.',
      run: async () => {
        scene.highlight('braç-potencia'); card.hide();
        scene.set({ mode: 'auto', effortX: 1.8 }, { resetAngle: true });
        await sleep(700);
        for (let x = 1.8; x <= 4.0001; x += 0.05) { scene.set({ effortX: x }); await sleep(40); }
        await sleep(400);
        scene.highlight(null);
      },
    }),
    h('a', { class: 'btn', href: '#/palanques/laboratori' }, icon('flask'), 'Ves al laboratori'),
  );

  main.append(h('div', { class: 'learn view-enter' }, stage, text));
  stage.append(stageToolbar({ onLabels: (v) => scene.set({ showLabels: v }) }));
  return () => scene.destroy();
}

// ---------------------------------------------------------------- Laboratori
function labView(main, query) {
  const L = labLayout();
  main.append(L.el);
  const level = store.settings.level;
  const shared = query?.c ? decodeConfig(query.c) : null;
  const init = { ...GENRE_PRESETS[1], ...(shared || {}) };
  if (level === 'visual') { init.showDims = true; }

  const badge = statusBadge();
  const genreBadge = h('div', { class: 'genre-badge' });
  L.status.append(badge.el, genreBadge);

  // lectura inferior: equació + barres de moments
  const eqMode = seg({
    label: 'Equació',
    options: [{ value: 'formula', label: 'Fórmula' }, { value: 'subst', label: 'Substitució' }, { value: 'steps', label: 'Pas a pas' }, { value: 'none', label: 'Amaga' }],
    value: level === 'visual' ? 'none' : 'subst',
    onchange: () => update(),
  });
  const eqBox = h('div', { class: 'equation', 'aria-live': 'off' });
  const bars = compareBars([
    { label: 'Moment F', color: 'var(--c-effort)' },
    { label: 'Moment R', color: 'var(--c-load)' },
  ]);
  L.readout.append(eqBox, bars.el);

  const scene = createLeverScene(L.stage, init, {
    onState: () => queueMicrotask(update),
    onChange: (p) => syncControls(p),
  });
  const card = explainCard(L.stage);
  L.stage.append(stageToolbar({
    onLabels: (v) => scene.set({ showLabels: v }),
    onReset: () => { scene.set({ ...GENRE_PRESETS[1], mode: modeSeg.get(), F: 100, angle: 90 }, { resetAngle: true }); syncControls(scene.params); },
    onInfo: () => card.show('Model i aproximacions', '<ul style="margin:0;padding-left:18px"><li>Barra rígida i sense pes propi.</li><li>Sense fregament al fulcre.</li><li>Les forces mantenen la direcció respecte al terra; en el nivell ESO són perpendiculars a la barra horitzontal.</li><li>g = 9,81 m/s². Les masses (kg) es converteixen en pes (N) amb P = m · g.</li><li>L\'equilibri s\'avalua amb una tolerància del 0,5 %.</li></ul>'),
    onLink: () => copyLink('palanques/laboratori', (({ barLength, fulcrum, loads, effortX, mode, F, dir, angle }) => ({ barLength, fulcrum, loads, effortX, mode, F, dir, angle }))(scene.params)),
  }));

  // ---- panell
  const P = L.panel;
  const modeSeg = seg({
    label: 'Mode', value: init.mode || 'auto',
    options: [{ value: 'auto', label: 'Automàtic', title: 'Calcula la força d\'equilibri' }, { value: 'manual', label: 'Manual', title: 'Tu apliques la força' }],
    onchange: (v) => { scene.set({ mode: v }, { resetAngle: true }); refreshVisibility(); },
  });
  const genreBtns = h('div', { class: 'row' }, [1, 2, 3].map((g) => h('button', {
    class: 'btn small', onclick: () => { scene.set({ ...GENRE_PRESETS[g] }, { resetAngle: true }); syncControls(scene.params); },
  }, `${g}r gènere`.replace('2r', '2n').replace('3r', '3r'))));

  const sMass = slider({ label: 'Massa de la càrrega', min: 1, max: 200, step: 1, value: init.loads[0].m, unit: 'kg', swatch: 'var(--c-load)', color: 'var(--c-load)', oninput: (v) => { const loads = scene.params.loads; loads[0].m = v; scene.set({ loads }); } });
  const sBar = slider({ label: 'Longitud de la barra', min: 1, max: 6, step: 0.1, value: init.barLength, unit: 'm', swatch: 'var(--c-struct)', color: 'var(--c-struct)', oninput: (v) => { const p = scene.params; const k = v / p.barLength; scene.set({ barLength: v, fulcrum: round(p.fulcrum * k), effortX: round(p.effortX * k), loads: p.loads.map((l) => ({ ...l, x: round(l.x * k) })) }); syncControls(scene.params); } });
  const sFul = slider({ label: 'Posició del fulcre', min: 0, max: init.barLength, step: 0.05, value: init.fulcrum, unit: 'm', swatch: 'var(--c-fulcrum)', color: 'var(--c-fulcrum)', oninput: (v) => scene.set({ fulcrum: v }) });
  const sLoad = slider({ label: 'Posició de la càrrega', min: 0, max: init.barLength, step: 0.05, value: init.loads[0].x, unit: 'm', swatch: 'var(--c-load)', color: 'var(--c-load)', oninput: (v) => { const loads = scene.params.loads; loads[0].x = v; scene.set({ loads }); } });
  const sEff = slider({ label: 'Punt d\'aplicació de la potència', min: 0, max: init.barLength, step: 0.05, value: init.effortX, unit: 'm', swatch: 'var(--c-effort)', color: 'var(--c-effort)', oninput: (v) => scene.set({ effortX: v }) });
  const sF = slider({ label: 'Força aplicada (F)', min: 0, max: 2000, step: 1, value: init.F ?? 100, unit: 'N', swatch: 'var(--c-effort)', color: 'var(--c-effort)', oninput: (v) => scene.set({ F: v }) });
  const dirSeg = seg({ label: 'Sentit de la força', value: init.dir ?? -1, options: [{ value: -1, label: '↓ Avall' }, { value: 1, label: '↑ Amunt' }], onchange: (v) => scene.set({ dir: v }) });
  const sAngle = slider({ label: 'Angle de la força amb la barra', min: 15, max: 90, step: 1, value: init.angle ?? 90, unit: '°', oninput: (v) => scene.set({ angle: v }) });
  const extraLoads = h('div', { class: 'row' });
  const addLoad = h('button', { class: 'btn small', onclick: () => { const p = scene.params; if (p.loads.length >= 3) return; p.loads.push({ x: round(p.barLength * (p.loads.length === 1 ? 0.15 : 0.6)), m: 15 }); scene.set({ loads: p.loads }); renderExtra(); } }, '+ Afegeix càrrega');
  const delLoad = h('button', { class: 'btn small ghost', onclick: () => { const p = scene.params; if (p.loads.length <= 1) return; p.loads.pop(); scene.set({ loads: p.loads }); renderExtra(); } }, '− Treu-ne');
  function renderExtra() {
    extraLoads.replaceChildren();
    scene.params.loads.slice(1).forEach((l, j) => {
      const i = j + 1;
      extraLoads.append(slider({ label: `Massa càrrega ${i + 1}`, min: 1, max: 100, step: 1, value: l.m, unit: 'kg', color: 'var(--c-load)', oninput: (v) => { const loads = scene.params.loads; loads[i].m = v; scene.set({ loads }); } }).el);
    });
  }

  const tArrows = toggle({ label: 'Fletxes de força', checked: true, onchange: (v) => scene.set({ showArrows: v }) });
  const tDims = toggle({ label: 'Cotes (distàncies)', checked: true, onchange: (v) => scene.set({ showDims: v }) });

  const res = resultsList([
    ['R', 'Resistència R = m · g'], ['dR', 'Braç de resistència dR'], ['dF', 'Braç de potència dF'], ['Freq', 'Força d\'equilibri'], ['ma', 'Avantatge mecànic'],
  ]);
  const visualMsg = h('div', { class: 'hint only-visual', 'aria-live': 'polite' });

  const manualBox = h('div', {}, sF.el, h('div', { class: 'field' }, h('div', { class: 'field-head' }, 'Sentit de la potència'), dirSeg.el));
  const advBox = h('div', { class: 'only-adv' }, h('h3', {}, 'Nivell avançat'), sAngle.el, h('div', { class: 'row' }, addLoad, delLoad), extraLoads);

  P.append(
    h('h3', {}, 'Mode'), modeSeg.el,
    h('p', { class: 'hint', style: { marginTop: '10px' } }, 'Arrossega el fulcre, la càrrega i el punt verd directament sobre l\'esquema.'),
    visualMsg,
    listenBtn(() => visualMsg.textContent || 'Mou el triangle taronja, la caixa vermella i el punt verd.'),
    h('h3', {}, 'Gènere de palanca'), genreBtns,
    h('h3', {}, 'Paràmetres'), sMass.el, manualBox,
    h('div', { class: 'not-visual' }, sBar.el, sFul.el, sLoad.el, sEff.el),
    advBox,
    h('h3', { class: 'not-visual' }, 'Resultats'), h('div', { class: 'not-visual' }, res.el),
    h('h3', {}, 'Visualització'), tArrows.el, h('div', { class: 'not-visual' }, tDims.el),
  );

  function refreshVisibility() {
    manualBox.style.display = modeSeg.get() === 'manual' ? '' : 'none';
  }
  function round(v) { return Math.round(v / 0.05) * 0.05; }

  function syncControls(p) {
    sMass.set(p.loads[0].m);
    [sFul, sLoad, sEff].forEach((s) => s.setRange(0, p.barLength));
    sBar.set(p.barLength); sFul.set(p.fulcrum); sLoad.set(p.loads[0].x); sEff.set(p.effortX);
  }

  function update() {
    const r = scene.result;
    const p = scene.params;
    const [txt, kind] = STATE_TEXT[r.state] || ['', 'info'];
    badge.set(txt, kind);
    const [gn, gd] = GENRE_TEXT[r.genre];
    genreBadge.replaceChildren(h('b', {}, `Palanca de ${gn}`), r.genre ? `: ${gd}` : '');
    if (p.loads.length > 1) genreBadge.replaceChildren(h('b', {}, `${p.loads.length} càrregues`), ': es sumen els moments');

    const l0 = r.loads[0];
    const dF = Math.abs(r.armF);
    const tauF = Math.abs(r.tauEffort);
    const tauR = Math.abs(r.tauLoads);
    bars.update([tauF, tauR], [`${fmt(tauF, 1)} N·m`, `${fmt(tauR, 1)} N·m`]);

    // equació
    const mode = eqMode.get();
    const auto = p.mode === 'auto';
    const F = Number.isFinite(r.F) ? r.F : Infinity;
    const E = (cls, t) => h('span', { class: cls }, t);
    eqBox.replaceChildren();
    const multi = p.loads.length > 1;
    if (mode === 'formula') {
      eqBox.append(E('t-effort', 'F'), E('op', '·'), E('t-dist', 'dF'), E('op', '='), E('t-load', 'R'), E('op', '·'), E('t-dist', 'dR'));
    } else if (mode === 'subst') {
      const lhs = `${fmt(F, 1)}`;
      eqBox.append(E('t-effort', lhs), E('op', '·'), E('t-dist', fmt(dF, 2)), E('op', auto ? '=' : (Math.abs(tauF - tauR) <= 0.005 * Math.max(tauF, tauR) ? '=' : tauF > tauR ? '>' : '<')),
        ...(multi ? [E('t-load', `Σ R·dR = ${fmt(tauR, 1)}`)] : [E('t-load', fmt(l0.W, 1)), E('op', '·'), E('t-dist', fmt(Math.abs(l0.d), 2))]),
        h('small', {}, ` (N·m)`));
    } else if (mode === 'steps') {
      const lines = [];
      if (!multi) lines.push(h('div', {}, 'R = m · g = ', `${fmt(l0.m, 1)} · 9,81 = `, h('b', {}, `${fmt(l0.W, 1)} N`)));
      if (!multi && Number.isFinite(r.Freq)) lines.push(h('div', {}, 'F = R · dR / dF = ', `${fmt(l0.W, 1)} · ${fmt(Math.abs(l0.d), 2)} / ${fmt(dF, 2)} = `, h('b', {}, `${fmt(r.Freq, 1)} N`)));
      if (multi) lines.push(h('div', {}, 'F = Σ(R · dR) / dF = ', `${fmt(tauR, 1)} / ${fmt(dF, 2)} = `, h('b', {}, `${fmt(r.Freq, 1)} N`)));
      if (!auto) lines.push(h('div', {}, `Apliques ${fmt(F, 1)} N → `, h('b', {}, F > r.Freq ? 'més de la necessària' : F < r.Freq ? 'menys de la necessària' : 'just la necessària')));
      eqBox.append(h('div', { class: 'steps' }, lines));
    }
    if (!eqBox.parentNode.contains(eqMode.el)) eqBox.parentNode.prepend(h('div', { class: 'not-visual' }, eqMode.el));

    res.set('R', multi ? `${fmt(r.totalW, 1)} N (total)` : `${fmt(l0.W, 1)} N`);
    res.set('dR', multi ? '—' : `${fmt(Math.abs(l0.d), 2)} m`);
    res.set('dF', `${fmt(Math.abs(r.dF), 2)} m`);
    res.set('Freq', Number.isFinite(r.Freq) ? `${fmt(r.Freq, 1)} N` : '∞');
    res.set('ma', r.ma ? fmt(r.ma, 2) : '—');

    // missatge senzill (nivell visual)
    if (!multi && Number.isFinite(r.Freq)) {
      const ratio = r.Freq / l0.W;
      visualMsg.textContent = ratio < 0.8 ? 'Cal MENYS força que el pes de la caixa.' : ratio > 1.25 ? 'Cal MÉS força que el pes de la caixa.' : 'Cal una força semblant al pes de la caixa.';
    }
  }

  refreshVisibility();
  renderExtra();
  update();
  markVisited('palanques/laboratori');
  return () => scene.destroy();
}

// ---------------------------------------------------------------- Gèneres
const GENRES = [
  {
    g: 1, title: 'Primer gènere', rule: 'El fulcre és entre la potència i la resistència.',
    examples: ['Balancí', 'Tisores', 'Alicates', 'Pota de cabra'],
    note: 'Pot tenir avantatge mecànic més gran, igual o més petit que 1, segons on posem el fulcre. Canvia el sentit del moviment: empenyem avall i la càrrega puja.',
    q: { text: 'En unes tisores, on és el fulcre?', opts: ['A les fulles, on es talla el paper', 'Al cargol que uneix les dues parts', 'Als forats on posem els dits'], ok: 1, why: 'El cargol central és el punt de gir: queda entre els dits (potència) i el paper (resistència).' },
    preset: GENRE_PRESETS[1],
  },
  {
    g: 2, title: 'Segon gènere', rule: 'La resistència és entre el fulcre i la potència.',
    examples: ['Carretó de mà', 'Trencanous', 'Obridor d\'ampolles'],
    note: 'El braç de potència sempre és més llarg que el de resistència: sempre fa falta menys força que la resistència (AM > 1).',
    q: { text: 'En un carretó de mà, què fa de fulcre?', opts: ['La roda', 'Els mànecs', 'La càrrega'], ok: 0, why: 'El carretó gira al voltant de l\'eix de la roda; la càrrega és al mig i les mans als mànecs.' },
    preset: GENRE_PRESETS[2],
  },
  {
    g: 3, title: 'Tercer gènere', rule: 'La potència és entre el fulcre i la resistència.',
    examples: ['Pinces de depilar', 'Canya de pescar', 'Braç humà', 'Escombra'],
    note: 'Cal més força que la resistència (AM < 1), però l\'extrem es mou més ràpid i recorre més distància. Guanyem velocitat i precisió.',
    q: { text: 'Per què el braç humà és una palanca de 3r gènere?', opts: ['Perquè el colze és entre la mà i el bíceps', 'Perquè el bíceps s\'insereix entre el colze i la mà', 'Perquè la mà és entre el colze i el bíceps'], ok: 1, why: 'El fulcre és el colze, el bíceps fa la potència a prop del colze i la càrrega és a la mà.' },
    preset: GENRE_PRESETS[3],
  },
];

function genresView(main) {
  let current = 0;
  const stage = h('div', { class: 'stage' });
  const scene = createLeverScene(stage, { ...GENRES[0].preset });
  const side = h('div', { class: 'learn-text' });
  stage.append(stageToolbar({ onLabels: (v) => scene.set({ showLabels: v }) }));
  const tabs = seg({ label: 'Gènere', value: 0, options: GENRES.map((g, i) => ({ value: i, label: g.title })), onchange: (i) => { current = i; show(); } });

  function show() {
    const G0 = GENRES[current];
    scene.set({ ...G0.preset, mode: 'auto' }, { resetAngle: true });
    let chosen = null;
    const fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
    const opts = G0.q.opts.map((o, i) => h('button', { type: 'button', onclick: () => {
      chosen = i;
      opts.forEach((b, j) => { b.className = j === G0.q.ok ? 'right' : (j === chosen ? 'wrong' : ''); });
      fb.innerHTML = `<b>${chosen === G0.q.ok ? 'Correcte.' : 'No ben bé.'}</b> ${G0.q.why}`;
    } }, o));
    side.replaceChildren(
      h('div', { class: 'eyebrow' }, 'Palanques · Classifica'),
      tabs.el,
      h('h2', { style: { marginTop: '16px' } }, G0.title),
      h('p', { style: { fontWeight: 600, color: 'var(--text)' } }, G0.rule),
      h('p', {}, G0.note),
      h('h3', { style: { fontSize: '1rem' } }, 'Exemples quotidians'),
      h('div', { class: 'row', style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, G0.examples.map((e) => h('span', { class: 'chip' }, e))),
      h('p', { class: 'hint', style: { marginTop: '14px' } }, 'Prova d\'arrossegar els elements: si canvies l\'ordre de fulcre, potència i resistència, el gènere canvia. Ho pots comprovar al laboratori.'),
      h('div', { class: 'predict' }, h('h4', {}, icon('question'), 'Comprova que ho has entès'), h('p', { style: { margin: 0 } }, G0.q.text), h('div', { class: 'opts' }, opts), fb),
    );
  }
  show();
  main.append(h('div', { class: 'learn view-enter' }, stage, side));
  markVisited('palanques/generes');
  return () => scene.destroy();
}

export function leverModule(main, sub, query) {
  const tab = LEVER_TABS.find((t) => t.id === sub) ? sub : 'apren';
  main.append(moduleHead('Palanques', 'palanques', LEVER_TABS, tab, MODULE_ICONS.lever));
  markVisited(`palanques/${tab}`);
  if (tab === 'laboratori') return labView(main, query);
  if (tab === 'generes') return genresView(main);
  return learnView(main);
}

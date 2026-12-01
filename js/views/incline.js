/** Mòdul del pla inclinat: Aprèn i Laboratori. */
import { h, icon } from '../ui/dom.js';
import { slider, toggle, seg, statusBadge, compareBars } from '../ui/controls.js';
import { createInclineScene, SURFACES, LIMITS } from '../scenes/incline-scene.js';
import { fmt, G } from '../physics/units.js';
import { store, markVisited } from '../state.js';
import { moduleHead, labLayout, stageToolbar, explainCard, predictBox, listenBtn, resultsList, sleep, copyLink, decodeConfig, MODULE_ICONS } from './common.js';

export const INCLINE_TABS = [
  { id: 'apren', label: 'Què és un pla inclinat?' },
  { id: 'laboratori', label: 'Laboratori' },
];

const pushAsync = (scene) => new Promise((res) => scene.push(res));

function learnView(main) {
  const stage = h('div', { class: 'stage' });
  const card = explainCard(stage);
  const scene = createInclineScene(stage, { L: 3, h: 1.5, mass: 50, show: { P: true, F: true, Ppar: false } });
  stage.append(stageToolbar({ onLabels: (v) => scene.set({ showLabels: v }) }));

  const demo = h('button', { class: 'btn primary' }, icon('play'), 'Compara dues rampes');
  demo.addEventListener('click', async () => {
    demo.disabled = true;
    scene.reset();
    scene.set({ L: 2, h: 1.5 });
    await sleep(300);
    const F1 = scene.result.F;
    card.show('Rampa curta i dreta', `Per pujar 1,5 m amb una rampa de 2 m cal una força de <b>${fmt(F1, 0)} N</b>.`, 'var(--c-effort)');
    await pushAsync(scene);
    await sleep(900);
    scene.reset();
    scene.set({ L: 6, h: 1.5 });
    await sleep(300);
    const F2 = scene.result.F;
    card.show('Rampa llarga i suau', `Amb una rampa de 6 m només cal <b>${fmt(F2, 0)} N</b>, però el bloc recorre el triple de distància. El treball (F · L) és el mateix: ${fmt(F1 * 2, 0)} J ≈ ${fmt(F2 * 6, 0)} J.`, 'var(--c-dist)');
    await pushAsync(scene);
    demo.disabled = false;
  });

  const text = h('div', { class: 'learn-text' },
    h('div', { class: 'eyebrow' }, 'Pla inclinat · Observa i comprèn'),
    h('h2', {}, 'Què és un pla inclinat?'),
    h('p', {}, 'Una superfície plana que forma un angle amb el terra. Permet pujar una càrrega a una altura fent menys força que si l\'aixequéssim verticalment.'),
    h('div', { class: 'row', style: { display: 'flex', gap: '8px' } }, demo, listenBtn('Un pla inclinat és una rampa. Com més llarga i suau és, menys força cal per pujar la càrrega, però cal recórrer més distància.')),
    h('div', { class: 'concepts', style: { marginTop: '16px' } },
      h('div', { class: 'concept' }, h('span', { class: 'dot', style: { background: 'var(--c-dist)' } }), h('div', {}, h('b', {}, 'Longitud (L) i altura (h)'), h('span', {}, 'La rampa recorre L per pujar h. La inclinació α depèn de totes dues.'))),
      h('div', { class: 'concept' }, h('span', { class: 'dot', style: { background: 'var(--c-load)' } }), h('div', {}, h('b', {}, 'Resistència (R = P)'), h('span', {}, 'El pes de la càrrega: R = m · g.'))),
      h('div', { class: 'concept' }, h('span', { class: 'dot', style: { background: 'var(--c-effort)' } }), h('div', {}, h('b', {}, 'Força (F)'), h('span', {}, 'La que fem paral·lela a la rampa per pujar la càrrega a velocitat constant.')))),
    h('div', { class: 'not-visual' },
      h('div', { class: 'formula-box' }, h('span', { style: { color: 'var(--c-effort)' } }, 'F'), ' · ', h('span', { style: { color: 'var(--c-dist)' } }, 'L'), ' = ', h('span', { style: { color: 'var(--c-load)' } }, 'R'), ' · ', h('span', { style: { color: 'var(--c-dist)' } }, 'h')),
      h('p', { style: { fontSize: '.9rem' } }, 'Sense fregament, el treball que fem empenyent al llarg de la rampa (F · L) és igual al treball de pujar la càrrega verticalment (R · h). La màquina no estalvia treball: canvia força per distància.')),
    predictBox({
      id: 'incline-L', question: 'Si allarguem la rampa mantenint la mateixa altura, què passa amb la força necessària?',
      options: ['Augmenta.', 'Disminueix.', 'No canvia.'], correct: 1,
      explain: 'La rampa és menys inclinada: la component del pes que tira avall (P · sin α) és més petita.',
      run: async () => {
        card.hide(); scene.reset();
        scene.set({ L: 2, h: 1.5, show: { Ppar: true } });
        await sleep(600);
        for (let L = 2; L <= 8; L += 0.1) { scene.set({ L }); await sleep(30); }
        await sleep(400);
      },
    }),
    h('a', { class: 'btn', href: '#/pla/laboratori' }, icon('flask'), 'Ves al laboratori'),
  );
  main.append(h('div', { class: 'learn view-enter' }, stage, text));
  return () => scene.destroy();
}

function labView(main, query) {
  const L = labLayout();
  main.append(L.el);
  const level = store.settings.level;
  const adv = level === 'avancat';
  const shared = query?.c ? decodeConfig(query.c) : null;
  const init = {
    L: 6, h: 2, mass: 30,
    show: { P: true, F: true, Ppar: level !== 'visual', Pperp: adv, N: adv, Fr: true },
    ...(shared || {}),
  };
  if (!adv) init.friction = false;

  const badge = statusBadge();
  const angBadge = h('div', { class: 'genre-badge' });
  L.status.append(badge.el, angBadge);
  const eqBox = h('div', { class: 'equation not-visual' });
  const bars = compareBars([{ label: 'W = F · L', color: 'var(--c-effort)' }, { label: 'W = P · h', color: 'var(--c-load)' }]);
  L.readout.append(eqBox, bars.el);

  const scene = createInclineScene(L.stage, init, { onState: () => queueMicrotask(update), onChange: (p) => sync(p) });
  const card = explainCard(L.stage);
  L.stage.append(stageToolbar({
    onLabels: (v) => scene.set({ showLabels: v }),
    onReset: () => scene.reset(),
    onInfo: () => card.show('Model i aproximacions', '<ul style="margin:0;padding-left:18px"><li>Bloc puntual (no rodola); força aplicada paral·lela al pla.</li><li>Sense fregament: F = P · sin α = P · h / L.</li><li>Amb fregament (nivell avançat): model de Coulomb, amb μ estàtic per començar a moure\'s i μ cinètic durant el moviment.</li><li>«Força necessària» = la que puja el bloc a velocitat constant. Una força més gran l\'accelera.</li><li>g = 9,81 m/s².</li></ul>'),
    onLink: () => copyLink('pla/laboratori', (({ L: l, h: hh, mass, mode, F, friction, muS, muK }) => ({ L: l, h: hh, mass, mode, F, friction, muS, muK }))(scene.params)),
  }));

  const P = L.panel;
  const modeSeg = seg({ label: 'Mode', value: init.mode || 'auto', options: [{ value: 'auto', label: 'Automàtic' }, { value: 'manual', label: 'Manual' }], onchange: (v) => { scene.reset(); scene.set({ mode: v }); manualBox.style.display = v === 'manual' ? '' : 'none'; } });
  const dragSeg = seg({ label: 'En arrossegar el vèrtex', value: 'lliure', options: [{ value: 'lliure', label: 'Lliure' }, { value: 'fixh', label: 'Altura fixa' }, { value: 'fixL', label: 'Longitud fixa' }], onchange: (v) => scene.set({ dragMode: v }) });
  const sL = slider({ label: 'Longitud del pla (L)', min: LIMITS.Lmin, max: LIMITS.Lmax, step: 0.1, value: init.L, unit: 'm', swatch: 'var(--c-dist)', color: 'var(--c-dist)', oninput: (v) => scene.set({ L: v }) });
  const sH = slider({ label: 'Altura (h)', min: LIMITS.hmin, max: LIMITS.hmax, step: 0.05, value: init.h, unit: 'm', swatch: 'var(--c-dist)', color: 'var(--c-dist)', oninput: (v) => scene.set({ h: v }) });
  const sA = slider({ label: 'Inclinació (α), amb L fixa', min: LIMITS.amin, max: LIMITS.amax, step: 0.5, value: 17, unit: '°', swatch: 'var(--c-fulcrum)', color: 'var(--c-fulcrum)', oninput: (v) => { const p = scene.params; scene.set({ h: p.L * Math.sin((v * Math.PI) / 180) }); sync(scene.params); } });
  const sM = slider({ label: 'Massa de la càrrega', min: 1, max: 200, step: 1, value: init.mass, unit: 'kg', swatch: 'var(--c-load)', color: 'var(--c-load)', oninput: (v) => scene.set({ mass: v }) });
  const sF = slider({ label: 'Força aplicada (F)', min: 0, max: 2000, step: 1, value: init.F ?? 120, unit: 'N', swatch: 'var(--c-effort)', color: 'var(--c-effort)', oninput: (v) => scene.set({ F: v }) });
  const manualBox = h('div', { style: { display: (init.mode || 'auto') === 'manual' ? '' : 'none' } }, sF.el, h('p', { class: 'hint' }, 'En mode manual el bloc es mou segons la força neta: pot pujar, quedar-se quiet o lliscar avall.'));

  const tFr = toggle({ label: 'Fregament', checked: !!init.friction, onchange: (v) => { scene.set({ friction: v }); frBox.style.display = v ? '' : 'none'; } });
  const surfSel = h('select', { 'aria-label': 'Tipus de superfície', onchange: (e) => { const sf = SURFACES.find((x) => x.id === e.target.value); scene.set({ muS: sf.muS, muK: sf.muK }); sMuS.set(sf.muS); sMuK.set(sf.muK); } },
    SURFACES.map((sf) => h('option', { value: sf.id, selected: sf.id === 'fusta' }, `${sf.name} (μe ${fmt(sf.muS)}, μc ${fmt(sf.muK)})`)));
  const sMuS = slider({ label: 'μ estàtic', min: 0, max: 1, step: 0.01, value: init.muS ?? 0.4, oninput: (v) => { const k = Math.min(scene.params.muK, v); scene.set({ muS: v, muK: k }); sMuK.set(k); } });
  const sMuK = slider({ label: 'μ cinètic', min: 0, max: 1, step: 0.01, value: init.muK ?? 0.3, oninput: (v) => { const sv = Math.max(scene.params.muS, v); scene.set({ muK: v, muS: sv }); sMuS.set(sv); } });
  const frBox = h('div', { style: { display: init.friction ? '' : 'none' } }, h('div', { class: 'field' }, h('div', { class: 'field-head' }, 'Superfície'), surfSel), sMuS.el, sMuK.el);

  const forceToggles = [
    ['P', 'Pes (P)', true], ['F', 'Força aplicada (F)', true], ['Ppar', 'Component paral·lela del pes (P∥)', false],
    ['Pperp', 'Component perpendicular (P⊥)', 'adv'], ['N', 'Força normal (N)', 'adv'], ['Fr', 'Fregament (Fr)', 'adv'],
  ].map(([k, lbl, lv]) => {
    const t = toggle({ label: lbl, checked: !!scene.params.show[k], onchange: (v) => scene.set({ show: { [k]: v } }) });
    if (lv === 'adv') t.el.classList.add('only-adv');
    if (lv === false) t.el.classList.add('not-visual');
    return t.el;
  });

  const pushBtn = h('button', { class: 'btn primary', onclick: () => scene.push() }, icon('play'), 'Puja el bloc');
  const resetBtn = h('button', { class: 'btn', onclick: () => scene.reset() }, 'Torna a baix');
  const res = resultsList([
    ['P', 'Pes P = m · g'], ['a', 'Inclinació α'], ['Fi', 'Força ideal (sense fregament)'], ['Fk', 'Força amb fregament'], ['am', 'Avantatge mecànic ideal L / h'], ['Wi', 'Treball útil P · h'], ['Wf', 'Treball fet F · L'], ['eta', 'Rendiment'],
  ]);
  const visualMsg = h('div', { class: 'hint only-visual', 'aria-live': 'polite' });

  P.append(
    h('div', { class: 'row' }, pushBtn, resetBtn),
    h('p', { class: 'hint' }, 'Arrossega el vèrtex blau per canviar la rampa i el bloc vermell per col·locar-lo.'),
    visualMsg,
    h('h3', {}, 'Mode'), modeSeg.el,
    h('h3', {}, 'Rampa'), h('div', { class: 'field not-visual' }, h('div', { class: 'field-head' }, 'En arrossegar el vèrtex'), dragSeg.el),
    sL.el, sH.el, h('div', { class: 'not-visual' }, sA.el),
    h('h3', {}, 'Càrrega i força'), sM.el, manualBox,
    h('div', { class: 'only-adv' }, h('h3', {}, 'Fregament'), tFr.el, frBox),
    h('h3', {}, 'Forces visibles'), ...forceToggles,
    h('h3', { class: 'not-visual' }, 'Resultats'), h('div', { class: 'not-visual' }, res.el),
  );

  function sync(p) { sL.set(p.L); sH.set(p.h); sA.set(scene.angle()); }

  function update() {
    const r = scene.result;
    const p = scene.params;
    const txt = {
      puja: ['El bloc puja', 'info'], baixa: ['El bloc llisca avall', 'warn'], repos: ['En repòs: el fregament el reté', 'ok'],
      equilibri: [p.mode === 'auto' ? 'Força just necessària per pujar a velocitat constant' : 'Equilibri de forces', 'ok'], dalt: ['El bloc ha arribat a dalt', 'ok'],
    }[r.state] || ['', 'info'];
    badge.set(...txt);
    angBadge.replaceChildren(h('b', {}, `α = ${fmt(r.angle, 1)}°`), ` · pendent ${fmt((p.h / Math.sqrt(p.L ** 2 - p.h ** 2)) * 100, 1)} %`);
    const E = (cls, t) => h('span', { class: cls }, t);
    if (!p.friction) {
      eqBox.replaceChildren(E('t-effort', 'F'), E('op', '='), E('t-load', 'R'), E('op', '·'), E('t-dist', 'h'), E('op', '/'), E('t-dist', 'L'), E('op', '='),
        E('t-load', fmt(r.P, 1)), E('op', '·'), E('t-dist', fmt(p.h, 2)), E('op', '/'), E('t-dist', fmt(p.L, 2)), E('op', '='), E('t-effort', `${fmt(r.Fideal, 1)} N`));
    } else {
      eqBox.replaceChildren(E('t-effort', 'F'), E('op', '='), 'P·sin α + μc·P·cos α', E('op', '='), E('t-effort', `${fmt(r.FupKinetic, 1)} N`), h('small', {}, ' (a velocitat constant)'));
    }
    const Fw = (p.friction ? r.FupKinetic : r.Fideal) * p.L;
    bars.update([Fw, r.workIdeal], [`${fmt(Fw, 0)} J`, `${fmt(r.workIdeal, 0)} J`]);
    res.set('P', `${fmt(r.P, 1)} N`); res.set('a', `${fmt(r.angle, 1)}°`); res.set('Fi', `${fmt(r.Fideal, 1)} N`);
    res.set('Fk', p.friction ? `${fmt(r.FupKinetic, 1)} N` : '—');
    res.set('am', fmt(r.maIdeal, 2)); res.set('Wi', `${fmt(r.workIdeal, 1)} J`); res.set('Wf', `${fmt(Fw, 1)} J`);
    res.set('eta', p.friction ? `${fmt(r.efficiency * 100, 1)} %` : '100 % (ideal)');
    const ratio = r.Fideal / r.P;
    visualMsg.textContent = ratio < 0.35 ? 'Rampa suau: cal POCA força, però el camí és llarg.' : ratio > 0.65 ? 'Rampa dreta: cal MOLTA força, però el camí és curt.' : 'Rampa mitjana.';
  }
  sync(scene.params);
  update();
  markVisited('pla/laboratori');
  return () => scene.destroy();
}

export function inclineModule(main, sub, query) {
  const tab = INCLINE_TABS.find((t) => t.id === sub) ? sub : 'apren';
  main.append(moduleHead('Pla inclinat', 'pla', INCLINE_TABS, tab, MODULE_ICONS.incline));
  markVisited(`pla/${tab}`);
  if (tab === 'laboratori') return labView(main, query);
  return learnView(main);
}

export { G };

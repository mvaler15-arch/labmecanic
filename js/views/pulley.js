/** Mòdul de politges i polispasts: Aprèn i Laboratori. */
import { h, icon } from '../ui/dom.js';
import { slider, toggle, seg, statusBadge, compareBars } from '../ui/controls.js';
import { createPulleyScene, MAX_H } from '../scenes/pulley-scene.js';
import { PULLEY_CONFIGS } from '../physics/pulley.js';
import { fmt } from '../physics/units.js';
import { store, markVisited } from '../state.js';
import { moduleHead, labLayout, stageToolbar, explainCard, predictBox, listenBtn, resultsList, sleep, copyLink, decodeConfig, MODULE_ICONS } from './common.js';

export const PULLEY_TABS = [
  { id: 'apren', label: 'Fixa, mòbil i polispast' },
  { id: 'laboratori', label: 'Laboratori' },
];

const liftAsync = (scene, target) => new Promise((res) => scene.lift(target, res));
const lowerAsync = (scene) => new Promise((res) => scene.lower(res));

// ---------------------------------------------------------------- Aprèn
const LESSONS = [
  {
    id: 'fixa', title: 'Politja fixa', config: 'fixa',
    text: 'Una roda amb una ranura per on passa una corda. Està subjectada al sostre i no es desplaça.',
    key: 'Canvia la direcció de la força (estirem cap avall per pujar la càrrega), però no la redueix: F = R.',
    predict: {
      id: 'pulley-fixa', question: 'Amb una politja fixa ideal, quina força cal per pujar una caixa de 100 N?',
      options: ['Menys de 100 N', 'Exactament 100 N', 'Més de 100 N'], correct: 1,
      explain: 'Només hi ha un ramal que sosté la càrrega: tota la força la fa la corda que estirem. La politja fixa és útil perquè ens deixa estirar cap avall, aprofitant el nostre pes.',
    },
  },
  {
    id: 'mobil', title: 'Politja mòbil', config: 'mobil-fixa',
    text: 'La politja mòbil puja juntament amb la càrrega. Un extrem de la corda és fix al sostre.',
    key: 'Dos ramals sostenen el bloc mòbil: cadascun fa la meitat. F = R / 2, però cal recollir el doble de corda.',
    predict: {
      id: 'pulley-mobil', question: 'Per pujar la càrrega 1 m amb una politja mòbil, quanta corda haurem de recollir?',
      options: ['0,5 m', '1 m', '2 m'], correct: 2,
      explain: 'Quan la càrrega puja 1 m, cadascun dels dos ramals s\'escurça 1 m: en total recollim 2 m de corda. Fem la meitat de força però durant el doble de distància.',
    },
  },
  {
    id: 'polispast', title: 'Polispast', config: 'polispast-4',
    text: 'Combina politges fixes (bloc superior) i mòbils (bloc inferior). La corda va passant d\'un bloc a l\'altre.',
    key: 'La força es reparteix entre els ramals que sostenen el bloc mòbil: F = R / n. Compta els ramals, no les politges.',
    predict: {
      id: 'pulley-ramals', question: 'Aquest polispast té 4 politges. Quina força cal per a una càrrega de 400 N?',
      options: ['400 / 4 = 100 N, perquè hi ha 4 politges', '400 / 4 = 100 N, perquè hi ha 4 ramals sustentants', '400 / 2 = 200 N, perquè només 2 politges són mòbils'], correct: 1,
      explain: 'El resultat coincideix, però la raó correcta són els 4 ramals que sostenen el bloc mòbil. Al polispast de 3 ramals hi ha 3 politges i al de «mòbil + fixa», 2 politges però 2 ramals: comptar politges no sempre funciona.',
    },
  },
];

function learnView(main) {
  let idx = 0;
  const stage = h('div', { class: 'stage' });
  const card = explainCard(stage);
  const scene = createPulleyScene(stage, { config: 'fixa', mass: 100 / 9.81, target: 1.5, showStrands: true });
  stage.append(stageToolbar({ onLabels: (v) => scene.set({ showLabels: v }) }));
  const side = h('div', { class: 'learn-text' });
  const tabs = seg({ label: 'Tipus', value: 0, options: LESSONS.map((l, i) => ({ value: i, label: l.title })), onchange: (i) => { idx = i; show(); } });

  function show() {
    const L0 = LESSONS[idx];
    card.hide();
    scene.set({ config: L0.config, mass: idx === 2 ? 400 / 9.81 : 100 / 9.81, showStrands: true });
    scene.setHeight(0);
    const play = h('button', { class: 'btn primary' }, icon('play'), 'Estira la corda');
    play.addEventListener('click', async () => {
      play.disabled = true;
      await lowerAsync(scene);
      await liftAsync(scene, 1.5);
      const r = scene.result;
      card.show(`${L0.title}: ${r.n} ramal${r.n > 1 ? 's' : ''} sustentant${r.n > 1 ? 's' : ''}`, `Força: <b>${fmt(r.F, 1)} N</b> per a una càrrega de ${fmt(r.R, 0)} N. Càrrega pujada: ${fmt(r.h, 2)} m. Corda recollida: <b>${fmt(r.rope, 2)} m</b>.`, 'var(--c-effort)');
      play.disabled = false;
    });
    side.replaceChildren(
      h('div', { class: 'eyebrow' }, 'Politges · Observa i comprèn'),
      tabs.el,
      h('h2', { style: { marginTop: '16px' } }, L0.title),
      h('p', {}, L0.text),
      h('p', { style: { fontWeight: 600, color: 'var(--text)' } }, L0.key),
      h('div', { class: 'row', style: { display: 'flex', gap: '8px' } }, play, listenBtn(`${L0.title}. ${L0.text} ${L0.key}`)),
      h('p', { class: 'hint', style: { marginTop: '14px' } }, 'Els ramals ressaltats en verd i numerats són els que sostenen el bloc mòbil. També pots arrossegar la mà verda per estirar la corda.'),
      predictBox({ ...L0.predict, run: async () => { await lowerAsync(scene); await liftAsync(scene, 1); } }),
      h('a', { class: 'btn', href: '#/politges/laboratori' }, icon('flask'), 'Ves al laboratori'),
    );
  }
  show();
  main.append(h('div', { class: 'learn view-enter' }, stage, side));
  return () => scene.destroy();
}

// ---------------------------------------------------------------- Laboratori
function labView(main, query) {
  const L = labLayout();
  main.append(L.el);
  const level = store.settings.level;
  const shared = query?.c ? decodeConfig(query.c) : null;
  const init = { config: 'polispast-4', mass: 60, target: 2, ...(shared || {}) };
  if (level !== 'avancat') init.efficiency = 1;

  const badge = statusBadge();
  const nBadge = h('div', { class: 'genre-badge' });
  L.status.append(badge.el, nBadge);

  const eqBox = h('div', { class: 'equation not-visual' });
  const bars = compareBars([
    { label: 'W entrada', color: 'var(--c-effort)' },
    { label: 'W sortida', color: 'var(--c-load)' },
  ]);
  L.readout.append(eqBox, bars.el);

  const scene = createPulleyScene(L.stage, init, { onState: () => queueMicrotask(update) });
  const card = explainCard(L.stage);
  L.stage.append(stageToolbar({
    onLabels: (v) => scene.set({ showLabels: v }),
    onReset: () => { scene.setHeight(0); },
    onInfo: () => card.show('Model i aproximacions', '<ul style="margin:0;padding-left:18px"><li>Corda inextensible i sense massa.</li><li>Politges i blocs sense pes propi.</li><li>Ramals verticals i paral·lels.</li><li>En mode ideal no hi ha fregament (rendiment 100 %). Al nivell avançat es pot fixar un rendiment global.</li><li>La força es calcula a partir dels ramals que sostenen el bloc mòbil: F = R / (n · η).</li></ul>'),
    onLink: () => copyLink('politges/laboratori', (({ config, mass, target, mode, F, efficiency }) => ({ config, mass, target, mode, F, efficiency }))(scene.params)),
  }));

  const P = L.panel;
  const cfgSel = h('div', { class: 'concepts', role: 'radiogroup', 'aria-label': 'Sistema de politges' });
  const cfgBtns = PULLEY_CONFIGS.map((c) => h('button', {
    class: 'concept', type: 'button', role: 'radio', 'aria-pressed': String(c.id === init.config), 'aria-checked': String(c.id === init.config),
    onclick: () => { scene.set({ config: c.id }); cfgBtns.forEach((b, i) => { const on = PULLEY_CONFIGS[i].id === c.id; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-checked', String(on)); }); },
  }, h('span', { class: 'dot', style: { background: 'var(--c-effort)', borderRadius: '50%', width: '22px', height: '22px', color: '#fff', fontSize: '.78rem', fontWeight: 700, display: 'grid', placeItems: 'center', marginTop: '1px' } }, String(c.n)),
  h('div', {}, h('b', {}, c.name), h('span', { class: 'not-visual' }, c.desc))));
  cfgSel.append(...cfgBtns);

  const modeSeg = seg({ label: 'Mode', value: init.mode || 'auto', options: [{ value: 'auto', label: 'Automàtic' }, { value: 'manual', label: 'Manual' }], onchange: (v) => { scene.set({ mode: v }); manualBox.style.display = v === 'manual' ? '' : 'none'; } });
  const sMass = slider({ label: 'Massa de la càrrega', min: 1, max: 300, step: 1, value: init.mass, unit: 'kg', swatch: 'var(--c-load)', color: 'var(--c-load)', oninput: (v) => scene.set({ mass: v }) });
  const sTarget = slider({ label: 'Altura a pujar', min: 0.2, max: Math.floor(MAX_H * 10) / 10, step: 0.1, value: init.target, unit: 'm', swatch: 'var(--c-dist)', color: 'var(--c-dist)', oninput: (v) => scene.set({ target: v }) });
  const sF = slider({ label: 'Força que fas (F)', min: 0, max: 3000, step: 5, value: init.F ?? 150, unit: 'N', swatch: 'var(--c-effort)', color: 'var(--c-effort)', oninput: (v) => scene.set({ F: v }) });
  const sEff = slider({ label: 'Rendiment global (η)', min: 50, max: 100, step: 1, value: Math.round((init.efficiency ?? 1) * 100), unit: '%', oninput: (v) => scene.set({ efficiency: v / 100 }) });
  const manualBox = h('div', { style: { display: (init.mode || 'auto') === 'manual' ? '' : 'none' } }, sF.el);

  const liftBtn = h('button', { class: 'btn primary', onclick: () => scene.lift() }, icon('play'), 'Estira la corda');
  const lowerBtn = h('button', { class: 'btn', onclick: () => scene.lower() }, 'Baixa la càrrega');
  const tStrands = toggle({ label: 'Mostra els ramals sustentants', checked: false, onchange: (v) => scene.set({ showStrands: v }) });
  const tArrows = toggle({ label: 'Fletxes de força', checked: true, onchange: (v) => scene.set({ showArrows: v }) });

  const res = resultsList([
    ['R', 'Càrrega R = m · g'], ['n', 'Ramals sustentants (n)'], ['F', 'Força necessària'], ['h', 'Altura pujada (h)'], ['s', 'Corda recollida (s = n · h)'],
    ['am', 'Avantatge mecànic'], ['win', 'Treball fet (F · s)'], ['wout', 'Treball útil (R · h)'],
  ]);
  const visualMsg = h('div', { class: 'hint only-visual', 'aria-live': 'polite' });

  P.append(
    h('h3', {}, 'Sistema'), cfgSel,
    h('div', { class: 'row', style: { marginTop: '10px' } }, liftBtn, lowerBtn),
    visualMsg,
    h('h3', {}, 'Mode'), modeSeg.el,
    h('h3', {}, 'Paràmetres'), sMass.el, sTarget.el, manualBox,
    h('div', { class: 'only-adv' }, sEff.el),
    h('h3', {}, 'Visualització'), tStrands.el, tArrows.el,
    h('h3', { class: 'not-visual' }, 'Resultats'), h('div', { class: 'not-visual' }, res.el),
  );

  function update() {
    const r = scene.result;
    const p = scene.params;
    const txt = {
      equilibri: p.mode === 'auto' ? ['Força ideal: puja la càrrega a velocitat constant', 'ok'] : ['Equilibri: la càrrega es manté quieta', 'ok'],
      aixeca: [p.mode === 'auto' ? 'Força just la necessària per pujar a velocitat constant' : 'Pots pujar la càrrega', 'info'],
      'no-aixeca': [`Força insuficient: cal ${fmt(r.F, 1)} N`, 'bad'],
      invalid: ['Configuració no funcional', 'bad'],
    }[r.state];
    badge.set(...txt);
    nBadge.replaceChildren(h('b', {}, `${r.n} ramal${r.n > 1 ? 's' : ''} sustentant${r.n > 1 ? 's' : ''}`), ` · ${PULLEY_CONFIGS.find((c) => c.id === p.config).path.filter((e) => e === 'top' || e === 'bottom').length} politges`);
    const E = (cls, t) => h('span', { class: cls }, t);
    eqBox.replaceChildren(E('t-effort', 'F'), E('op', '='), E('t-load', 'R'), E('op', '/'), p.efficiency < 1 ? '(n · η)' : 'n', E('op', '='),
      E('t-load', fmt(r.R, 1)), E('op', '/'), p.efficiency < 1 ? `(${r.n} · ${fmt(p.efficiency, 2)})` : String(r.n), E('op', '='), E('t-effort', `${fmt(r.F, 1)} N`));
    bars.update([r.workIn, r.workOut], [`${fmt(r.workIn, 0)} J`, `${fmt(r.workOut, 0)} J`]);
    res.set('R', `${fmt(r.R, 1)} N`); res.set('n', String(r.n)); res.set('F', `${fmt(r.F, 1)} N`);
    res.set('h', `${fmt(r.h, 2)} m`); res.set('s', `${fmt(r.rope, 2)} m`);
    res.set('am', p.efficiency < 1 ? `${fmt(r.maReal, 2)} (ideal ${r.n})` : String(r.n));
    res.set('win', `${fmt(r.workIn, 1)} J`); res.set('wout', `${fmt(r.workOut, 1)} J`);
    visualMsg.textContent = r.n === 1 ? 'Fas la mateixa força que pesa la caixa.' : `Fas ${r.n} vegades menys força, però estires ${r.n} vegades més corda.`;
  }
  update();
  markVisited('politges/laboratori');
  return () => scene.destroy();
}

export function pulleyModule(main, sub, query) {
  const tab = PULLEY_TABS.find((t) => t.id === sub) ? sub : 'apren';
  main.append(moduleHead('Politges i polispasts', 'politges', PULLEY_TABS, tab, MODULE_ICONS.pulley));
  markVisited(`politges/${tab}`);
  if (tab === 'laboratori') return labView(main, query);
  return learnView(main);
}

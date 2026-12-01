/** Pàgines de text: ajustos d'accessibilitat i progrés. */
import { h, icon, toast } from '../ui/dom.js';
import { seg, slider } from '../ui/controls.js';
import { store, setSetting, resetProgress, markVisited } from '../state.js';
import { DEMOS } from '../data/demos.js';
import { ACTIVITIES } from '../data/activities.js';

// ------------------------------------------------------------------ Ajustos
export function settingsView(main) {
  const st = store.settings;
  const theme = seg({ value: st.theme || 'auto', options: [{ value: 'auto', label: 'Automàtic' }, { value: 'light', label: 'Clar' }, { value: 'dark', label: 'Fosc' }], onchange: (v) => setSetting('theme', v === 'auto' ? null : v) });
  const level = seg({ value: st.level, options: [{ value: 'visual', label: 'Visual' }, { value: 'eso', label: 'ESO' }, { value: 'avancat', label: 'Avançat' }], onchange: (v) => setSetting('level', v) });
  const contrast = seg({ value: st.contrast, options: [{ value: 'normal', label: 'Normal' }, { value: 'high', label: 'Alt contrast' }], onchange: (v) => setSetting('contrast', v) });
  const motion = seg({ value: st.motion, options: [{ value: 'auto', label: 'Segons el sistema' }, { value: 'reduced', label: 'Redueix' }, { value: 'full', label: 'Completes' }], onchange: (v) => setSetting('motion', v) });
  const size = slider({ label: 'Mida del text', min: 0.9, max: 1.5, step: 0.05, value: st.textScale, format: (v) => `${Math.round(v * 100)} %`, oninput: (v) => setSetting('textScale', v) });
  main.append(h('div', { class: 'page view-enter' },
    h('h1', { class: 'page-title' }, 'Accessibilitat i ajustos'),
    h('div', { class: 'settings-grid', style: { marginTop: '16px' } },
      h('div', { class: 'card' }, h('b', {}, 'Tema'), h('div', { style: { marginTop: '8px' } }, theme.el)),
      h('div', { class: 'card' }, h('b', {}, 'Nivell'), h('p', { style: { color: 'var(--text-2)', fontSize: '.9rem' } }, 'Visual: textos breus, botons grans, sense càlculs i amb lectura en veu alta. ESO: el nivell estàndard. Avançat: moments, angles, fregament, rendiment i diagrames complets.'), level.el),
      h('div', { class: 'card' }, size.el),
      h('div', { class: 'card' }, h('b', {}, 'Contrast'), h('div', { style: { marginTop: '8px' } }, contrast.el)),
      h('div', { class: 'card' }, h('b', {}, 'Animacions'), h('p', { style: { color: 'var(--text-2)', fontSize: '.9rem' } }, 'En reduir-les, les simulacions salten directament al resultat final.'), motion.el),
      h('div', { class: 'card' }, h('b', {}, 'Navegació amb teclat'), h('p', { style: { color: 'var(--text-2)', fontSize: '.9rem', margin: 0 } }, 'Tots els elements arrossegables es poden seleccionar amb Tab i moure amb les fletxes (Maj + fletxa per a passos grans). Cada laboratori té també controls lliscants equivalents a arrossegar.')),
      h('div', { class: 'card' }, h('b', {}, 'Dades desades'), h('p', { style: { color: 'var(--text-2)', fontSize: '.9rem' } }, 'El progrés només es desa en aquest navegador.'),
        h('button', { class: 'btn', onclick: () => { if (confirm('Vols esborrar tot el progrés desat en aquest dispositiu?')) { resetProgress(); toast('Progrés esborrat'); } } }, icon('reset'), 'Esborra el progrés')),
    )));
}

// ------------------------------------------------------------------ Progrés
const AREAS = [
  { name: 'Palanques', keys: ['palanques/apren', 'palanques/laboratori', 'palanques/generes'], preds: ['lever-dF'] },
  { name: 'Politges', keys: ['politges/apren', 'politges/laboratori'], preds: ['pulley-fixa', 'pulley-mobil', 'pulley-ramals'] },
  { name: 'Pla inclinat', keys: ['pla/apren', 'pla/laboratori'], preds: ['incline-L'] },
];

const BADGES = [
  { id: 'explorador', name: 'Explorador/a', desc: 'Has obert els tres laboratoris', test: (p) => ['palanques/laboratori', 'politges/laboratori', 'pla/laboratori'].every((k) => p.visited[k]) },
  { id: 'prediccio', name: 'Bona intuïció', desc: '3 prediccions encertades', test: (p) => Object.values(p.predictions).filter((x) => x.ok).length >= 3 },
  { id: 'demos5', name: 'Espectador/a atent/a', desc: '5 demostracions completes', test: (p) => Object.keys(p.demos).length >= 5 },
  { id: 'demosAll', name: 'Totes vistes', desc: `Les ${DEMOS.length} demostracions completes`, test: (p) => DEMOS.every((d) => p.demos[d.id]) },
  { id: 'formulari', name: 'Calculista', desc: 'Has consultat el formulari', test: (p) => !!p.visited.formulari },
  { id: 'act10', name: 'En marxa', desc: '10 activitats fetes', test: (p) => Object.values(p.activities || {}).filter((x) => x.done).length >= 10 },
  { id: 'actHalf', name: 'Mig camí', desc: 'La meitat de les activitats fetes', test: (p) => Object.values(p.activities || {}).filter((x) => x.done).length >= ACTIVITIES.length / 2 },
  { id: 'actAll', name: 'Enginyer/a', desc: 'Totes les activitats fetes', test: (p) => ACTIVITIES.every((a) => p.activities?.[a.id]?.done) },
];

export function progressView(main) {
  const p = store.progress;
  const preds = Object.entries(p.predictions);
  const ok = preds.filter(([, v]) => v.ok).length;
  const review = [];
  AREAS.forEach((a) => {
    a.preds.forEach((id) => { if (p.predictions[id] && !p.predictions[id].ok) review.push(`${a.name}: torna a fer la predicció de l\'apartat «Aprèn».`); });
    if (!a.keys.every((k) => p.visited[k])) review.push(`${a.name}: encara no has visitat tots els apartats.`);
  });
  main.append(h('div', { class: 'page view-enter' },
    h('h1', { class: 'page-title' }, 'El meu progrés'),
    h('p', { class: 'lead' }, 'Només tu el veus: es desa en aquest navegador.'),
    h('div', { class: 'progress-grid' },
      AREAS.map((a) => {
        const done = a.keys.filter((k) => p.visited[k]).length;
        return h('div', { class: 'card' }, h('b', {}, a.name), h('div', { style: { color: 'var(--text-2)', fontSize: '.88rem' } }, `${done} de ${a.keys.length} apartats explorats`), h('div', { class: 'pbar' }, h('div', { style: { width: `${(done / a.keys.length) * 100}%` } })));
      }),
      (() => { const d = ACTIVITIES.filter((a) => p.activities?.[a.id]?.done).length; return h('a', { class: 'card', href: '#/activitats', style: { textDecoration: 'none', color: 'inherit' } }, h('b', {}, 'Activitats'), h('div', { style: { color: 'var(--text-2)', fontSize: '.88rem' } }, `${d} de ${ACTIVITIES.length} fetes`), h('div', { class: 'pbar' }, h('div', { style: { width: `${(d / ACTIVITIES.length) * 100}%` } }))); })(),
      h('div', { class: 'card' }, h('b', {}, 'Demostracions'), h('div', { style: { color: 'var(--text-2)', fontSize: '.88rem' } }, `${Object.keys(p.demos).length} de ${DEMOS.length} completes`), h('div', { class: 'pbar' }, h('div', { style: { width: `${(Object.keys(p.demos).length / DEMOS.length) * 100}%` } }))),
      h('div', { class: 'card' }, h('b', {}, 'Prediccions'), h('div', { style: { color: 'var(--text-2)', fontSize: '.88rem' } }, preds.length ? `${ok} encertades de ${preds.length} (${Math.round((ok / preds.length) * 100)} %)` : 'Encara no n\'has fet cap')),
    ),
    h('h2', { style: { fontSize: '1.15rem', marginTop: '26px' } }, 'Insígnies'),
    h('div', { class: 'badges' }, BADGES.map((b) => h('div', { class: `badge ${b.test(p) ? 'on' : ''}` }, icon('medal'), h('div', {}, h('b', {}, b.name), h('div', { style: { fontSize: '.82rem', color: 'var(--text-2)' } }, b.desc))))),
    h('h2', { style: { fontSize: '1.15rem', marginTop: '26px' } }, 'Què et convé repassar'),
    review.length ? h('ul', {}, review.map((r) => h('li', {}, r))) : h('p', {}, 'Ho tens tot al dia. Prova el nivell avançat!'),
  ));
}

export { setSetting };

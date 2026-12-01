/** Pàgines de text: guia del professorat, ajustos d'accessibilitat i progrés. */
import { h, icon, toast } from '../ui/dom.js';
import { seg, slider } from '../ui/controls.js';
import { store, setSetting, resetProgress, markVisited } from '../state.js';
import { DEMOS } from '../data/demos.js';
import { toggleFullscreen } from './common.js';

// ------------------------------------------------------------------ Guia del professorat
export function guideView(main) {
  markVisited('professorat');
  const demoLink = (id) => { const d = DEMOS.find((x) => x.id === id); return h('a', { href: `#/demostracions/${id}` }, `${DEMOS.indexOf(d) + 1}. ${d.title}`); };
  main.append(h('div', { class: 'page view-enter' }, h('div', { class: 'prose' },
    h('div', { class: 'eyebrow' }, 'Per al professorat'),
    h('h1', { class: 'page-title' }, 'Guia del professorat'),
    h('p', { class: 'lead' }, 'LabMecànic funciona sense comptes ni servidor: tot s\'executa al navegador i el progrés de cada alumne només es desa en el seu dispositiu.'),
    h('div', { class: 'row', style: { display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '16px 0' } },
      h('button', { class: 'btn primary', onclick: toggleFullscreen }, icon('expand'), 'Mode presentació (pantalla completa)'),
      h('a', { class: 'btn', href: '#/demostracions' }, icon('presentation'), 'Totes les demostracions')),

    h('h2', {}, 'Com fer-la servir a l\'aula'),
    h('ul', {},
      h('li', {}, h('b', {}, 'Pissarra digital: '), 'obre una demostració i usa les fletxes del teclat (o un comandament de presentacions) per avançar i retrocedir passos. La barra espaiadora pausa i reprèn. En pausa pots arrossegar els elements per respondre preguntes de l\'alumnat.'),
      h('li', {}, h('b', {}, 'Mode presentació: '), 'el botó de pantalla completa (a cada escena) amaga la navegació i augmenta la mida del text.'),
      h('li', {}, h('b', {}, 'Nivells: '), 'el selector de la capçalera (Visual · ESO · Avançat) canvia realment els controls, les fórmules i les forces visibles. «Visual» elimina els càlculs i afegeix lectura en veu alta; «Avançat» afegeix angles d\'aplicació, diverses càrregues, rendiment de politges, fregament i el diagrama complet de forces.'),
      h('li', {}, h('b', {}, 'Configuracions compartibles: '), 'a cada laboratori, el botó d\'enllaç copia una URL que obre exactament la mateixa configuració. La pots publicar a Google Classroom com a punt de partida d\'una activitat.'),
      h('li', {}, h('b', {}, 'Mostrar o amagar resultats: '), 'a la palanca pots triar entre fórmula, substitució, resolució pas a pas o amagar l\'equació; al nivell «Visual» els resultats numèrics s\'amaguen.')),

    h('h2', {}, 'Propostes de sessions de 55 minuts'),
    h('h3', {}, 'Sessió 1 · Descobrim la palanca'),
    h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Temps'), h('th', {}, 'Activitat'), h('th', {}, 'Recurs'))), h('tbody', {},
      row('10 min', 'Pregunta inicial: com aixecaries una roca de 200 kg? Predicció a la pissarra.', demoLink('palanca-llarga')),
      row('10 min', 'Elements de la palanca: fulcre, potència, resistència i braços.', h('a', { href: '#/palanques/apren' }, 'Palanques · Aprèn')),
      row('20 min', 'Per parelles al laboratori: amb 40 kg, troben tres configuracions en què F < 100 N. Anoten dF, dR i F en una taula.', h('a', { href: '#/palanques/laboratori' }, 'Laboratori de palanques')),
      row('15 min', 'Posada en comú: deduïm F · dF = R · dR a partir de les dades. Tancament amb el balancí.', demoLink('balanci')))),
    h('h3', {}, 'Sessió 2 · Els tres gèneres'),
    h('table', {}, h('tbody', {},
      row('15 min', 'Demostració dels tres gèneres i debat sobre objectes quotidians.', demoLink('tres-generes')),
      row('15 min', 'Tisores, carretó i braç humà: on és el fulcre?', [demoLink('tisores'), ', ', demoLink('carretilla'), ', ', demoLink('brac')]),
      row('20 min', 'Classificació d\'objectes i preguntes de comprensió.', h('a', { href: '#/palanques/generes' }, 'Palanques · Gèneres')),
      row('5 min', 'Sortida: quin gènere té sempre AM > 1? Per què?', '—'))),
    h('h3', {}, 'Sessió 3 · Politges i polispasts'),
    h('table', {}, h('tbody', {},
      row('10 min', 'Politja fixa: per què no redueix la força i per a què serveix.', demoLink('politja-fixa')),
      row('10 min', 'Politja mòbil i corda recollida (predicció abans d\'estirar).', demoLink('politja-mobil')),
      row('25 min', 'Laboratori: per a 120 kg i una força màxima de 400 N, quins sistemes són vàlids? Quanta corda cal per pujar 2 m?', h('a', { href: '#/politges/laboratori' }, 'Laboratori de politges')),
      row('10 min', 'Conservació de l\'energia: les màquines no estalvien treball.', demoLink('energia')))),
    h('h3', {}, 'Sessió 4 · El pla inclinat'),
    h('table', {}, h('tbody', {},
      row('10 min', 'Influència de la inclinació.', demoLink('inclinacio')),
      row('10 min', 'Vertical o amb rampa: comparació del treball.', demoLink('vertical-rampa')),
      row('25 min', 'Laboratori: dissenyar una rampa per pujar 80 kg a 1 m sense superar 200 N. Quina longitud mínima cal?', h('a', { href: '#/pla/laboratori' }, 'Laboratori del pla inclinat')),
      row('10 min', 'Nivell avançat: el fregament i el rendiment.', demoLink('fregament')))),

    h('h2', {}, 'Model físic i aproximacions'),
    h('ul', {},
      h('li', {}, 'Unitats del SI i g = 9,81 m/s². Les masses (kg) es converteixen sempre en pes (N).'),
      h('li', {}, '«Potència» s\'utilitza en el sentit tradicional de força motriu de les màquines simples, no com a potència física en watts.'),
      h('li', {}, 'Palanca: barra rígida sense pes; equilibri si |F·dF − R·dR| ≤ 0,5 %. L\'animació integra la dinàmica de rotació a partir del moment resultant, amb topalls on la barra toca el terra.'),
      h('li', {}, 'Politges: corda inextensible i sense massa, politges sense pes. El nombre de ramals sustentants es calcula a partir del recorregut de la corda, no del nombre de politges.'),
      h('li', {}, 'Pla inclinat: força paral·lela al pla. Amb fregament, model de Coulomb amb coeficient estàtic i cinètic. La «força necessària» és la que puja el bloc a velocitat constant.'),
      h('li', {}, 'El motor de càlcul té proves automàtiques (fitxer tests/physics.test.mjs) que comproven, entre d\'altres, els 8 casos de referència del projecte.')),

    h('h2', {}, 'Privadesa'),
    h('p', {}, 'No hi ha comptes, ni analítica, ni connexió amb cap servidor extern. Les preferències i el progrés es desen al localStorage del navegador de cada dispositiu i es poden esborrar des d\'Accessibilitat i ajustos.'),
  )));
}

function row(...cells) { return h('tr', {}, cells.map((c) => h('td', {}, c))); }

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

/**
 * LabMecànic — punt d'entrada.
 * Encaminador per hash (#/ruta) compatible amb GitHub Pages en un subdirectori.
 */
import { h, icon, clear } from './ui/dom.js';
import { logoSVG } from './ui/draw.js';
import { store, applySettings, setSetting, onSettings } from './state.js';
import { homeView } from './views/home.js';
import { leverModule } from './views/lever.js';
import { pulleyModule } from './views/pulley.js';
import { inclineModule } from './views/incline.js';
import { demosView } from './views/demos.js';
import { formulariView } from './views/formulari.js';
import { settingsView, progressView } from './views/pages.js';
import { activitiesView } from './views/activities.js';

applySettings();
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', applySettings);

const NAV = [
  ['', 'Inici'],
  ['palanques', 'Palanques'],
  ['politges', 'Politges'],
  ['pla', 'Pla inclinat'],
  ['activitats', 'Activitats'],
  ['demostracions', 'Demostracions'],
  ['formulari', 'Formulari'],
];

const LEVELS = [['visual', 'Visual'], ['eso', 'ESO'], ['avancat', 'Avançat']];

function header() {
  const nav = h('nav', { class: 'main-nav', id: 'main-nav', 'aria-label': 'Navegació principal' },
    NAV.map(([r, t]) => h('a', { href: `#/${r}`, 'data-route': r }, t)));
  const levelBtns = LEVELS.map(([v, t]) => h('button', {
    type: 'button', 'aria-pressed': String(store.settings.level === v), title: `Nivell ${t}`,
    onclick: () => setSetting('level', v),
  }, t));
  const themeBtn = h('button', { class: 'icon-btn', 'aria-label': 'Canvia entre tema clar i fosc', title: 'Tema clar / fosc' });
  const paintTheme = () => themeBtn.replaceChildren(icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon'));
  themeBtn.addEventListener('click', () => { setSetting('theme', document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); paintTheme(); });
  paintTheme();
  const menuBtn = h('button', { class: 'icon-btn menu-btn', 'aria-label': 'Menú', 'aria-expanded': 'false', 'aria-controls': 'main-nav' }, icon('menu'));
  menuBtn.addEventListener('click', () => { const open = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(open)); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); } });
  onSettings((k, v) => {
    if (k === 'level') levelBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(LEVELS[i][0] === v)));
    if (k === 'theme') paintTheme();
  });
  return h('header', { class: 'app-header' },
    menuBtn,
    h('a', { class: 'brand', href: '#/', 'aria-label': 'LabMecànic, inici' }, h('span', { html: logoSVG(), style: { display: 'inline-flex' } }), h('span', { class: 'name' }, 'LabMecànic ', h('small', {}, 'Laboratori de màquines simples'))),
    nav,
    h('div', { class: 'header-tools' },
      h('div', { class: 'level-switch', role: 'group', 'aria-label': 'Nivell de dificultat' }, levelBtns),
      themeBtn,
      h('a', { class: 'icon-btn', href: '#/ajustos', 'aria-label': 'Accessibilitat i ajustos', title: 'Accessibilitat i ajustos' }, icon('gear'))));
}

const app = document.getElementById('app');
app.replaceChildren(
  h('a', { class: 'skip-link', href: '#main' }, 'Salta al contingut'),
  header(),
  h('main', { id: 'main', tabindex: '-1' }),
);
const main = document.getElementById('main');
let cleanup = null;
let lastRoute = null;

function parse() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  const query = Object.fromEntries(new URLSearchParams(qs || ''));
  return { parts, query, key: raw };
}

function route(force = false) {
  const { parts, query, key } = parse();
  if (!force && key === lastRoute) return;
  const sameView = lastRoute && lastRoute.split('?')[0] === key.split('?')[0];
  lastRoute = key;
  try { cleanup?.(); } catch (e) { console.error(e); }
  cleanup = null;
  clear(main);
  const [first, second] = parts;
  document.querySelectorAll('.main-nav a').forEach((a) => a.setAttribute('aria-current', a.dataset.route === (first || '') ? 'page' : 'false'));
  const titles = { palanques: 'Palanques', politges: 'Politges', pla: 'Pla inclinat', demostracions: 'Demostracions', formulari: 'Formulari', activitats: 'Activitats', ajustos: 'Ajustos', progres: 'Progrés' };
  document.title = first ? `${titles[first] || 'LabMecànic'} · LabMecànic` : 'LabMecànic — Laboratori de màquines simples';
  let r;
  switch (first) {
    case undefined: r = homeView(main); break;
    case 'palanques': r = leverModule(main, second, query); break;
    case 'politges': r = pulleyModule(main, second, query); break;
    case 'pla': r = inclineModule(main, second, query); break;
    case 'demostracions': r = demosView(main, second); break;
    case 'formulari': r = formulariView(main); break;
    case 'activitats': r = activitiesView(main); break;
    case 'ajustos': r = settingsView(main); break;
    case 'progres': r = progressView(main); break;
    default:
      main.append(h('div', { class: 'page' }, h('h1', { class: 'page-title' }, 'Pàgina no trobada'), h('a', { class: 'btn', href: '#/' }, 'Torna a l\'inici')));
  }
  cleanup = typeof r === 'function' ? r : null;
  if (!sameView) window.scrollTo(0, 0);
}

window.addEventListener('hashchange', () => route());
// El canvi de nivell modifica realment el contingut: es torna a construir la vista
onSettings((k) => { if (k === 'level') route(true); });
route(true);

// PWA: funcionament sense connexió
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

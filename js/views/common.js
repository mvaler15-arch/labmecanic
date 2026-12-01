/** Peces compartides de les vistes: capçalera de mòdul, laboratori, targetes, prediccions. */
import { h, icon, toast } from '../ui/dom.js';
import { store, markPrediction, speak } from '../state.js';

export function moduleHead(title, base, tabs, current, iconSvg) {
  return h('div', { class: 'module-head' },
    h('div', { class: 'module-head-inner' },
      h('h1', {}, iconSvg ? h('span', { html: iconSvg, style: { display: 'inline-flex', width: '28px', height: '28px' } }) : null, title),
      h('nav', { class: 'subnav', 'aria-label': `Apartats de ${title}` },
        tabs.map((t) => h('a', { href: `#/${base}/${t.id}`, 'aria-current': t.id === current ? 'page' : null }, t.label)))));
}

/** Pantalla completa (mode presentació del professorat). */
export function toggleFullscreen() {
  const body = document.body;
  if (!document.fullscreenElement) {
    const req = document.documentElement.requestFullscreen?.();
    body.classList.add('presenting');
    if (req?.catch) req.catch(() => {});
  } else {
    document.exitFullscreen?.();
  }
}
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) document.body.classList.remove('presenting');
});

export function stageToolbar({ onLabels, labelsOn = true, onReset, onInfo, onLink }) {
  const tb = h('div', { class: 'stage-toolbar no-print' });
  if (onInfo) tb.append(h('button', { class: 'icon-btn', title: 'Model i aproximacions', 'aria-label': 'Model i aproximacions', onclick: onInfo }, icon('info')));
  if (onLink) tb.append(h('button', { class: 'icon-btn', title: 'Copia un enllaç a aquesta configuració', 'aria-label': 'Copia l\'enllaç a aquesta configuració', onclick: onLink }, icon('link')));
  if (onLabels) {
    const b = h('button', { class: 'icon-btn', title: 'Mostra / amaga les etiquetes', 'aria-pressed': String(labelsOn), 'aria-label': 'Etiquetes' }, icon('tag'));
    b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); b.style.color = v ? '' : 'var(--text-3)'; onLabels(v); });
    tb.append(b);
  }
  if (onReset) tb.append(h('button', { class: 'icon-btn', title: 'Reinicia', 'aria-label': 'Reinicia', onclick: onReset }, icon('reset')));
  tb.append(h('button', { class: 'icon-btn', title: 'Pantalla completa', 'aria-label': 'Pantalla completa', onclick: toggleFullscreen }, icon('expand')));
  return tb;
}

/** Targeta d'explicació flotant sobre l'escena. */
export function explainCard(stage) {
  let card = null;
  return {
    show(title, text, color) {
      card?.remove();
      card = h('div', { class: 'explain-card', role: 'dialog', 'aria-live': 'polite', style: color ? { borderLeft: `4px solid ${color}` } : {} },
        h('button', { class: 'icon-btn close', 'aria-label': 'Tanca', onclick: () => { card.remove(); card = null; } }, icon('close')),
        h('h4', {}, title),
        typeof text === 'string' ? h('p', { html: text }) : text);
      stage.append(card);
    },
    hide() { card?.remove(); card = null; },
  };
}

/** Estructura del laboratori: escena (protagonista) + lectura inferior + panell lateral. */
export function labLayout() {
  const stage = h('div', { class: 'stage' });
  const status = h('div', { class: 'stage-status' });
  stage.append(status);
  const readout = h('div', { class: 'readout' });
  const panel = h('aside', { class: 'panel', 'aria-label': 'Controls de la simulació' });
  const el = h('div', { class: 'lab view-enter' }, h('div', { class: 'stage-wrap' }, stage, readout), panel);
  return { el, stage, status, readout, panel };
}

/** Pregunta de predicció: primer s'escull la hipòtesi, després es comprova amb la simulació. */
export function predictBox({ id, question, options, correct, explain, run, runLabel = 'Comprova-ho' }) {
  let chosen = null;
  const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const btns = options.map((o, i) => h('button', {
    type: 'button', 'aria-pressed': 'false',
    onclick: () => { chosen = i; btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); go.disabled = false; },
  }, o));
  const go = h('button', { class: 'btn primary small', disabled: true }, icon('play'), runLabel);
  go.addEventListener('click', async () => {
    go.disabled = true;
    btns.forEach((b) => { b.disabled = true; });
    fb.textContent = 'Observa la simulació…';
    await run?.();
    const ok = chosen === correct;
    btns[correct].classList.add('right');
    if (!ok) btns[chosen].classList.add('wrong');
    fb.innerHTML = `<b>${ok ? 'La teva predicció era correcta.' : 'La simulació mostra una altra cosa.'}</b> ${explain}`;
    markPrediction(id, ok);
    again.hidden = false;
  });
  const again = h('button', { class: 'btn ghost small', hidden: true, onclick: () => {
    chosen = null; fb.textContent = '';
    btns.forEach((b) => { b.disabled = false; b.className = ''; b.setAttribute('aria-pressed', 'false'); });
    again.hidden = true;
  } }, icon('reset'), 'Torna-hi');
  const prev = store.progress.predictions[id];
  return h('div', { class: 'predict' },
    h('h4', {}, icon('bulb'), 'Prediu abans d\'experimentar', prev ? h('span', { class: 'chip', style: { marginLeft: 'auto' } }, prev.ok ? 'Encertada abans' : 'Intentada') : null),
    h('p', { style: { margin: 0 } }, question),
    h('div', { class: 'opts' }, btns),
    h('div', { class: 'row', style: { display: 'flex', gap: '8px' } }, go, again),
    fb);
}

/** Botó per escoltar un text (nivell visual). */
export function listenBtn(getText) {
  return h('button', { class: 'btn small only-visual', onclick: () => { if (!speak(typeof getText === 'function' ? getText() : getText)) toast('La lectura en veu alta no està disponible en aquest navegador'); } }, icon('speaker'), 'Escolta');
}

/** Codifica / descodifica configuracions per compartir-les per enllaç. */
export function encodeConfig(obj) {
  const json = JSON.stringify(obj);
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeConfig(str) {
  try {
    const b = str.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(b))));
  } catch { return null; }
}
export function copyLink(route, cfg) {
  const url = `${location.origin}${location.pathname}#/${route}?c=${encodeConfig(cfg)}`;
  const done = () => toast('Enllaç copiat: obre aquesta configuració exacta');
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(done, () => prompt('Copia l\'enllaç:', url));
  else prompt('Copia l\'enllaç:', url);
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function resultsList(rows) {
  const dl = h('dl', { class: 'results' });
  const map = {};
  rows.forEach(([key, labelTxt]) => {
    const dd = h('dd', {});
    map[key] = dd;
    dl.append(h('dt', {}, labelTxt), dd);
  });
  return { el: dl, set: (key, v) => { if (map[key]) map[key].textContent = v; } };
}

export const MODULE_ICONS = {
  lever: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 18 L25 11" stroke="var(--c-struct-dark)" stroke-width="2.6" stroke-linecap="round"/><path d="M11 24 L14 16.4 L17 24Z" fill="var(--c-fulcrum)"/><rect x="20" y="5" width="5" height="5" rx="1" fill="var(--c-load)"/></svg>',
  pulley: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M4 3h20" stroke="var(--c-struct-dark)" stroke-width="2.5"/><circle cx="14" cy="10" r="5" fill="none" stroke="var(--c-struct-dark)" stroke-width="2.2"/><path d="M9 10v9M19 10v14" stroke="var(--rope)" stroke-width="2"/><rect x="5" y="19" width="8" height="6" rx="1" fill="var(--c-load)"/></svg>',
  incline: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 24 L25 24 L25 10 Z" fill="none" stroke="var(--c-struct-dark)" stroke-width="2.2" stroke-linejoin="round"/><rect x="11" y="13" width="6" height="6" rx="1" fill="var(--c-load)" transform="rotate(-32 14 16)"/></svg>',
};

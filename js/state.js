/**
 * Estat global: preferències i progrés de l'alumne, desats només en local (localStorage).
 * No s'envia cap dada a cap servidor.
 */

const KEY = 'labmecanic:v1';

const DEFAULTS = {
  settings: {
    theme: null,          // null = segueix el sistema
    level: 'eso',         // 'visual' | 'eso' | 'avancat'
    textScale: 1,
    contrast: 'normal',
    motion: 'auto',       // 'auto' | 'reduced' | 'full'
    labels: true,
  },
  progress: {
    visited: {},          // clau de ruta -> data
    demos: {},            // id demo -> completada
    predictions: {},      // id predicció -> {ok}
    experiments: 0,
    activities: {},       // id activitat -> {done, ok, ans}
  },
};

function safeParse(txt) {
  try { return JSON.parse(txt); } catch { return null; }
}

function load() {
  let data = null;
  try { data = safeParse(localStorage.getItem(KEY)); } catch { /* emmagatzematge no disponible */ }
  return {
    settings: { ...DEFAULTS.settings, ...(data?.settings || {}) },
    progress: { ...structuredClone(DEFAULTS.progress), ...(data?.progress || {}) },
  };
}

export const store = load();
const listeners = new Set();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* ignorat */ }
}

export function setSetting(k, v) {
  store.settings[k] = v;
  save();
  applySettings();
  listeners.forEach((fn) => fn(k, v));
}

export function onSettings(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function applySettings() {
  const r = document.documentElement;
  const st = store.settings;
  const sysDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  r.dataset.theme = st.theme || (sysDark ? 'dark' : 'light');
  r.dataset.level = st.level;
  r.dataset.contrast = st.contrast;
  if (st.motion === 'auto') delete r.dataset.motion; else r.dataset.motion = st.motion;
  r.style.setProperty('--text-scale', st.textScale);
}

export function reducedMotion() {
  const st = store.settings.motion;
  if (st === 'reduced') return true;
  if (st === 'full') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function markVisited(key) {
  if (!store.progress.visited[key]) {
    store.progress.visited[key] = new Date().toISOString();
    save();
  }
}

export function markDemo(id) {
  store.progress.demos[id] = true;
  save();
}

export function markPrediction(id, ok) {
  store.progress.predictions[id] = { ok, date: new Date().toISOString() };
  save();
}

export function resetProgress() {
  store.progress = structuredClone(DEFAULTS.progress);
  save();
}

/** Lectura en veu alta amb la síntesi del navegador (si n'hi ha). */
export function speak(text) {
  if (!('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ca-ES';
  const v = window.speechSynthesis.getVoices().find((x) => x.lang?.toLowerCase().startsWith('ca'))
    || window.speechSynthesis.getVoices().find((x) => x.lang?.toLowerCase().startsWith('es'));
  if (v) u.voice = v;
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
  return true;
}

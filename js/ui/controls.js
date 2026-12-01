/** Controls reutilitzables per als panells dels laboratoris. */
import { h } from './dom.js';
import { fmt } from '../physics/units.js';

let uid = 0;

export function slider({ label, min, max, step = 1, value, unit = '', color, decimals, format, oninput, swatch, help }) {
  const id = `sl-${++uid}`;
  const dec = decimals ?? (step < 1 ? (String(step).split('.')[1]?.length || 2) : 0);
  const out = h('output', { for: id });
  const input = h('input', {
    type: 'range', id, min, max, step, value,
    'aria-describedby': help ? `${id}-help` : null,
  });
  if (color) input.style.setProperty('--fill', color);
  const show = (v) => {
    out.textContent = format ? format(v) : `${fmt(v, dec)}${unit ? ' ' + unit : ''}`;
    const p = ((v - min) / (max - min)) * 100;
    input.style.setProperty('--p', `${p}%`);
    input.setAttribute('aria-valuetext', out.textContent);
  };
  show(+value);
  input.addEventListener('input', () => { const v = +input.value; show(v); oninput?.(v); });
  const el = h('div', { class: 'field' },
    h('div', { class: 'field-head' },
      h('label', { for: id }, swatch ? h('span', { class: 'sw', style: { background: swatch } }) : null, label),
      out),
    input,
    help ? h('div', { id: `${id}-help`, class: 'sr-only' }, help) : null,
  );
  return {
    el, input,
    set(v, silent = true) {
      const c = Math.min(max, Math.max(min, v));
      input.value = c; show(c);
      if (!silent) oninput?.(c);
    },
    setRange(a, b) { input.min = a; input.max = b; min = a; max = b; show(+input.value); },
    get: () => +input.value,
  };
}

export function toggle({ label, checked = false, onchange }) {
  const input = h('input', { type: 'checkbox', role: 'switch' });
  input.checked = checked;
  input.addEventListener('change', () => onchange?.(input.checked));
  const el = h('label', { class: 'toggle' }, input, label);
  return { el, input, set(v) { input.checked = v; }, get: () => input.checked };
}

export function seg({ options, value, onchange, label }) {
  const btns = options.map((o) => h('button', {
    type: 'button', 'aria-pressed': String(o.value === value), title: o.title || null,
    onclick: () => { set(o.value); onchange?.(o.value); },
  }, o.label));
  const el = h('div', { class: 'seg', role: 'group', 'aria-label': label || null }, btns);
  function set(v) {
    value = v;
    btns.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i].value === v)));
  }
  return { el, set, get: () => value };
}

/** Badge d'estat amb text i classe semàntica (no depèn només del color). */
export function statusBadge() {
  const el = h('div', { class: 'status-badge', role: 'status', 'aria-live': 'polite' });
  let last = '';
  return {
    el,
    set(text, kind) {
      const key = text + kind;
      if (key === last) return;
      last = key;
      el.className = `status-badge ${kind}`;
      el.textContent = text;
    },
  };
}

/** Barres de comparació de moments / treballs. */
export function compareBars(rows) {
  const items = rows.map((r) => {
    const fill = h('div', { class: 'fill', style: { background: r.color, width: '0%' } });
    const val = h('span', { class: 'val' }, '');
    const row = h('div', { class: 'mbar' }, h('span', {}, r.label), h('div', { class: 'track' }, fill), val);
    return { row, fill, val };
  });
  const el = h('div', { class: 'moment-bars', 'aria-hidden': 'true' }, items.map((i) => i.row));
  return {
    el,
    update(values, texts) {
      const max = Math.max(...values.map(Math.abs), 1e-9);
      items.forEach((it, i) => {
        it.fill.style.width = `${(Math.abs(values[i]) / max) * 100}%`;
        it.val.textContent = texts[i];
      });
    },
  };
}

/**
 * Primitives gràfiques SVG per a les escenes mecàniques.
 * Fletxes amb tipus de punta diferent segons el significat (accessibilitat):
 *  - potència: punta triangular plena
 *  - resistència/pes: punta en forma de V gruixuda
 *  - normal/fregament/components: punta oberta i línia discontínua
 */
import { s, attr } from './dom.js';

export function defs(svg) {
  const d = s('defs', {},
    s('pattern', { id: 'hatch', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
      s('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: 'var(--ground-hatch)', 'stroke-width': 2 })),
    s('pattern', { id: 'wood', width: 40, height: 12, patternUnits: 'userSpaceOnUse' },
      s('rect', { width: 40, height: 12, fill: 'var(--c-struct)' }),
      s('path', { d: 'M0 4 Q10 2 20 4 T40 4 M0 9 Q12 7 24 9 T40 9', stroke: 'var(--c-struct-dark)', 'stroke-width': 0.6, fill: 'none', opacity: 0.5 })),
  );
  svg.append(d);
  return d;
}

/** Terra amb ratllat. */
export function ground(parent, { x = -2000, y, w = 6000, depth = 26 }) {
  const g = s('g', { class: 'ground', 'aria-hidden': 'true' },
    s('rect', { x, y, width: w, height: depth, fill: 'url(#hatch)', opacity: 0.8 }),
    s('line', { x1: x, y1: y, x2: x + w, y2: y, stroke: 'var(--ground)', 'stroke-width': 3 }),
  );
  parent.append(g);
  return g;
}

/**
 * Fletxa de força actualitzable.
 * @param {'effort'|'load'|'normal'|'friction'|'component'|'dist'} kind
 */
export function arrow(parent, kind = 'effort', color) {
  const col = color || {
    effort: 'var(--c-effort)', load: 'var(--c-load)', normal: 'var(--c-normal)',
    friction: 'var(--c-friction)', component: 'var(--c-load)', dist: 'var(--c-dist)',
  }[kind];
  const dashed = kind === 'component' || kind === 'normal';
  const width = kind === 'component' ? 3 : 4.5;
  const g = s('g', { class: `arrow arrow-${kind}`, 'pointer-events': 'none' });
  const line = s('line', { stroke: col, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-dasharray': dashed ? '8 6' : null });
  const head = s('path', { fill: kind === 'effort' ? col : 'none', stroke: col, 'stroke-width': kind === 'effort' ? 1 : 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  g.append(line, head);
  parent.append(g);
  let visible = true;
  return {
    g,
    /** Dibuixa des de (x1,y1) fins a (x2,y2): la punta a (x2,y2). */
    set(x1, y1, x2, y2) {
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 2) { g.setAttribute('opacity', 0); return; }
      g.setAttribute('opacity', visible ? 1 : 0);
      const ux = dx / len, uy = dy / len;
      const hl = Math.min(18, len * 0.6);
      const hw = kind === 'effort' ? 9 : 8;
      const bx = x2 - ux * hl, by = y2 - uy * hl;
      const lx = kind === 'effort' ? bx : x2 - ux * 3, ly = kind === 'effort' ? by : y2 - uy * 3;
      attr(line, { x1, y1, x2: lx, y2: ly });
      const p1 = `${bx - uy * hw},${by + ux * hw}`;
      const p2 = `${bx + uy * hw},${by - ux * hw}`;
      head.setAttribute('d', kind === 'effort' ? `M${x2},${y2} L${p1} L${p2} Z` : `M${p1} L${x2},${y2} L${p2}`);
    },
    show(v) { visible = v; g.style.display = v ? '' : 'none'; },
  };
}

/** Línia de cota (blava) entre dos punts, desplaçada perpendicularment. */
export function dimension(parent, { offset = 30, color = 'var(--c-dist)' } = {}) {
  const g = s('g', { class: 'dim lbl', 'pointer-events': 'none' });
  const main = s('line', { stroke: color, 'stroke-width': 1.6 });
  const t1 = s('line', { stroke: color, 'stroke-width': 1.6 });
  const t2 = s('line', { stroke: color, 'stroke-width': 1.6 });
  const e1 = s('line', { stroke: color, 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0.7 });
  const e2 = s('line', { stroke: color, 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0.7 });
  const label = s('text', { class: 'svg-small', fill: color, 'text-anchor': 'middle' });
  g.append(e1, e2, main, t1, t2, label);
  parent.append(g);
  return {
    g,
    set(x1, y1, x2, y2, text, off = offset) {
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len; // normal
      const ax = x1 + nx * off, ay = y1 + ny * off;
      const bx = x2 + nx * off, by = y2 + ny * off;
      attr(e1, { x1, y1, x2: ax, y2: ay });
      attr(e2, { x1: x2, y1: y2, x2: bx, y2: by });
      attr(main, { x1: ax, y1: ay, x2: bx, y2: by });
      const tk = 7;
      const ux = dx / len, uy = dy / len;
      attr(t1, { x1: ax - (ux - nx) * tk * 0.7, y1: ay - (uy - ny) * tk * 0.7, x2: ax + (ux - nx) * tk * 0.7, y2: ay + (uy - ny) * tk * 0.7 });
      attr(t2, { x1: bx - (ux - nx) * tk * 0.7, y1: by - (uy - ny) * tk * 0.7, x2: bx + (ux - nx) * tk * 0.7, y2: by + (uy - ny) * tk * 0.7 });
      const mx = (ax + bx) / 2 + nx * 13, my = (ay + by) / 2 + ny * 13 + 4;
      attr(label, { x: mx, y: my });
      label.textContent = text;
      g.style.display = len < 4 ? 'none' : '';
    },
    show(v) { g.style.display = v ? '' : 'none'; },
  };
}

/** Text d'etiqueta actualitzable. */
export function label(parent, { color = 'var(--text)', cls = 'svg-label lbl', anchor = 'middle' } = {}) {
  const t = s('text', { class: cls, fill: color, 'text-anchor': anchor });
  parent.append(t);
  return {
    el: t,
    set(x, y, text) { attr(t, { x, y }); if (text != null) t.textContent = text; },
  };
}

/** Logotip (palanca estilitzada). */
export function logoSVG() {
  return `<svg viewBox="0 0 32 32" aria-hidden="true">
    <rect x="1" y="1" width="30" height="30" rx="7" fill="var(--text)"/>
    <path d="M6 20 L26 13" stroke="var(--surface)" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M13 25 L16 17.5 L19 25 Z" fill="var(--c-fulcrum)"/>
    <rect x="21" y="7.5" width="5" height="5" rx="1" fill="var(--c-load)" transform="rotate(-19 23.5 10)"/>
    <path d="M7.5 13 v4.5" stroke="var(--c-effort)" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M5.2 16 L7.5 19.5 L9.8 16 Z" fill="var(--c-effort)"/>
  </svg>`;
}

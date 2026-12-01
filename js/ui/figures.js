/**
 * Esquemes SVG per als enunciats de les activitats (palanca, politges, pla inclinat).
 * Fan servir el mateix codi de colors que la resta de l'aplicació. Retornen text SVG.
 */
import { PULLEY_CONFIGS } from '../physics/pulley.js';

const C = { eff: 'var(--c-effort)', load: 'var(--c-load)', dist: 'var(--c-dist)', ful: 'var(--c-fulcrum)', st: 'var(--c-struct-dark)', rope: 'var(--rope)' };
const T = (x, y, txt, color = 'var(--text)', anchor = 'middle', size = 13, weight = 650) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="${weight}" style="font-family:var(--font)">${txt}</text>`;
const arrowHead = (x, y, dx, dy, color) => {
  const len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, hl = 9, hw = 5;
  const bx = x - ux * hl, by = y - uy * hl;
  return `<path d="M${x},${y} L${bx - uy * hw},${by + ux * hw} L${bx + uy * hw},${by - ux * hw} Z" fill="${color}"/>`;
};
const arrow = (x1, y1, x2, y2, color, w = 3) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2 - (x2 - x1) * 0.12}" y2="${y2 - (y2 - y1) * 0.12}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>${arrowHead(x2, y2, x2 - x1, y2 - y1, color)}`;
const dim = (x1, x2, y, txt) => {
  if (Math.abs(x2 - x1) < 2) return '';
  const a = Math.min(x1, x2), b = Math.max(x1, x2);
  return `<g stroke="${C.dist}" stroke-width="1.4"><line x1="${a}" y1="${y}" x2="${b}" y2="${y}"/><line x1="${a}" y1="${y - 5}" x2="${a}" y2="${y + 5}"/><line x1="${b}" y1="${y - 5}" x2="${b}" y2="${y + 5}"/></g>${T((a + b) / 2, y - 5, txt, C.dist, 'middle', 12)}`;
};

/**
 * Palanca.
 * @param {object} o
 *  - fulcrum: posició relativa (0–1) del fulcre
 *  - loads: [{x, label, box?}] resistències (caixa vermella o fletxa)
 *  - effort: {x, label, dir: 'down'|'up'} (opcional)
 *  - dims: [{from, to, label, row}] cotes (posicions relatives)
 *  - names: {fulcrum, ...} textos opcionals
 */
export function leverFig(o) {
  const W = 420, X0 = 30, X1 = 390, Y = 92;
  const px = (f) => X0 + f * (X1 - X0);
  const fx = px(o.fulcrum);
  let s = `<svg viewBox="0 0 ${W} 200" role="img" aria-label="Esquema de la palanca">`;
  s += `<line x1="0" y1="134" x2="${W}" y2="134" stroke="var(--ground)" stroke-width="2.5"/>`;
  s += `<path d="M${fx} ${Y + 5} L${fx - 15} 134 L${fx + 15} 134 Z" fill="${C.ful}"/>`;
  s += `<rect x="${X0}" y="${Y - 4}" width="${X1 - X0}" height="9" rx="2" fill="var(--c-struct)"/>`;
  if (o.names?.fulcrum) s += T(fx, 150, o.names.fulcrum, C.ful, 'middle', 11);
  for (const l of o.loads || []) {
    const x = px(l.x);
    if (l.box !== false) {
      s += `<rect x="${x - 16}" y="${Y - 36}" width="32" height="32" rx="3" fill="${C.load}"/>`;
      s += T(x, Y - 44, l.label, C.load);
    } else {
      s += arrow(x, Y + 4, x, Y + 34, C.load);
      const right = l.x > 0.8;
      s += T(x + (right ? -8 : 0), Y - 12, l.label, C.load, right ? 'end' : 'middle');
    }
  }
  if (o.effort) {
    const x = px(o.effort.x);
    const right = o.effort.x > 0.8;
    const lx = right ? x - 8 : x + 8, an = right ? 'end' : 'start';
    if (o.effort.dir === 'up') s += arrow(x, Y - 4, x, Y - 46, C.eff) + T(lx, Y - 40, o.effort.label, C.eff, an);
    else s += arrow(x, Y - 50, x, Y - 6, C.eff) + T(lx, Y - 40, o.effort.label, C.eff, an);
  }
  for (const d of o.dims || []) s += dim(px(d.from), px(d.to), 172 + (d.row || 0) * 22, d.label);
  return s + '</svg>';
}

/** Politges: dibuix esquemàtic a partir del recorregut de la corda. */
export function pulleyFig({ config, R, F }) {
  const cfg = PULLEY_CONFIGS.find((c) => c.id === config);
  const path = cfg.path;
  const r = 13, TOP = 46, BOT = 132, CEIL = 16;
  const nSeg = path.length - 1;
  const X0 = 150 - (2 * (nSeg - 1) * r) / 2;
  const sx = (i) => X0 + 2 * i * r;
  const yOf = (e) => ({ 'anchor-top': CEIL + 6, top: TOP, bottom: BOT, 'anchor-bottom': path.includes('bottom') ? BOT + 24 : 150, 'hand-down': 186, 'hand-up': 30 }[e]);
  const pulleys = [];
  for (let q = 1; q < path.length - 1; q++) pulleys.push({ type: path[q], x: X0 + (2 * q - 1) * r });
  const bottoms = path.map((e, i) => (e === 'bottom' ? X0 + (2 * i - 1) * r : e === 'anchor-bottom' ? sx(0) : null)).filter((v) => v != null);
  const bx = bottoms.reduce((a, b) => a + b, 0) / bottoms.length;
  const xs = [...pulleys.filter((p) => p.type === 'top').map((p) => p.x), ...(path[0] === 'anchor-top' ? [sx(0)] : [])];
  let s = `<svg viewBox="0 0 300 215" role="img" aria-label="Esquema del sistema de politges">`;
  s += `<rect x="${Math.min(...xs) - r - 14}" y="${CEIL}" width="${Math.max(...xs) - Math.min(...xs) + 2 * r + 28}" height="7" fill="var(--c-struct)"/>`;
  let d = '';
  for (let i = 0; i < nSeg; i++) {
    const x = sx(i), y1 = yOf(path[i]), y2 = yOf(path[i + 1]);
    d += `${i === 0 ? 'M' : ' L'}${x} ${y1} L${x} ${y2}`;
    if (path[i + 1] === 'top') d += ` A${r} ${r} 0 0 1 ${x + 2 * r} ${y2}`;
    if (path[i + 1] === 'bottom') d += ` A${r} ${r} 0 0 0 ${x + 2 * r} ${y2}`;
  }
  s += `<path d="${d}" fill="none" stroke="${C.rope}" stroke-width="2.5"/>`;
  for (const p of pulleys) {
    const y = p.type === 'top' ? TOP : BOT;
    if (p.type === 'top') s += `<line x1="${p.x}" y1="${CEIL + 7}" x2="${p.x}" y2="${TOP}" stroke="${C.st}" stroke-width="2.5"/>`;
    else s += `<line x1="${p.x}" y1="${BOT}" x2="${p.x}" y2="${BOT + 24}" stroke="var(--c-struct)" stroke-width="2.5"/>`;
    s += `<circle cx="${p.x}" cy="${y}" r="${r + 2}" fill="var(--surface)" stroke="${p.type === 'top' ? C.st : 'var(--c-struct)'}" stroke-width="2.5"/><circle cx="${p.x}" cy="${y}" r="2.5" fill="${C.st}"/>`;
  }
  const hasBottom = path.includes('bottom');
  if (hasBottom) s += `<rect x="${Math.min(...bottoms) - r - 4}" y="${BOT + 22}" width="${Math.max(...bottoms) - Math.min(...bottoms) + 2 * r + 8}" height="5" fill="var(--c-struct)"/>`;
  const ly = hasBottom ? BOT + 27 : 150;
  const lx = hasBottom ? bx : sx(0);
  s += `<line x1="${lx}" y1="${ly}" x2="${lx}" y2="${ly + 6}" stroke="${C.st}" stroke-width="2.5"/>`;
  s += `<rect x="${lx - 20}" y="${ly + 6}" width="40" height="26" rx="3" fill="${C.load}"/>`;
  s += T(lx - 26, ly + 24, R, C.load, 'end');
  const hx = sx(nSeg - 1);
  if (path[path.length - 1] === 'hand-down') s += arrow(hx + 12, 166, hx + 12, 200, C.eff) + T(hx + 20, 192, F, C.eff, 'start');
  else s += arrow(hx + 12, 50, hx + 12, 16, C.eff) + T(hx + 20, 30, F, C.eff, 'start');
  return s + '</svg>';
}

/** Pla inclinat. sin = h/L (només per a la forma del dibuix). */
export function inclineFig({ sin = 0.3, L, h, angle, R, F, extra }) {
  const W = 420, ax = 40, ay = 170;
  const a = Math.asin(Math.min(0.85, Math.max(0.1, sin)));
  const len = Math.min(290 / Math.cos(a), 150 / Math.sin(a));
  const cx = ax + len * Math.cos(a), cy = ay - len * Math.sin(a);
  let s = `<svg viewBox="0 0 ${W} 200" role="img" aria-label="Esquema del pla inclinat">`;
  s += `<line x1="0" y1="${ay}" x2="${W}" y2="${ay}" stroke="var(--ground)" stroke-width="2.5"/>`;
  s += `<path d="M${ax} ${ay} L${cx} ${ay} L${cx} ${cy} Z" fill="color-mix(in srgb, var(--c-struct) 22%, transparent)" stroke="${C.st}" stroke-width="2"/>`;
  const deg = (a * 180) / Math.PI;
  const t = 0.42, bxm = ax + len * t * Math.cos(a), bym = ay - len * t * Math.sin(a);
  s += `<g transform="translate(${bxm} ${bym}) rotate(${-deg})"><rect x="-16" y="-30" width="32" height="30" rx="3" fill="${C.load}"/></g>`;
  if (R) s += T(bxm - 6, bym - 44, R, C.load, 'end');
  if (F) {
    const ux = Math.cos(a), uy = -Math.sin(a);
    const sx = bxm + ux * 18 - Math.sin(a) * 15, sy = bym + uy * 18 - Math.cos(a) * 15;
    s += arrow(sx, sy, sx + ux * 60, sy + uy * 60, C.eff) + T(sx + ux * 60 + 6, sy + uy * 60 - 6, F, C.eff, 'start');
  }
  if (L) s += T((ax + cx) / 2 + 22, (ay + cy) / 2 + 22, L, C.dist);
  if (h) s += `<line x1="${cx + 14}" y1="${ay}" x2="${cx + 14}" y2="${cy}" stroke="${C.dist}" stroke-width="1.4"/>` + T(cx + 20, (ay + cy) / 2 + 4, h, C.dist, 'start');
  if (angle) s += `<path d="M${ax + 44} ${ay} A44 44 0 0 0 ${ax + 44 * Math.cos(a)} ${ay - 44 * Math.sin(a)}" fill="none" stroke="${C.ful}" stroke-width="2"/>` + T(ax + 52, ay - 8, angle, C.ful, 'start');
  if (extra) s += T(W - 10, 22, extra, 'var(--text-2)', 'end', 12, 500);
  return s + '</svg>';
}

/** Torn: cilindre de radi r, maneta de longitud l, corda amb la galleda. */
export function windlassFig({ r, l, R, F }) {
  const cx = 150, cy = 64, rad = 26, L = 120;
  let s = `<svg viewBox="0 0 420 210" role="img" aria-label="Esquema del torn">`;
  s += `<path d="M${cx - 34} 200 L${cx} ${cy} L${cx + 34} 200" fill="none" stroke="var(--c-struct)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += `<line x1="0" y1="200" x2="420" y2="200" stroke="var(--ground)" stroke-width="2.5"/>`;
  s += `<line x1="${cx - rad}" y1="${cy}" x2="${cx - rad}" y2="150" stroke="${C.rope}" stroke-width="2.5"/>`;
  s += `<path d="M${cx - rad - 16} 150 h32 l-4 28 h-24 Z" fill="${C.load}"/>` + T(cx - rad - 22, 170, R, C.load, 'end');
  s += `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="var(--surface)" stroke="${C.st}" stroke-width="3"/>`;
  s += `<line x1="${cx}" y1="${cy}" x2="${cx + L}" y2="${cy}" stroke="${C.st}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<line x1="${cx + L}" y1="${cy}" x2="${cx + L}" y2="${cy + 22}" stroke="${C.st}" stroke-width="7" stroke-linecap="round"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="3.5" fill="${C.st}"/>`;
  s += `<line x1="${cx}" y1="${cy}" x2="${cx - rad * 0.71}" y2="${cy - rad * 0.71}" stroke="${C.dist}" stroke-width="1.8"/>` + T(cx - 30, cy - 30, r, C.dist, 'end', 12);
  s += dim(cx, cx + L, cy - 18, l);
  s += arrow(cx + L + 16, cy - 10, cx + L + 16, cy + 40, C.eff) + T(cx + L + 26, cy + 30, F, C.eff, 'start');
  return s + '</svg>';
}

export function renderFigure(fig) {
  if (fig?.type === 'windlass') return windlassFig(fig);
  if (!fig) return '';
  if (fig.type === 'lever') return leverFig(fig);
  if (fig.type === 'pulley') return pulleyFig(fig);
  if (fig.type === 'incline') return inclineFig(fig);
  return '';
}

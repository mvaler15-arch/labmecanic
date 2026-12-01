/**
 * Escena interactiva de la palanca (SVG).
 * Separa: paràmetres (model) → motor físic (lever.js) → representació.
 * Elements arrossegables: fulcre, càrregues i punt d'aplicació de la potència.
 * Alternativa de teclat: cada element és enfocable i es mou amb les fletxes.
 */
import { s, attr, svgPoint, loop } from '../ui/dom.js';
import { defs, ground, arrow, dimension, label } from '../ui/draw.js';
import { analyzeLever, stepLever, leverLimits } from '../physics/lever.js';
import { weight, fmt, clamp } from '../physics/units.js';
import { reducedMotion } from '../state.js';

const W = 1000, H = 560;
const GROUND_Y = 470;
const PIVOT_H = 104;        // altura del fulcre (px)
const BAR_X0 = 120, BAR_PX = 760;
const SNAP = 0.05;

export const LEVER_DEFAULTS = {
  barLength: 4,
  fulcrum: 1,
  loads: [{ x: 0.3, m: 40 }],
  effortX: 3.8,
  mode: 'auto',       // 'auto' | 'manual'
  F: 100,             // N (mode manual)
  dir: -1,            // sentit de la potència en mode manual
  angle: 90,
  showLabels: true,
  showArrows: true,
  showDims: true,
  interactive: true,
  showEffort: true,
};

export function createLeverScene(container, initial = {}, { onChange, onState } = {}) {
  let p = structuredClone({ ...LEVER_DEFAULTS, ...initial });
  let st = { theta: 0, omega: 0 };
  let result = null;

  const svg = s('svg', { viewBox: `0 130 ${W} ${H - 130}`, preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': 'Simulació d\'una palanca' });
  defs(svg);
  const desc = s('desc', {});
  svg.append(desc);
  ground(svg, { y: GROUND_Y });

  const fulcrumG = s('g', { class: 'handle', tabindex: 0, role: 'slider', 'aria-label': 'Fulcre. Mou amb les fletxes' });
  const fulcrumHalo = s('rect', { class: 'halo', x: -46, y: -8, width: 92, height: PIVOT_H + 16, rx: 8 });
  const fulcrumTri = s('path', { d: `M0 0 L-38 ${PIVOT_H} L38 ${PIVOT_H} Z`, fill: 'var(--c-fulcrum)', stroke: 'color-mix(in srgb, var(--c-fulcrum) 70%, #000)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
  fulcrumG.append(fulcrumHalo, fulcrumTri);

  const barG = s('g', {});
  const bar = s('rect', { y: -8, height: 16, rx: 3, fill: 'url(#wood)', stroke: 'var(--c-struct-dark)', 'stroke-width': 1.5 });
  const pivotDot = s('circle', { r: 6, fill: 'var(--stage)', stroke: 'var(--c-struct-dark)', 'stroke-width': 2.5 });
  barG.append(bar);
  const loadsG = s('g', {});
  barG.append(loadsG);
  const effortG = s('g', { class: 'handle', tabindex: 0, role: 'slider', 'aria-label': 'Punt d\'aplicació de la potència' });
  const effortHalo = s('circle', { class: 'halo', r: 24 });
  const effortDot = s('circle', { r: 10, fill: 'var(--c-effort)', stroke: 'var(--stage)', 'stroke-width': 3 });
  effortG.append(effortHalo, effortDot);
  barG.append(effortG);

  // Cotes (dins el marc de la barra)
  const dimsG = s('g', {});
  barG.append(dimsG);
  const dimR = dimension(dimsG, { offset: 34 });
  const dimF = dimension(dimsG, { offset: 66 });
  barG.append(pivotDot);
  svg.append(barG, fulcrumG);

  // Fletxes i etiquetes (marc del món)
  const arrowsG = s('g', {});
  svg.insertBefore(arrowsG, barG); // les fletxes del pes surten de sota la càrrega
  const effortArrow = arrow(arrowsG, 'effort');
  const loadArrows = [];
  const labelsG = s('g', { class: 'lbl' });
  svg.append(labelsG);
  const lblF = label(labelsG, { color: 'var(--c-effort)' });
  const lblFulcrum = label(labelsG, { color: 'var(--c-fulcrum)' });
  const lblLoads = [];

  // Ressaltat (per a les explicacions)
  const highlight = s('g', { 'pointer-events': 'none' });
  svg.append(highlight);

  container.append(svg);

  const ppm = () => BAR_PX / p.barLength;
  const pivot = () => ({ x: BAR_X0 + p.fulcrum * ppm(), y: GROUND_Y - PIVOT_H });
  /** Punt del marc de la barra (x en m, y local en px) → món */
  function toWorld(xm, yl = 0) {
    const pv = pivot();
    const lx = BAR_X0 + xm * ppm() - pv.x;
    const c = Math.cos(st.theta), sn = Math.sin(st.theta);
    // rotació antihorària θ en coordenades matemàtiques = -θ en SVG
    return { x: pv.x + lx * c + yl * sn, y: pv.y - lx * sn + yl * c };
  }
  function toBarX(clientX, clientY) {
    const pt = svgPoint(svg, clientX, clientY);
    const pv = pivot();
    const dx = pt.x - pv.x, dy = pt.y - pv.y;
    const c = Math.cos(st.theta), sn = Math.sin(st.theta);
    const lx = dx * c - dy * sn;
    return (lx + pv.x - BAR_X0) / ppm();
  }

  function loadSize(m) { return clamp(26 + Math.sqrt(m) * 6.2, 30, 96); }

  function buildLoads() {
    loadsG.replaceChildren();
    loadArrows.forEach((a) => a.g.remove());
    loadArrows.length = 0;
    lblLoads.forEach((l) => l.el.remove());
    lblLoads.length = 0;
    p.loads.forEach((l, i) => {
      const g = s('g', { class: 'handle', tabindex: 0, role: 'slider', 'aria-label': `Càrrega ${i + 1}` });
      const sz = loadSize(l.m);
      const halo = s('rect', { class: 'halo', x: -sz / 2 - 8, y: -sz - 16, width: sz + 16, height: sz + 16, rx: 6 });
      const box = s('rect', { x: -sz / 2, y: -sz - 8, width: sz, height: sz, rx: 4, fill: 'var(--c-load)', stroke: 'color-mix(in srgb, var(--c-load) 65%, #000)', 'stroke-width': 1.5 });
      const txt = s('text', { x: 0, y: -sz / 2 - 3, 'text-anchor': 'middle', fill: '#fff', 'font-size': Math.max(12, sz / 4.2), 'font-weight': 700, style: 'font-family: var(--mono)' });
      txt.textContent = `${fmt(l.m, 1)} kg`;
      g.append(halo, box, txt);
      loadsG.append(g);
      makeDraggable(g, (x) => { p.loads[i].x = x; }, () => p.loads[i].x);
      loadArrows.push(arrow(arrowsG, 'load'));
      lblLoads.push(label(labelsG, { color: 'var(--c-load)' }));
    });
  }

  // ---------- Arrossegament ----------
  function makeDraggable(el, setX, getX) {
    let dragging = false;
    let grab = 0;
    el.addEventListener('pointerdown', (e) => {
      if (!p.interactive) return;
      dragging = true;
      grab = toBarX(e.clientX, e.clientY) - getX();
      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      e.preventDefault();
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const x = Math.round((toBarX(e.clientX, e.clientY) - grab) / SNAP) * SNAP;
      setX(clamp(x, 0, p.barLength));
      changed();
    });
    const end = () => { dragging = false; el.classList.remove('dragging'); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', (e) => {
      if (!p.interactive) return;
      const step = e.shiftKey ? 0.25 : SNAP;
      let d = 0;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') d = -step;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') d = step;
      if (!d) return;
      e.preventDefault();
      setX(clamp(Math.round((getX() + d) / SNAP) * SNAP, 0, p.barLength));
      changed();
    });
  }

  // El fulcre es mou en coordenades del món (no gira)
  {
    let dragging = false;
    fulcrumG.addEventListener('pointerdown', (e) => {
      if (!p.interactive) return;
      dragging = true; fulcrumG.setPointerCapture(e.pointerId); fulcrumG.classList.add('dragging'); e.preventDefault();
    });
    fulcrumG.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const pt = svgPoint(svg, e.clientX, e.clientY);
      const x = Math.round(((pt.x - BAR_X0) / ppm()) / SNAP) * SNAP;
      p.fulcrum = clamp(x, 0, p.barLength);
      st.theta = 0; st.omega = 0;
      changed();
    });
    const end = () => { dragging = false; fulcrumG.classList.remove('dragging'); };
    fulcrumG.addEventListener('pointerup', end);
    fulcrumG.addEventListener('pointercancel', end);
    fulcrumG.addEventListener('keydown', (e) => {
      if (!p.interactive) return;
      const d = (e.key === 'ArrowLeft' || e.key === 'ArrowDown') ? -SNAP : (e.key === 'ArrowRight' || e.key === 'ArrowUp') ? SNAP : 0;
      if (!d) return;
      e.preventDefault();
      p.fulcrum = clamp(Math.round((p.fulcrum + d) / SNAP) * SNAP, 0, p.barLength);
      changed();
    });
  }
  makeDraggable(effortG, (x) => { p.effortX = x; }, () => p.effortX);

  function changed() {
    compute();
    onChange?.(structuredClone(p), result);
  }

  function cfg() {
    return {
      fulcrum: p.fulcrum,
      loads: p.loads,
      effort: { x: p.effortX, F: p.mode === 'auto' ? null : p.F, dir: p.dir, angle: p.angle },
    };
  }

  function compute() {
    result = analyzeLever(cfg());
    onState?.(result, structuredClone(p));
  }

  // ---------- Dibuix ----------
  function render() {
    const pv = pivot();
    const m = ppm();
    attr(fulcrumG, { transform: `translate(${pv.x} ${pv.y})` });
    attr(barG, { transform: `rotate(${(-st.theta * 180) / Math.PI} ${pv.x} ${pv.y})` });
    attr(bar, { x: BAR_X0, y: pv.y - 8, width: p.barLength * m });
    attr(pivotDot, { cx: pv.x, cy: pv.y });
    // càrregues
    [...loadsG.children].forEach((g, i) => {
      attr(g, { transform: `translate(${BAR_X0 + p.loads[i].x * m} ${pv.y})` });
    });
    attr(effortG, { transform: `translate(${BAR_X0 + p.effortX * m} ${pv.y})` });

    const r = result;
    // escala comuna de forces dins l'escena
    const fVal = Number.isFinite(r.F) ? r.F : 0;
    const maxF = Math.max(fVal, ...r.loads.map((l) => l.W), 1);
    const k = 170 / maxF;
    const showA = p.showArrows;

    r.loads.forEach((l, i) => {
      const sz = loadSize(l.m);
      const c = toWorld(l.x, -8 - sz / 2);
      const len = Math.max(18, l.W * k);
      loadArrows[i].show(showA);
      loadArrows[i].set(c.x, c.y, c.x, c.y + len);
      lblLoads[i].set(c.x + (l.x < p.fulcrum ? -14 : 14), c.y - sz / 2 - 14, `R${p.loads.length > 1 ? i + 1 : ''} = ${fmt(l.W, 1)} N`);
      lblLoads[i].el.setAttribute('text-anchor', 'middle');
    });

    // potència: direcció fixa al món. dir=-1 empeny avall (fletxa arriba des de dalt); dir=+1 estira amunt.
    const ang = ((p.angle ?? 90) * Math.PI) / 180;
    const dirSign = r.dir || p.dir || -1;
    const fx = Math.cos(ang) * (p.effortX >= p.fulcrum ? -1 : 1); // component paral·lela (cap al fulcre)
    const fy = dirSign * Math.sin(ang); // + amunt
    const app = toWorld(p.effortX, dirSign < 0 ? -8 : -8);
    const lenF = Number.isFinite(r.F) ? Math.max(r.F > 0 ? 18 : 0, r.F * k) : 0;
    effortArrow.show(showA && lenF > 0 && p.showEffort);
    effortG.style.display = p.showEffort ? '' : 'none';
    lblF.el.style.display = p.showEffort ? '' : 'none';
    if (dirSign < 0) {
      // empeny: la punta toca la barra
      effortArrow.set(app.x - fx * lenF, app.y - (-fy) * lenF, app.x, app.y);
    } else {
      effortArrow.set(app.x, app.y, app.x + fx * lenF, app.y - fy * lenF);
    }
    const tipY = dirSign < 0 ? app.y - lenF - 14 : app.y - lenF - 14;
    lblF.set(app.x + fx * (dirSign < 0 ? -lenF : lenF) * 0.5, Math.min(tipY, app.y - 30), Number.isFinite(r.F) ? `F = ${fmt(r.F, 1)} N` : 'F = ∞');
    lblFulcrum.set(pv.x, GROUND_Y + 22 + 10, 'Fulcre');

    // cotes (ordenades d'esquerra a dreta perquè quedin sota la barra)
    const fx0 = BAR_X0 + p.fulcrum * m;
    const yb = pv.y + 8;
    const l0 = p.loads[0];
    if (l0) {
      const lx = BAR_X0 + l0.x * m;
      const [a, b] = lx < fx0 ? [lx, fx0] : [fx0, lx];
      dimR.set(a, yb, b, yb, `dR = ${fmt(Math.abs(l0.x - p.fulcrum), 2)} m`);
    }
    const ex = BAR_X0 + p.effortX * m;
    const [a2, b2] = ex < fx0 ? [ex, fx0] : [fx0, ex];
    dimF.set(a2, yb, b2, yb, `dF = ${fmt(Math.abs(p.effortX - p.fulcrum), 2)} m`);
    dimsG.style.display = p.showDims ? '' : 'none';
    dimR.show(p.showDims && p.loads.length === 1);
    if (!p.showEffort || Math.abs(p.effortX - p.fulcrum) < 0.01) dimF.show(false);

    svg.classList.toggle('labels-off', !p.showLabels);
    desc.textContent = `Palanca de ${fmt(p.barLength)} m. Fulcre a ${fmt(p.fulcrum)} m. Força ${fmt(r.F, 1)} N.`;
    if (hl.name) drawHighlight();
  }

  // ---------- Ressaltat d'elements ----------
  const hl = { name: null };
  function drawHighlight() {
    highlight.replaceChildren();
    const pv = pivot();
    const m = ppm();
    const ring = (x, y, w, hgt, color) => {
      highlight.append(s('rect', { x: x - w / 2, y: y - hgt / 2, width: w, height: hgt, rx: 10, fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-dasharray': '6 5', class: reducedMotion() ? '' : 'pop' }));
    };
    const l0 = p.loads[0];
    switch (hl.name) {
      case 'fulcre': ring(pv.x, pv.y + PIVOT_H / 2, 110, PIVOT_H + 30, 'var(--c-fulcrum)'); break;
      case 'potencia': { const a = toWorld(p.effortX, 0); ring(a.x, a.y - 80, 90, 200, 'var(--c-effort)'); break; }
      case 'resistencia': { const a = toWorld(l0.x, -50); ring(a.x, a.y + 30, 130, 190, 'var(--c-load)'); break; }
      case 'braç-potencia': { const a = (Math.min(p.effortX, p.fulcrum) + Math.max(p.effortX, p.fulcrum)) / 2; const c = toWorld(a, 66); ring(c.x, c.y + 14, Math.abs(p.effortX - p.fulcrum) * m + 40, 46, 'var(--c-dist)'); break; }
      case 'braç-resistencia': { const a = (Math.min(l0.x, p.fulcrum) + Math.max(l0.x, p.fulcrum)) / 2; const c = toWorld(a, 34); ring(c.x, c.y + 14, Math.abs(l0.x - p.fulcrum) * m + 40, 46, 'var(--c-dist)'); break; }
      case 'barra': ring(BAR_X0 + p.barLength * m / 2, pv.y, p.barLength * m + 30, 50, 'var(--c-struct)'); break;
      default: break;
    }
  }

  // ---------- Bucle d'animació ----------
  let lastLimits = null;
  const stop = loop((dt) => {
    const pvH = PIVOT_H - 8;
    const lim = leverLimits(p.barLength * ppm(), p.fulcrum * ppm(), pvH, 0.42);
    lastLimits = lim;
    if (p.mode === 'auto' || !Number.isFinite(result.F)) {
      // en mode automàtic la palanca està en equilibri: torna suaument a l'horitzontal
      st.theta += (0 - st.theta) * Math.min(1, dt * 4);
      st.omega = 0;
      if (reducedMotion()) st.theta = 0;
    } else {
      const sub = 4;
      for (let i = 0; i < sub; i++) st = stepLever(st, cfg(), dt / sub, lim);
      if (reducedMotion()) {
        // sense animació: salta directament a la posició final
        if (result.state === 'aixeca') st.theta = result.tauLoads > 0 ? lim.min : lim.max;
        else if (result.state === 'no-aixeca' || result.state === 'contrari') st.theta = result.tauLoads > 0 ? lim.max : lim.min;
      }
    }
    st.theta = clamp(st.theta, lim.min, lim.max);
    render();
  });

  buildLoads();
  compute();
  render();

  return {
    svg,
    get params() { return structuredClone(p); },
    get result() { return result; },
    get theta() { return st.theta; },
    set(patch, { resetAngle = false } = {}) {
      const nLoads = p.loads.length;
      const masses = p.loads.map((l) => l.m).join();
      p = { ...p, ...structuredClone(patch) };
      p.fulcrum = clamp(p.fulcrum, 0, p.barLength);
      p.effortX = clamp(p.effortX, 0, p.barLength);
      p.loads.forEach((l) => { l.x = clamp(l.x, 0, p.barLength); l.m = Math.max(0, l.m); });
      if (p.loads.length !== nLoads || p.loads.map((l) => l.m).join() !== masses) buildLoads();
      if (resetAngle) { st = { theta: 0, omega: 0 }; }
      compute();
      render();
    },
    resetAngle() { st = { theta: 0, omega: 0 }; },
    highlight(name) { hl.name = name; if (!name) highlight.replaceChildren(); else drawHighlight(); },
    limits: () => lastLimits,
    destroy() { stop(); svg.remove(); },
  };
}

export { weight };

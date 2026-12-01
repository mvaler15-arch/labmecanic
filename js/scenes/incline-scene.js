/**
 * Escena del pla inclinat.
 * Geometria sempre coherent (h = L·sin α). El vèrtex superior és arrossegable segons el mode:
 *  - 'fixh': altura fixa, canvia la longitud
 *  - 'fixL': longitud fixa, canvia la inclinació
 *  - 'lliure': canvien altura i base
 * El bloc es mou segons la dinàmica de stepIncline (fregament estàtic i cinètic).
 */
import { s, attr, svgPoint, loop } from '../ui/dom.js';
import { defs, ground, arrow, dimension, label } from '../ui/draw.js';
import { inclineForces, stepIncline } from '../physics/incline.js';
import { fmt, clamp, deg2rad, rad2deg } from '../physics/units.js';
import { reducedMotion } from '../state.js';

const W = 1000, H = 560;
const GROUND_Y = 480;
const X0 = 150;
const PPM = 80;
export const LIMITS = { Lmin: 1, Lmax: 10, hmin: 0.2, hmax: 4.6, amin: 3, amax: 60 };

export const SURFACES = [
  { id: 'gel', name: 'Gel', muS: 0.05, muK: 0.03 },
  { id: 'fusta-polida', name: 'Fusta polida', muS: 0.25, muK: 0.2 },
  { id: 'fusta', name: 'Fusta', muS: 0.4, muK: 0.3 },
  { id: 'goma', name: 'Goma', muS: 0.8, muK: 0.6 },
];

export const INCLINE_DEFAULTS = {
  L: 5,
  h: 1.5,
  mass: 30,
  mode: 'auto',          // 'auto' | 'manual'
  F: 120,
  friction: false,
  muS: 0.4,
  muK: 0.3,
  dragMode: 'lliure',    // 'fixh' | 'fixL' | 'lliure'
  show: { P: true, F: true, Ppar: true, Pperp: false, N: false, Fr: true },
  showLabels: true,
  showDims: true,
  interactive: true,
  speed: 1,
};

export function createInclineScene(container, initial = {}, { onChange, onState } = {}) {
  let p = { ...structuredClone(INCLINE_DEFAULTS), ...structuredClone(initial) };
  p.show = { ...INCLINE_DEFAULTS.show, ...(initial.show || {}) };
  let st = { s: 0, v: 0 };
  let running = false;
  let lastFriction = 0;
  let result = null;
  let onArrive = null;

  const svg = s('svg', { viewBox: `0 70 ${W} ${H - 70}`, preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': 'Simulació d\'un pla inclinat' });
  defs(svg);
  const desc = s('desc');
  svg.append(desc);
  ground(svg, { y: GROUND_Y });

  const ramp = s('path', { fill: 'color-mix(in srgb, var(--c-struct) 22%, var(--stage))', stroke: 'var(--c-struct-dark)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  const surface = s('line', { stroke: 'var(--c-struct-dark)', 'stroke-width': 5, 'stroke-linecap': 'round' });
  const texture = s('line', { stroke: 'var(--c-friction)', 'stroke-width': 3, 'stroke-dasharray': '2 6', opacity: 0 });
  const angleArc = s('path', { fill: 'none', stroke: 'var(--c-fulcrum)', 'stroke-width': 2.5 });
  const angleTxt = s('text', { class: 'svg-small lbl', fill: 'var(--c-fulcrum)' });
  const rightAngle = s('path', { fill: 'none', stroke: 'var(--c-struct-dark)', 'stroke-width': 1.5 });
  svg.append(ramp, surface, texture, angleArc, angleTxt, rightAngle);

  const dimsG = s('g');
  svg.append(dimsG);
  const dimL = dimension(dimsG, { offset: -46 });
  const dimH = dimension(dimsG, { offset: -36 });

  const blockG = s('g', { class: 'handle', tabindex: 0, role: 'slider', 'aria-label': 'Bloc sobre el pla. Mou amb les fletxes' });
  const BS = 64;
  blockG.append(
    s('rect', { class: 'halo', x: -BS / 2 - 8, y: -BS - 8, width: BS + 16, height: BS + 16, rx: 6 }),
    s('rect', { x: -BS / 2, y: -BS, width: BS, height: BS, rx: 4, fill: 'var(--c-load)', stroke: 'color-mix(in srgb, var(--c-load) 65%, #000)', 'stroke-width': 1.5 }),
  );
  const massTxt = s('text', { x: 0, y: -BS / 2 + 6, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 700, style: 'font-family: var(--mono)', 'font-size': 15 });
  blockG.append(massTxt);
  svg.append(blockG);

  const topHandle = s('g', { class: 'handle', tabindex: 0, role: 'slider', 'aria-label': 'Vèrtex superior de la rampa. Mou amb les fletxes' });
  topHandle.append(s('circle', { class: 'halo', r: 22 }), s('circle', { r: 9, fill: 'var(--surface)', stroke: 'var(--c-dist)', 'stroke-width': 3 }));
  svg.append(topHandle);

  const arrowsG = s('g');
  svg.insertBefore(arrowsG, blockG); // les fletxes surten de sota el bloc
  const A = {
    P: arrow(arrowsG, 'load'),
    Ppar: arrow(arrowsG, 'component'),
    Pperp: arrow(arrowsG, 'component'),
    N: arrow(arrowsG, 'normal'),
    F: arrow(arrowsG, 'effort'),
    Fr: arrow(arrowsG, 'friction'),
  };
  const lblG = s('g', { class: 'lbl' });
  svg.append(lblG);
  const L = {
    P: label(lblG, { color: 'var(--c-load)', cls: 'svg-small lbl' }),
    Ppar: label(lblG, { color: 'var(--c-load)', cls: 'svg-small lbl' }),
    Pperp: label(lblG, { color: 'var(--c-load)', cls: 'svg-small lbl' }),
    N: label(lblG, { color: 'var(--c-normal)', cls: 'svg-small lbl' }),
    F: label(lblG, { color: 'var(--c-effort)', cls: 'svg-small lbl' }),
    Fr: label(lblG, { color: 'var(--c-friction)', cls: 'svg-small lbl' }),
  };
  container.append(svg);

  const angle = () => rad2deg(Math.asin(p.h / p.L));
  const base = () => Math.sqrt(p.L * p.L - p.h * p.h);
  const sMax = () => Math.max(0, p.L - (BS / PPM));

  function params() {
    return { mass: p.mass, angle: angle(), L: p.L, muS: p.friction ? p.muS : 0, muK: p.friction ? p.muK : 0 };
  }

  function appliedF() {
    const f = inclineForces(params());
    if (p.mode === 'auto') return running ? f.FupKinetic : (p.friction ? Math.min(f.FupKinetic, Math.max(f.FholdMin, f.Fideal)) : f.Fideal);
    return p.F;
  }

  function compute() {
    const f = inclineForces(params());
    const F = appliedF();
    let state;
    const N = f.N;
    const muS = p.friction ? p.muS : 0;
    const driving = F - f.Ppar;
    if (Math.abs(st.v) > 1e-3) state = st.v > 0 ? 'puja' : 'baixa';
    else if (Math.abs(driving) <= muS * N + 1e-9 * Math.max(1, f.P)) state = Math.abs(driving) < 0.005 * Math.max(f.Ppar, 1) ? 'equilibri' : 'repos';
    else state = driving > 0 ? 'puja' : 'baixa';
    if (st.s >= sMax() - 1e-6 && st.v >= 0 && driving >= 0 && !running) state = 'dalt';
    result = { ...f, F, angle: angle(), base: base(), s: st.s, v: st.v, friction: lastFriction, state, running, workF: F * p.L };
    onState?.(result, structuredClone(p));
  }

  // ---------- Geometria a pantalla ----------
  function pts() {
    const b = base() * PPM, hh = p.h * PPM;
    return { A: { x: X0, y: GROUND_Y }, B: { x: X0 + b, y: GROUND_Y }, C: { x: X0 + b, y: GROUND_Y - hh } };
  }

  function render() {
    const { A: pa, B: pb, C: pc } = pts();
    const a = deg2rad(angle());
    attr(ramp, { d: `M${pa.x} ${pa.y} L${pb.x} ${pb.y} L${pc.x} ${pc.y} Z` });
    attr(surface, { x1: pa.x, y1: pa.y, x2: pc.x, y2: pc.y });
    attr(texture, { x1: pa.x, y1: pa.y - 3, x2: pc.x, y2: pc.y - 3, opacity: p.friction ? 0.8 : 0 });
    const ar = 62;
    attr(angleArc, { d: `M${pa.x + ar} ${pa.y} A${ar} ${ar} 0 0 0 ${pa.x + ar * Math.cos(a)} ${pa.y - ar * Math.sin(a)}` });
    attr(angleTxt, { x: pa.x + ar + 10, y: pa.y - 10 });
    angleTxt.textContent = `α = ${fmt(angle(), 1)}°`;
    attr(rightAngle, { d: `M${pb.x - 14} ${pb.y} L${pb.x - 14} ${pb.y - 14} L${pb.x} ${pb.y - 14}` });
    dimL.set(pa.x, pa.y, pc.x, pc.y, `L = ${fmt(p.L, 2)} m`);
    dimH.set(pb.x, pb.y, pc.x, pc.y, `h = ${fmt(p.h, 2)} m`, -36);
    dimsG.style.display = p.showDims ? '' : 'none';
    attr(topHandle, { transform: `translate(${pc.x} ${pc.y})` });

    // bloc
    const along = (st.s + BS / PPM / 2) * PPM;
    const bx = pa.x + along * Math.cos(a), by = pa.y - along * Math.sin(a);
    attr(blockG, { transform: `translate(${bx} ${by}) rotate(${-rad2deg(a)})` });
    massTxt.textContent = `${fmt(p.mass, 0)} kg`;

    // forces (des del centre del bloc)
    const cx = bx - Math.sin(a) * BS / 2, cy = by - Math.cos(a) * BS / 2;
    const r = result;
    const k = 150 / Math.max(r.P, r.F, 1);
    const u = { x: Math.cos(a), y: -Math.sin(a) };   // amunt del pla
    const n = { x: -Math.sin(a), y: -Math.cos(a) };  // normal (cap enfora)
    const set = (key, x1, y1, x2, y2, text, lx, ly) => {
      A[key].show(!!p.show[key]);
      A[key].set(x1, y1, x2, y2);
      L[key].el.style.display = p.show[key] ? '' : 'none';
      L[key].set(lx, ly, text);
    };
    set('P', cx, cy, cx, cy + r.P * k, `P = ${fmt(r.P, 1)} N`, cx + 8, cy + r.P * k + 20);
    set('Ppar', cx, cy, cx - u.x * r.Ppar * k, cy - u.y * r.Ppar * k, `P∥ = ${fmt(r.Ppar, 1)} N`, cx - u.x * r.Ppar * k - 30, cy - u.y * r.Ppar * k + 22);
    set('Pperp', cx, cy, cx - n.x * r.Pperp * k, cy - n.y * r.Pperp * k, `P⊥ = ${fmt(r.Pperp, 1)} N`, cx - n.x * r.Pperp * k + 50, cy - n.y * r.Pperp * k + 6);
    const nb = { x: bx, y: by }; // base del bloc
    set('N', nb.x, nb.y, nb.x + n.x * r.N * k, nb.y + n.y * r.N * k, `N = ${fmt(r.N, 1)} N`, nb.x + n.x * r.N * k - 36, nb.y + n.y * r.N * k - 8);
    const front = { x: cx + u.x * BS / 2, y: cy + u.y * BS / 2 };
    set('F', front.x, front.y, front.x + u.x * r.F * k, front.y + u.y * r.F * k, `F = ${fmt(r.F, 1)} N`, front.x + u.x * r.F * k + 6, front.y + u.y * r.F * k - 14);
    const frVal = lastFriction;
    const showFr = p.friction && Math.abs(frVal) > 1e-6;
    A.Fr.show(!!p.show.Fr && showFr);
    L.Fr.el.style.display = p.show.Fr && showFr ? '' : 'none';
    const back = { x: bx - u.x * BS / 2, y: by - u.y * BS / 2 };
    const fl = Math.sign(frVal) * Math.abs(frVal) * k;
    A.Fr.set(nb.x, nb.y, nb.x + u.x * fl, nb.y + u.y * fl);
    L.Fr.set(nb.x + u.x * fl - 10 * Math.sign(fl), nb.y + u.y * fl + 24, `Fr = ${fmt(Math.abs(frVal), 1)} N`);
    void back;

    svg.classList.toggle('labels-off', !p.showLabels);
    desc.textContent = `Pla inclinat de ${fmt(p.L)} m de longitud i ${fmt(p.h)} m d'altura (${fmt(angle(), 1)}°). Força ${fmt(r.F, 1)} N.`;
  }

  // ---------- Interacció ----------
  function fixGeometry(nL, nh) {
    nL = clamp(nL, LIMITS.Lmin, LIMITS.Lmax);
    nh = clamp(nh, LIMITS.hmin, LIMITS.hmax);
    const a = rad2deg(Math.asin(Math.min(0.999, nh / nL)));
    if (a > LIMITS.amax) nh = nL * Math.sin(deg2rad(LIMITS.amax));
    if (a < LIMITS.amin) nh = nL * Math.sin(deg2rad(LIMITS.amin));
    if (nh >= nL) nh = nL * Math.sin(deg2rad(LIMITS.amax));
    // la rampa ha de cabre a l'escena
    const maxBase = (W - X0 - 90) / PPM;
    const b = Math.sqrt(nL * nL - nh * nh);
    if (b > maxBase) nL = Math.sqrt(maxBase * maxBase + nh * nh);
    return { L: Math.round(nL * 100) / 100, h: Math.round(nh * 100) / 100 };
  }

  function dragTop(x, y) {
    const bx = (x - X0) / PPM;
    const hy = (GROUND_Y - y) / PPM;
    let nL = p.L, nh = p.h;
    if (p.dragMode === 'fixh') {
      nL = Math.sqrt(Math.max(0.01, bx) ** 2 + p.h ** 2);
    } else if (p.dragMode === 'fixL') {
      const a = clamp(Math.atan2(hy, Math.max(0.01, bx)), deg2rad(LIMITS.amin), deg2rad(LIMITS.amax));
      nh = p.L * Math.sin(a);
    } else {
      nh = hy; nL = Math.sqrt(Math.max(0.01, bx) ** 2 + hy ** 2);
    }
    const g = fixGeometry(nL, nh);
    p.L = g.L; p.h = g.h;
    st.s = clamp(st.s, 0, sMax());
    compute(); onChange?.(structuredClone(p), result);
  }

  {
    let dragging = false;
    topHandle.addEventListener('pointerdown', (e) => { if (!p.interactive) return; dragging = true; topHandle.setPointerCapture(e.pointerId); topHandle.classList.add('dragging'); e.preventDefault(); });
    topHandle.addEventListener('pointermove', (e) => { if (!dragging) return; const pt = svgPoint(svg, e.clientX, e.clientY); dragTop(pt.x, pt.y); });
    const end = () => { dragging = false; topHandle.classList.remove('dragging'); };
    topHandle.addEventListener('pointerup', end); topHandle.addEventListener('pointercancel', end);
    topHandle.addEventListener('keydown', (e) => {
      if (!p.interactive) return;
      const { C } = pts();
      const d = 0.1 * PPM;
      const map = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
      if (!map[e.key]) return;
      e.preventDefault();
      dragTop(C.x + map[e.key][0], C.y + map[e.key][1]);
    });
  }
  {
    let dragging = false;
    blockG.addEventListener('pointerdown', (e) => { if (!p.interactive) return; dragging = true; running = false; blockG.setPointerCapture(e.pointerId); blockG.classList.add('dragging'); e.preventDefault(); });
    blockG.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const pt = svgPoint(svg, e.clientX, e.clientY);
      const a = deg2rad(angle());
      const along = ((pt.x - X0) * Math.cos(a) + (GROUND_Y - pt.y) * Math.sin(a)) / PPM - BS / PPM / 2;
      st = { s: clamp(along, 0, sMax()), v: 0 };
      compute(); onChange?.(structuredClone(p), result);
    });
    const end = () => { dragging = false; blockG.classList.remove('dragging'); };
    blockG.addEventListener('pointerup', end); blockG.addEventListener('pointercancel', end);
    blockG.addEventListener('keydown', (e) => {
      if (!p.interactive) return;
      const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.1 : 0;
      if (!d) return;
      e.preventDefault();
      running = false;
      st = { s: clamp(st.s + d, 0, sMax()), v: 0 };
      compute();
    });
  }

  // ---------- Bucle de dinàmica ----------
  const stop = loop((dt) => {
    const sub = 4;
    const simDt = (dt * p.speed) / sub;
    const free = p.mode === 'manual' || running;
    if (free) {
      for (let i = 0; i < sub; i++) {
        const r = stepIncline(st, params(), appliedF(), simDt);
        st = { s: r.s, v: r.v };
        lastFriction = r.friction;
        if (st.s >= sMax()) {
          st.s = sMax();
          if (st.v > 0) st.v = 0;
          if (running) { running = false; onArrive?.(); onArrive = null; }
        }
        if (st.s <= 0) { st.s = 0; if (st.v < 0) st.v = 0; }
      }
      if (reducedMotion() && running) { st.s = sMax(); st.v = 0; running = false; onArrive?.(); onArrive = null; }
    } else {
      // retingut a mà: el fregament estàtic (si n'hi ha) fa part de la feina
      const f = inclineForces(params());
      lastFriction = p.friction ? Math.max(-p.muS * f.N, Math.min(p.muS * f.N, f.Ppar - appliedF())) : 0;
    }
    compute();
    render();
  });

  compute();
  render();

  return {
    svg,
    get params() { return structuredClone(p); },
    get result() { return result; },
    set(patch) {
      const show = patch.show ? { ...p.show, ...patch.show } : p.show;
      p = { ...p, ...structuredClone(patch), show };
      if (patch.s != null) { st = { s: clamp(patch.s, 0, sMax()), v: 0 }; running = false; delete p.s; }
      if (patch.L != null || patch.h != null) {
        const g = fixGeometry(p.L, p.h);
        p.L = g.L; p.h = g.h;
        st.s = clamp(st.s, 0, sMax());
      }
      compute(); render();
    },
    /** Puja el bloc a velocitat constant (mode automàtic) o deixa actuar la força (manual). */
    push(done) {
      if (st.s >= sMax() - 1e-6) st = { s: 0, v: 0 };
      running = true;
      onArrive = done || null;
      const f = inclineForces(params());
      if (p.mode === 'auto') st.v = Math.max(st.v, 0.9);
      void f;
    },
    reset() { running = false; st = { s: 0, v: 0 }; lastFriction = 0; compute(); render(); },
    angle,
    destroy() { stop(); svg.remove(); },
  };
}

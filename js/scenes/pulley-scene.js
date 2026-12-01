/**
 * Escena de politges i polispasts.
 * El dibuix es genera a partir del recorregut real de la corda (PULLEY_CONFIGS).
 * La corda és inextensible: les marques de la corda estan fixades a la coordenada
 * de recorregut des de l'ancoratge, de manera que el seu moviment és físicament coherent.
 */
import { s, attr, svgPoint, loop } from '../ui/dom.js';
import { defs, ground, arrow, label } from '../ui/draw.js';
import { PULLEY_CONFIGS, solvePulley } from '../physics/pulley.js';
import { fmt, clamp, weight } from '../physics/units.js';
import { reducedMotion } from '../state.js';

const W = 1000, H = 620;
const CEIL_Y = 46;
const TOP_Y = 118;          // centre de les politges fixes
const GROUND_Y = 590;
const LOAD_H = 70;
const PLATE_GAP = 44;       // del centre de la politja mòbil a la placa del bloc
const BLOCK0 = GROUND_Y - LOAD_H - 18 - PLATE_GAP; // centre politja mòbil amb la càrrega a terra
const PPM = 75;             // px per metre (vertical)
export const MAX_H = (BLOCK0 - TOP_Y - 92) / PPM;

export const PULLEY_DEFAULTS = {
  config: 'polispast-4',
  mass: 40,
  target: 2,
  mode: 'auto',          // 'auto' (força justa) | 'manual'
  F: 150,
  efficiency: 1,
  showStrands: false,
  showLabels: true,
  showArrows: true,
  interactive: true,
};

export function createPulleyScene(container, initial = {}, { onChange, onState } = {}) {
  let p = { ...PULLEY_DEFAULTS, ...initial };
  let h = 0;               // altura actual de la càrrega (m)
  let animTarget = null;   // altura objectiu de l'animació
  let result = null;
  let cfg = null;
  let geo = null;

  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': 'Simulació d\'un sistema de politges' });
  defs(svg);
  const desc = s('desc');
  svg.append(desc);
  ground(svg, { y: GROUND_Y });
  const world = s('g');
  svg.append(world);
  const overlay = s('g');
  svg.append(overlay);
  container.append(svg);

  // Elements dinàmics (es recreen quan canvia la configuració)
  let els = {};

  function layout() {
    cfg = PULLEY_CONFIGS.find((c) => c.id === p.config) || PULLEY_CONFIGS[0];
    const path = cfg.path;
    const r = cfg.n === 1 ? 38 : 26;
    const nSeg = path.length - 1;
    const width = 2 * (nSeg - 1) * r;
    const X0 = 400 - width / 2;
    const segX = (i) => X0 + 2 * i * r;
    const pulleys = [];
    for (let q = 1; q < path.length - 1; q++) pulleys.push({ q, type: path[q], x: X0 + (2 * q - 1) * r });
    const bottomXs = path.map((e, i) => ({ e, i })).filter(({ e }) => e === 'bottom' || e === 'anchor-bottom')
      .map(({ e, i }) => (e === 'bottom' ? X0 + (2 * i - 1) * r : segX(0)));
    const blockCx = bottomXs.reduce((a, b) => a + b, 0) / bottomXs.length;
    const bottomMin = Math.min(...bottomXs) - (path.includes('bottom') ? r : 10);
    const bottomMax = Math.max(...bottomXs) + (path.includes('bottom') ? r : 10);
    const tops = pulleys.filter((pl) => pl.type === 'top').map((pl) => pl.x);
    const topAnch = path[0] === 'anchor-top' ? [segX(0)] : [];
    const ceilXs = [...tops, ...topAnch];
    return { r, X0, segX, pulleys, blockCx, bottomMin, bottomMax, ceilMin: Math.min(...ceilXs) - r - 22, ceilMax: Math.max(...ceilXs) + r + 22, nSeg, path };
  }

  function build() {
    world.replaceChildren();
    overlay.replaceChildren();
    geo = layout();
    const { r, pulleys, path } = geo;

    // sostre
    const ceil = s('g', { 'aria-hidden': 'true' },
      s('rect', { x: geo.ceilMin, y: CEIL_Y - 26, width: geo.ceilMax - geo.ceilMin, height: 26, fill: 'url(#hatch)', opacity: 0.8 }),
      s('rect', { x: geo.ceilMin, y: CEIL_Y - 4, width: geo.ceilMax - geo.ceilMin, height: 12, fill: 'var(--c-struct)', rx: 2 }));
    world.append(ceil);

    // penjadors de les politges fixes
    pulleys.filter((pl) => pl.type === 'top').forEach((pl) => {
      world.append(s('path', { d: `M${pl.x - 8} ${CEIL_Y + 8} L${pl.x} ${TOP_Y} L${pl.x + 8} ${CEIL_Y + 8}`, fill: 'none', stroke: 'var(--c-struct-dark)', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    });

    // bloc inferior (placa, ganxo i càrrega)
    const block = s('g');
    const straps = s('g');
    pulleys.filter((pl) => pl.type === 'bottom').forEach((pl) => {
      straps.append(s('path', { d: `M${pl.x - 8} ${PLATE_GAP} L${pl.x} 0 L${pl.x + 8} ${PLATE_GAP}`, fill: 'none', stroke: 'var(--c-struct)', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    });
    const plateW = geo.bottomMax - geo.bottomMin;
    const hasPlate = path.includes('bottom');
    const plate = hasPlate ? s('rect', { x: geo.bottomMin, y: PLATE_GAP - 3, width: plateW, height: 10, rx: 3, fill: 'var(--c-struct)' }) : null;
    const loadW = clamp(60 + Math.sqrt(p.mass) * 6, 70, 150);
    const loadX = (cfg.n === 1 ? geo.segX(0) : geo.blockCx);
    const hookTop = PLATE_GAP + 7;
    const hook = s('line', { x1: loadX, y1: hasPlate ? hookTop : PLATE_GAP, x2: loadX, y2: PLATE_GAP + 18, stroke: 'var(--c-struct-dark)', 'stroke-width': 4 });
    const loadBox = s('rect', { x: loadX - loadW / 2, y: PLATE_GAP + 18, width: loadW, height: LOAD_H, rx: 4, fill: 'var(--c-load)', stroke: 'color-mix(in srgb, var(--c-load) 65%, #000)', 'stroke-width': 1.5 });
    const loadTxt = s('text', { x: loadX, y: PLATE_GAP + 18 + LOAD_H / 2 + 6, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 700, style: 'font-family: var(--mono)', 'font-size': 17 });
    loadTxt.textContent = `${fmt(p.mass, 1)} kg`;
    block.append(straps, plate, hook, loadBox, loadTxt);
    world.append(block);

    // corda
    const rope = s('path', { fill: 'none', stroke: 'var(--rope)', 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    const ropeMarks = s('path', { fill: 'none', stroke: 'color-mix(in srgb, var(--rope) 45%, #000)', 'stroke-width': 4, 'stroke-dasharray': '3 21' });
    world.append(rope, ropeMarks);
    // rotlle de corda recollida
    const coil = s('ellipse', { fill: 'none', stroke: 'var(--rope)', 'stroke-width': 4 });
    const coil2 = s('ellipse', { fill: 'none', stroke: 'var(--rope)', 'stroke-width': 3, opacity: 0.7 });
    world.append(coil, coil2);

    // politges
    const pulleyEls = pulleys.map((pl) => {
      const g = s('g');
      const isTop = pl.type === 'top';
      g.append(
        s('circle', { r: r + 5, fill: 'var(--surface)', stroke: isTop ? 'var(--c-struct-dark)' : 'var(--c-struct)', 'stroke-width': 3.5 }),
        s('circle', { r: r - 3, fill: 'none', stroke: 'var(--line-2)', 'stroke-width': 1.5 }),
      );
      const spokes = s('g', {});
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI * 2) / 3;
        spokes.append(s('line', { x1: 0, y1: 0, x2: Math.cos(a) * (r - 4), y2: Math.sin(a) * (r - 4), stroke: 'var(--c-struct)', 'stroke-width': 3, 'stroke-linecap': 'round' }));
      }
      g.append(spokes, s('circle', { r: 5, fill: 'var(--c-struct-dark)' }));
      world.append(g);
      return { ...pl, g, spokes };
    });

    // mà / extrem lliure
    const handUp = path[path.length - 1] === 'hand-up';
    const hand = s('g', { class: 'handle', tabindex: 0, role: 'button', 'aria-label': 'Extrem lliure de la corda: arrossega o prem Intro per estirar' });
    hand.append(s('circle', { class: 'halo', r: 30 }), s('rect', { x: -15, y: -22, width: 30, height: 44, rx: 10, fill: 'var(--c-effort)', opacity: 0.9 }),
      s('path', { d: 'M-8 -10h16M-8 0h16M-8 10h16', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0.8 }));
    world.append(hand);

    // ramals sustentants (ressaltat)
    const strandG = s('g', { 'pointer-events': 'none' });
    overlay.append(strandG);

    // fletxes
    const arrowsG = s('g');
    overlay.append(arrowsG);
    const loadArrowG = s('g');
    world.insertBefore(loadArrowG, block);
    const aLoad = arrow(loadArrowG, 'load');
    const aEffort = arrow(arrowsG, 'effort');
    const tensionArrows = [];

    // etiquetes
    const lblG = s('g', { class: 'lbl' });
    overlay.append(lblG);
    const lR = label(lblG, { color: 'var(--c-load)', anchor: 'end' });
    const lF = label(lblG, { color: 'var(--c-effort)', anchor: 'start' });
    const lTop = label(lblG, { color: 'var(--text-2)', cls: 'svg-note lbl', anchor: 'end' });
    const lBottom = label(lblG, { color: 'var(--text-2)', cls: 'svg-note lbl', anchor: 'end' });
    const lFixed = label(lblG, { color: 'var(--text-2)', cls: 'svg-note lbl', anchor: 'end' });
    const lH = label(lblG, { color: 'var(--c-dist)', cls: 'svg-small lbl', anchor: 'end' });
    const hLine = s('line', { stroke: 'var(--c-dist)', 'stroke-width': 1.5, 'stroke-dasharray': '4 4', class: 'lbl' });
    overlay.append(hLine);

    els = { block, rope, ropeMarks, coil, coil2, pulleyEls, hand, handUp, strandG, aLoad, aEffort, tensionArrows, arrowsG, lR, lF, lTop, lBottom, lFixed, lH, hLine, loadX, loadW };
    setupHandDrag();
  }

  // ---------- Física ----------
  function compute() {
    result = solvePulley({ path: cfg.path, mass: p.mass, h: Math.max(h, 1e-9), efficiency: p.efficiency });
    result.h = h;
    result.rope = result.n * h;
    result.workOut = result.R * h;
    result.workIn = result.F * result.n * h;
    const applied = p.mode === 'auto' ? result.F : p.F;
    result.applied = applied;
    const need = result.F;
    if (!result.valid) result.state = 'invalid';
    else if (Math.abs(applied - need) <= need * 0.005) result.state = 'equilibri';
    else result.state = applied > need ? 'aixeca' : 'no-aixeca';
    result.canLift = result.state !== 'no-aixeca';
    onState?.(result, { ...p });
  }

  // ---------- Dibuix ----------
  const ropeTotal = { len: 0 };
  function render() {
    const { r, pulleys, path, segX } = geo;
    const yB = BLOCK0 - h * PPM; // centre de les politges mòbils
    const plateY = yB; // origen del grup del bloc
    attr(els.block, { transform: `translate(0 ${plateY})` });

    // posicions verticals de cada element
    const yOf = (e, end) => {
      switch (e) {
        case 'anchor-top': return CEIL_Y + 8;
        case 'top': return TOP_Y;
        case 'bottom': return yB;
        case 'anchor-bottom': return path.includes('bottom') ? yB + PLATE_GAP : yB + PLATE_GAP + 18;
        case 'hand-down': return 470;
        case 'hand-up': return 84;
        default: return 0;
      }
    };

    // construcció del recorregut de la corda
    let d = '';
    const segs = [];
    let length = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const x = segX(i);
      const y1 = yOf(path[i]);
      const y2 = yOf(path[i + 1]);
      if (i === 0) d += `M${x} ${y1}`;
      d += ` L${x} ${y2}`;
      segs.push({ i, x, y1, y2 });
      length += Math.abs(y2 - y1);
      const next = path[i + 1];
      if (next === 'top') { d += ` A${r} ${r} 0 0 1 ${x + 2 * r} ${y2}`; length += Math.PI * r; }
      if (next === 'bottom') { d += ` A${r} ${r} 0 0 0 ${x + 2 * r} ${y2}`; length += Math.PI * r; }
    }
    const last = segs[segs.length - 1];
    // tram després de la mà fins al rotlle de corda
    const handX = last.x;
    const handY = last.y2;
    if (!els.handUp) d += ` C${handX} ${handY + 60} ${handX + 40} ${GROUND_Y - 30} ${handX + 70} ${GROUND_Y - 10}`;
    else d += ` C${handX} ${handY - 30} ${handX + 50} ${handY - 30} ${handX + 70} ${handY - 10}`;
    els.rope.setAttribute('d', d);
    els.ropeMarks.setAttribute('d', d);
    ropeTotal.len = length;

    // rotlle: creix amb la corda recollida
    const pulled = result.n * h;
    const cr = 14 + Math.sqrt(pulled) * 8;
    if (!els.handUp) {
      attr(els.coil, { cx: handX + 80, cy: GROUND_Y - 8, rx: cr, ry: 6 });
      attr(els.coil2, { cx: handX + 80, cy: GROUND_Y - 14, rx: cr * 0.8, ry: 5 });
    } else {
      attr(els.coil, { cx: handX + 80, cy: handY - 10, rx: cr * 0.7, ry: 5 });
      attr(els.coil2, { cx: handX + 80, cy: handY - 15, rx: cr * 0.55, ry: 4 });
    }

    // politges: posició i rotació
    els.pulleyEls.forEach((pl) => {
      const y = pl.type === 'top' ? TOP_Y : yB;
      // corda que ha passat per la politja = escurçament dels trams sustentants anteriors
      let before = 0;
      for (let i = 0; i < pl.q; i++) if (result.segments[i].supporting) before++;
      const travel = before * h * PPM;
      const ang = ((pl.type === 'top' ? 1 : -1) * travel / r) * (180 / Math.PI);
      attr(pl.g, { transform: `translate(${pl.x} ${y})` });
      attr(pl.spokes, { transform: `rotate(${ang})` });
    });

    attr(els.hand, { transform: `translate(${handX + handDrag.offsetX} ${handY + handDrag.offset})` });

    // ramals sustentants
    els.strandG.replaceChildren();
    els.tensionArrows.forEach((a) => a.g.remove());
    els.tensionArrows.length = 0;
    if (p.showStrands) {
      let k = 0;
      result.segments.forEach((sg, i) => {
        const seg = segs[i];
        if (!sg.supporting) {
          els.strandG.append(s('line', { x1: seg.x, y1: seg.y1, x2: seg.x, y2: seg.y2, stroke: 'var(--text-3)', 'stroke-width': 9, opacity: 0.18, 'stroke-linecap': 'round' }));
          return;
        }
        k++;
        const yTop = Math.min(seg.y1, seg.y2), yBot = Math.max(seg.y1, seg.y2);
        els.strandG.append(s('line', { x1: seg.x, y1: yTop, x2: seg.x, y2: yBot, stroke: 'var(--c-effort)', 'stroke-width': 12, opacity: 0.28, 'stroke-linecap': 'round' }));
        const my = (yTop + yBot) / 2;
        const badge = s('g', { transform: `translate(${seg.x} ${my})` },
          s('circle', { r: 12, fill: 'var(--c-effort)' }),
          s('text', { y: 5, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 700, 'font-size': 14 }, String(k)));
        els.strandG.append(badge);
        const ta = arrow(els.arrowsG, 'effort');
        ta.set(seg.x, yBot - 6, seg.x, yBot - 6 - Math.max(20, 120 / result.n));
        els.tensionArrows.push(ta);
      });
    }

    // fletxes de força
    const k = 150 / Math.max(result.R, result.applied, 1);
    const lc = { x: els.loadX, y: yB + PLATE_GAP + 18 + LOAD_H / 2 };
    els.aLoad.show(p.showArrows);
    els.aLoad.set(lc.x, lc.y, lc.x, lc.y + Math.max(20, result.R * k));
    els.aEffort.show(p.showArrows);
    const fl = Math.max(18, result.applied * k);
    if (els.handUp) els.aEffort.set(handX + 34, handY, handX + 34, handY - fl);
    else els.aEffort.set(handX + 34, handY, handX + 34, handY + fl);
    els.lR.set(lc.x - els.loadW / 2 - 10, lc.y + 6, `R = ${fmt(result.R, 1)} N`);
    els.lF.set(handX + 48, els.handUp ? handY - fl / 2 : handY + fl / 2 + 6, `F = ${fmt(result.applied, 1)} N`);
    els.lTop.set(geo.ceilMin - 8, TOP_Y + 4, cfg.n === 1 ? 'Politja fixa' : 'Bloc superior (fix)');
    els.lBottom.set(geo.bottomMin - 10, yB + 4, path.includes('bottom') ? 'Bloc inferior (mòbil)' : '');
    const fixedAnchor = path[0] === 'anchor-top' ? 'Extrem fix (sostre)' : 'Extrem fix (bloc mòbil)';
    els.lFixed.set(geo.segX(0) - 10, path[0] === 'anchor-top' ? CEIL_Y + 30 : yB + PLATE_GAP + 2, cfg.n === 1 ? '' : fixedAnchor);
    // altura
    const yLoadBottom = yB + PLATE_GAP + 18 + LOAD_H;
    const xh = Math.min(geo.bottomMin, els.loadX - els.loadW / 2) - 34;
    attr(els.hLine, { x1: xh, y1: GROUND_Y, x2: xh, y2: yLoadBottom });
    els.hLine.style.display = h > 0.01 ? '' : 'none';
    els.lH.set(xh - 8, (GROUND_Y + yLoadBottom) / 2 + 4, h > 0.01 ? `h = ${fmt(h, 2)} m` : '');

    svg.classList.toggle('labels-off', !p.showLabels);
    desc.textContent = `${cfg.name}. ${result.n} ramals sustentants. Càrrega ${fmt(result.R, 1)} N, força ${fmt(result.F, 1)} N.`;
  }

  // ---------- Interacció amb la mà ----------
  const handDrag = { offset: 0, offsetX: 0, active: false, startY: 0, startH: 0 };
  function setupHandDrag() {
    const el = els.hand;
    el.addEventListener('pointerdown', (e) => {
      if (!p.interactive) return;
      handDrag.active = true;
      handDrag.startY = svgPoint(svg, e.clientX, e.clientY).y;
      handDrag.startH = h;
      animTarget = null;
      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      e.preventDefault();
    });
    el.addEventListener('pointermove', (e) => {
      if (!handDrag.active) return;
      const y = svgPoint(svg, e.clientX, e.clientY).y;
      let dy = (y - handDrag.startY) * (els.handUp ? -1 : 1); // estirar = allunyar-se de la politja
      if (!result.canLift) dy = Math.min(dy, 0) * 0 + Math.min(Math.max(dy, 0), 10);
      handDrag.offset = clamp(y - handDrag.startY, -90, 90);
      if (result.canLift) {
        const pulledM = dy / PPM;
        h = clamp(handDrag.startH + pulledM / result.n, 0, MAX_H);
      }
      compute();
      onChange?.({ ...p }, result);
    });
    const end = () => {
      handDrag.active = false; el.classList.remove('dragging');
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', (e) => {
      if (!p.interactive) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); api.lift(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!result.canLift) return;
        const sgn = (e.key === 'ArrowDown') !== els.handUp ? 1 : -1;
        h = clamp(h + sgn * 0.1 / result.n, 0, MAX_H);
        compute();
      }
    });
  }

  // ---------- Bucle ----------
  let shake = 0;
  const stop = loop((dt) => {
    if (!handDrag.active) handDrag.offset *= Math.max(0, 1 - dt * 10);
    if (animTarget != null) {
      if (!result.canLift && animTarget > h) {
        // no pot: petita sacsejada de la mà
        shake += dt;
        handDrag.offset = Math.sin(shake * 40) * 6 * Math.max(0, 1 - shake);
        if (shake > 1) { animTarget = null; shake = 0; }
      } else {
        const speed = 0.55 * speedFactor; // m/s de la càrrega
        const dh = animTarget - h;
        if (reducedMotion()) h = animTarget;
        else h += Math.sign(dh) * Math.min(Math.abs(dh), speed * dt);
        if (Math.abs(animTarget - h) < 1e-4) { h = animTarget; animTarget = null; onDone?.(); onDone = null; }
        compute();
        onChange?.({ ...p }, result);
      }
    }
    render();
  });

  let speedFactor = 1;
  let onDone = null;
  build();
  compute();
  render();

  const api = {
    svg,
    get params() { return { ...p }; },
    get result() { return result; },
    get height() { return h; },
    set(patch) {
      const prevCfg = p.config, prevMass = p.mass;
      p = { ...p, ...patch };
      p.mass = Math.max(0.1, p.mass);
      if (p.config !== prevCfg || p.mass !== prevMass) {
        if (p.config !== prevCfg) h = 0;
        build();
      }
      compute();
      render();
    },
    /** Puja la càrrega fins a l'altura objectiu (o la indicada). */
    lift(target = p.target, done) { shake = 0; animTarget = clamp(target, 0, MAX_H); onDone = done || null; },
    lower(done) { animTarget = 0; onDone = done || null; },
    setHeight(v) { h = clamp(v, 0, MAX_H); animTarget = null; compute(); render(); },
    setSpeed(f) { speedFactor = f; },
    destroy() { stop(); svg.remove(); },
  };
  return api;
}

export { weight };

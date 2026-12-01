/**
 * Motor físic de la palanca (barra rígida ideal, sense massa pròpia).
 *
 * Coordenades: posicions mesurades al llarg de la barra (m) des de l'extrem esquerre.
 * Convenció de moments: positiu = sentit antihorari (x cap a la dreta, y cap amunt).
 * Les càrregues són masses (kg) que pengen/recolzen sobre la barra: pes vertical cap avall.
 * La potència (força motriu) s'aplica formant un angle φ amb la barra (90° = perpendicular).
 */
import { G, weight, assertFinite, deg2rad } from './units.js';

export const EQ_TOL = 0.005; // tolerància relativa per considerar equilibri (0,5 %)

/** Classifica el gènere a partir de l'ordre dels tres elements. */
export function leverGenre(xFulcrum, xLoad, xEffort) {
  const between = (m, a, b) => (m > Math.min(a, b) && m < Math.max(a, b));
  if (between(xFulcrum, xLoad, xEffort)) return 1;
  if (between(xLoad, xFulcrum, xEffort)) return 2;
  if (between(xEffort, xFulcrum, xLoad)) return 3;
  return 0; // configuració degenerada (elements coincidents o al mateix costat)
}

/**
 * Força necessària per equilibrar (llei de la palanca): F · dF = R · dR.
 * @param {number} R resistència (N)
 * @param {number} dR braç de resistència (m) — distància al fulcre
 * @param {number} dF braç de potència (m)
 * @param {number} angleDeg angle entre la força i la barra (per defecte 90°)
 */
export function requiredEffort(R, dR, dF, angleDeg = 90) {
  [R, dR, dF, angleDeg].forEach((v) => assertFinite(v));
  if (R < 0) throw new RangeError('La resistència no pot ser negativa');
  const armF = Math.abs(dF) * Math.sin(deg2rad(angleDeg));
  if (armF < 1e-6) return Infinity; // força aplicada sobre el fulcre o paral·lela a la barra
  return (R * Math.abs(dR)) / armF;
}

export function mechanicalAdvantage(dR, dF) {
  if (Math.abs(dR) < 1e-9) return Infinity;
  return Math.abs(dF) / Math.abs(dR);
}

/**
 * Estudi estàtic complet d'una configuració.
 * @param {object} cfg
 *  - fulcrum: posició del fulcre (m)
 *  - loads: [{x, m}] càrregues (kg)
 *  - effort: {x, F, dir, angle}  dir = +1 (amunt) / -1 (avall); F en N.
 *    Si F és null es calcula la força d'equilibri (mode automàtic).
 */
export function analyzeLever(cfg, g = G) {
  const { fulcrum, loads, effort } = cfg;
  const angle = effort.angle ?? 90;
  const sinA = Math.sin(deg2rad(angle));
  // Moment total de les càrregues respecte al fulcre
  let tauLoads = 0;
  let totalW = 0;
  const loadInfo = loads.map((l) => {
    const W = weight(l.m, g);
    const d = l.x - fulcrum;
    const tau = -d * W; // pes cap avall
    tauLoads += tau;
    totalW += W;
    return { ...l, W, d, tau };
  });
  const dF = effort.x - fulcrum;
  const armF = dF * sinA; // braç efectiu (perpendicular)

  // Direcció que cal per compensar el moment de les càrregues
  let needDir = 0;
  let Freq = 0;
  if (Math.abs(tauLoads) > 1e-12) {
    if (Math.abs(armF) < 1e-9) {
      Freq = Infinity;
    } else {
      // dir · F · armF + tauLoads = 0  ->  dir·F = -tauLoads / armF
      const signed = -tauLoads / armF;
      needDir = Math.sign(signed);
      Freq = Math.abs(signed);
    }
  }

  const auto = effort.F == null;
  const F = auto ? Freq : effort.F;
  const dir = auto ? (needDir || effort.dir || 1) : effort.dir;
  const tauEffort = Number.isFinite(F) ? dir * F * armF : 0;
  const net = tauEffort + tauLoads;
  const sumLoads = loadInfo.reduce((a, l) => a + Math.abs(l.tau), 0);
  const scale = Math.max(Math.abs(tauEffort), sumLoads, 1e-9);

  let state;
  if (!Number.isFinite(F)) state = 'impossible';
  else if (Math.abs(net) <= EQ_TOL * scale) state = 'equilibri';
  else if (F === 0) state = 'desequilibri'; // només actuen les càrregues: gira cap al costat de més moment
  else if (Math.sign(tauEffort) !== 0 && Math.sign(tauEffort) === Math.sign(tauLoads)) state = 'contrari';
  else if (Math.sign(net) === Math.sign(-tauLoads)) state = 'aixeca';
  else state = 'no-aixeca';

  const mainLoad = loadInfo[0];
  return {
    genre: mainLoad ? leverGenre(fulcrum, mainLoad.x, effort.x) : 0,
    loads: loadInfo,
    totalW,
    tauLoads,
    tauEffort,
    net,
    F,
    Freq,
    needDir,
    dir,
    dF,
    armF,
    state,
    ma: mainLoad && loads.length === 1 && Number.isFinite(Freq) && Freq > 0 ? mainLoad.W / Freq : null,
  };
}

/**
 * Pas d'integració de la dinàmica de rotació (per a l'animació).
 * La barra gira al voltant del fulcre; el pes és vertical (moment ∝ cos θ) i la potència
 * es manté perpendicular a la barra. Topalls: els extrems no poden travessar el terra.
 * @returns {{theta:number, omega:number, blocked:boolean}}
 */
export function stepLever(state, cfg, dt, limits, g = G) {
  const { theta, omega } = state;
  const cos = Math.cos(theta);
  let tau = 0;
  let I = 0.5; // inèrcia mínima de la barra (kg·m²), només per estabilitat numèrica
  for (const l of cfg.loads) {
    const d = l.x - cfg.fulcrum;
    tau += -d * weight(l.m, g) * cos;
    I += l.m * d * d;
  }
  const e = cfg.effort;
  if (Number.isFinite(e.F)) {
    // Forces de direcció fixa respecte al terra: el braç efectiu de totes escala amb cos θ,
    // de manera que una palanca en equilibri ho està en qualsevol posició (model de llibre de text).
    tau += e.dir * e.F * (e.x - cfg.fulcrum) * Math.sin(deg2rad(e.angle ?? 90)) * cos;
  }
  const damping = 2.2 * Math.sqrt(I); // esmorteïment viscós per a una animació suau
  let alpha = (tau - damping * omega) / I;
  let w = omega + alpha * dt;
  let t = theta + w * dt;
  let blocked = false;
  if (t > limits.max) { t = limits.max; w = 0; blocked = true; }
  if (t < limits.min) { t = limits.min; w = 0; blocked = true; }
  return { theta: t, omega: w, blocked };
}

/** Límits angulars perquè cap extrem de la barra travessi el terra. */
export function leverLimits(barLength, fulcrum, height, maxFree = 0.45) {
  const left = fulcrum;          // longitud a l'esquerra del fulcre
  const right = barLength - fulcrum;
  // θ>0 (antihorari) fa baixar l'extrem esquerre
  const max = left > height ? Math.asin(height / left) : maxFree;
  const min = right > height ? -Math.asin(height / right) : -maxFree;
  return { min, max };
}

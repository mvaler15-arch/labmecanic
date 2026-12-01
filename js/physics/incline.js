/**
 * Motor físic del pla inclinat.
 * La força aplicada és paral·lela al pla (cap amunt del pendent).
 * Model de fregament de Coulomb: estàtic (μe) i cinètic (μc).
 */
import { G, weight, assertFinite, deg2rad, rad2deg } from './units.js';

/** Geometria coherent: retorna {L, h, angle, base} a partir de dues dades qualssevol. */
export function geometry({ L, h, angle }) {
  if (L != null && h != null) {
    assertFinite(L); assertFinite(h);
    if (L <= 0) throw new RangeError('La longitud ha de ser positiva');
    if (h < 0 || h >= L) throw new RangeError('L\'altura ha de ser menor que la longitud del pla');
    const a = Math.asin(h / L);
    return { L, h, angle: rad2deg(a), base: Math.sqrt(L * L - h * h) };
  }
  if (L != null && angle != null) {
    const a = deg2rad(angle);
    if (angle <= 0 || angle >= 90) throw new RangeError('Angle fora de rang');
    return { L, h: L * Math.sin(a), angle, base: L * Math.cos(a) };
  }
  if (h != null && angle != null) {
    const a = deg2rad(angle);
    if (angle <= 0 || angle >= 90) throw new RangeError('Angle fora de rang');
    const Lc = h / Math.sin(a);
    return { L: Lc, h, angle, base: Lc * Math.cos(a) };
  }
  throw new Error('Calen dues dades geomètriques');
}

/**
 * Forces i valors característics.
 * @param {object} p {mass, angle (°), L, muS, muK}
 */
export function inclineForces({ mass, angle, L = 1, muS = 0, muK = 0 }, g = G) {
  const P = weight(mass, g);
  const a = deg2rad(angle);
  const Ppar = P * Math.sin(a);
  const Pperp = P * Math.cos(a);
  const N = Pperp; // la força aplicada és paral·lela: no modifica la normal
  const h = L * Math.sin(a);
  const Fideal = Ppar;                 // pujar a velocitat constant, sense fregament
  const FupKinetic = Ppar + muK * N;   // pujar a velocitat constant, amb fregament
  const FstartUp = Ppar + muS * N;     // força per començar a moure'l cap amunt
  const FholdMin = Math.max(0, Ppar - muS * N); // mínima per evitar que llisqui avall
  return {
    P, Ppar, Pperp, N, h, L,
    Fideal,
    FupKinetic,
    FstartUp,
    FholdMin,
    maIdeal: h > 0 ? L / h : Infinity,
    workIdeal: P * h,                  // W = m·g·h
    workReal: FupKinetic * L,          // treball de la força aplicada amb fregament
    efficiency: FupKinetic > 0 ? (P * h) / (FupKinetic * L) : 1,
    selfLocking: Math.tan(a) <= muS,   // es queda quiet sense força aplicada
  };
}

/** Força ideal (sense fregament) amb la relació F = R · h / L */
export function inclineIdealForce(R, h, L) {
  if (L <= 0) throw new RangeError('La longitud ha de ser positiva');
  if (h < 0 || h > L) throw new RangeError('Geometria impossible');
  return (R * h) / L;
}

/**
 * Un pas de la dinàmica del bloc sobre el pla (s = posició al llarg del pla, v = velocitat).
 * Distingeix fregament estàtic i cinètic. Retorna també la força de fregament actual.
 */
export function stepIncline(st, p, F, dt, g = G) {
  const f = inclineForces(p, g);
  const m = p.mass;
  let { s, v } = st;
  const driving = F - f.Ppar; // força neta sense fregament (positiva = amunt)
  let friction = 0;
  let a;
  const VEPS = 1e-4;
  if (Math.abs(v) < VEPS) {
    // en repòs: el fregament estàtic s'oposa fins al seu màxim
    const maxStatic = p.muS * f.N;
    if (Math.abs(driving) <= maxStatic) {
      friction = -driving; a = 0; v = 0;
    } else {
      friction = -Math.sign(driving) * p.muK * f.N;
      a = (driving + friction) / m;
    }
  } else {
    friction = -Math.sign(v) * p.muK * f.N;
    a = (driving + friction) / m;
    // si el fregament faria canviar el sentit, s'atura
    const vNew = v + a * dt;
    if (Math.sign(vNew) !== Math.sign(v) && Math.abs(driving) <= p.muS * f.N) {
      return { s: s + v * dt * 0.5, v: 0, a: 0, friction: -driving, forces: f };
    }
  }
  v += a * dt;
  s += v * dt;
  return { s, v, a, friction, forces: f };
}

/**
 * Utilitats d'unitats i validació comunes al motor físic.
 * Tot el motor treballa internament en unitats del SI (m, kg, N, J, rad).
 */

export const G = 9.81; // m/s², valor predeterminat de la gravetat

/** Pes (N) a partir de la massa (kg): P = m · g */
export function weight(massKg, g = G) {
  assertFinite(massKg, 'massa');
  if (massKg < 0) throw new RangeError('La massa no pot ser negativa');
  return massKg * g;
}

export function massFromWeight(weightN, g = G) {
  assertFinite(weightN, 'pes');
  if (weightN < 0) throw new RangeError('El pes no pot ser negatiu');
  return weightN / g;
}

export const deg2rad = (d) => (d * Math.PI) / 180;
export const rad2deg = (r) => (r * 180) / Math.PI;

export function assertFinite(v, name = 'valor') {
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    throw new TypeError(`El ${name} ha de ser un nombre finit`);
  }
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Arrodoneix per a mostrar, amb coma decimal catalana. */
export function fmt(v, decimals = 2) {
  if (!Number.isFinite(v)) return '—';
  const r = Math.round(v * 10 ** decimals) / 10 ** decimals;
  return r.toLocaleString('ca-ES', { maximumFractionDigits: decimals, minimumFractionDigits: 0 });
}

/** Comparació amb tolerància relativa. */
export function approxEqual(a, b, relTol = 1e-9, absTol = 1e-9) {
  return Math.abs(a - b) <= Math.max(absTol, relTol * Math.max(Math.abs(a), Math.abs(b)));
}

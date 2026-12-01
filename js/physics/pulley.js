/**
 * Motor físic de politges i polispasts.
 *
 * Una configuració es descriu pel recorregut real de la corda: una seqüència d'elements
 * (ancoratge, politges del bloc superior o inferior, mà). El nombre de ramals sustentants
 * es determina a partir d'aquest recorregut (trams que uneixen el bloc mòbil amb un punt
 * superior), MAI a partir del nombre total de politges.
 */
import { G, weight, assertFinite } from './units.js';

/**
 * Tipus d'element de la corda:
 *  'anchor-top'    ancoratge al sostre / bloc fix
 *  'anchor-bottom' ancoratge al bloc mòbil (o ganxo de la càrrega)
 *  'top'           politja fixa (bloc superior)
 *  'bottom'        politja mòbil (bloc inferior)
 *  'hand-down'     extrem lliure, s'estira cap avall
 *  'hand-up'       extrem lliure, s'estira cap amunt
 */
const IS_BOTTOM = new Set(['anchor-bottom', 'bottom']);
const IS_ABOVE = new Set(['anchor-top', 'top', 'hand-up']);

/** Configuracions físicament correctes (disposició clàssica de polispast). */
export const PULLEY_CONFIGS = [
  {
    id: 'fixa', name: 'Politja fixa', n: 1,
    path: ['anchor-bottom', 'top', 'hand-down'],
    desc: 'Canvia la direcció de la força, però no en redueix el valor.',
  },
  {
    id: 'mobil', name: 'Politja mòbil', n: 2,
    path: ['anchor-top', 'bottom', 'hand-up'],
    desc: 'La politja puja amb la càrrega. Dos ramals la sostenen.',
  },
  {
    id: 'mobil-fixa', name: 'Mòbil + fixa', n: 2,
    path: ['anchor-top', 'bottom', 'top', 'hand-down'],
    desc: 'La politja fixa només canvia la direcció: continua havent-hi 2 ramals sustentants.',
  },
  {
    id: 'polispast-3', name: 'Polispast de 3 ramals', n: 3,
    path: ['anchor-bottom', 'top', 'bottom', 'top', 'hand-down'],
    desc: 'La corda s\'ancora al bloc mòbil: 3 ramals el sostenen.',
  },
  {
    id: 'polispast-4', name: 'Polispast de 4 ramals', n: 4,
    path: ['anchor-top', 'bottom', 'top', 'bottom', 'top', 'hand-down'],
    desc: 'Dues politges fixes i dues de mòbils. 4 ramals sustentants.',
  },
  {
    id: 'polispast-5', name: 'Polispast de 5 ramals', n: 5,
    path: ['anchor-bottom', 'top', 'bottom', 'top', 'bottom', 'top', 'hand-down'],
    desc: 'Tres politges fixes i dues de mòbils, amb la corda ancorada a baix.',
  },
  {
    id: 'polispast-6', name: 'Polispast de 6 ramals', n: 6,
    path: ['anchor-top', 'bottom', 'top', 'bottom', 'top', 'bottom', 'top', 'hand-down'],
    desc: 'Tres politges fixes i tres de mòbils. 6 ramals sustentants.',
  },
];

/** Valida un recorregut i retorna la llista de trams (ramals). */
export function analyzePath(path) {
  const errors = [];
  if (!Array.isArray(path) || path.length < 2) errors.push('La corda no té recorregut.');
  const first = path[0];
  const last = path[path.length - 1];
  if (!['anchor-top', 'anchor-bottom'].includes(first)) errors.push('La corda no està ancorada.');
  if (!['hand-down', 'hand-up'].includes(last)) errors.push('La corda no té un extrem lliure per estirar.');
  const hasBottom = path.some((p) => IS_BOTTOM.has(p));
  if (!hasBottom) errors.push('La càrrega no està connectada.');
  for (let i = 1; i < path.length - 1; i++) {
    if (!['top', 'bottom'].includes(path[i])) errors.push('Element intermedi no vàlid.');
  }
  // Dues politges consecutives del mateix bloc no poden tenir un tram vertical entre elles
  for (let i = 1; i < path.length - 2; i++) {
    if (path[i] === path[i + 1]) errors.push('Dues politges del mateix bloc seguides: aquest tram no és possible.');
  }
  const segments = [];
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    const supporting = (IS_BOTTOM.has(a) && IS_ABOVE.has(b)) || (IS_BOTTOM.has(b) && IS_ABOVE.has(a));
    segments.push({ index: i, from: a, to: b, supporting });
  }
  const n = segments.filter((s) => s.supporting).length;
  if (hasBottom && n === 0) errors.push('La configuració no permet elevar la càrrega.');
  return { valid: errors.length === 0, errors, segments, n };
}

/**
 * Càlcul d'un sistema de politges.
 * @param {object} p
 *  - path: recorregut de la corda
 *  - mass: massa de la càrrega (kg)
 *  - h: altura a elevar (m)
 *  - efficiency: rendiment global (0–1], 1 = ideal
 */
export function solvePulley({ path, mass, h = 1, efficiency = 1 }, g = G) {
  assertFinite(mass, 'massa');
  assertFinite(h, 'altura');
  if (efficiency <= 0 || efficiency > 1) throw new RangeError('El rendiment ha d\'estar entre 0 i 1');
  const a = analyzePath(path);
  const R = weight(mass, g);
  if (!a.valid) return { ...a, R, F: null };
  const Fideal = R / a.n;
  const F = Fideal / efficiency;
  const rope = a.n * h; // corda recollida
  return {
    ...a,
    R,
    F,
    Fideal,
    rope,
    h,
    maIdeal: a.n,
    maReal: R / F,
    workOut: R * h,
    workIn: F * rope,
    efficiency,
  };
}

/** Força necessària en un sistema ideal amb n ramals sustentants. */
export function pulleyForce(R, n) {
  if (!Number.isInteger(n) || n < 1) throw new RangeError('Nombre de ramals no vàlid');
  if (R < 0) throw new RangeError('La càrrega no pot ser negativa');
  return R / n;
}

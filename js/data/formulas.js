/**
 * Formulari. Les fórmules de producte es descriuen com a igualtats de productes
 * (lhs: factors de l'esquerra, rhs: factors de la dreta), i així es poden aïllar automàticament.
 */
export const FORMULAS = [
  {
    id: 'pes', title: 'Pes d\'un cos', show: 'P = m · g', module: 'Totes',
    lhs: ['P'], rhs: ['m', 'g'],
    vars: { P: ['Pes', 'N'], m: ['Massa', 'kg'], g: ['Acceleració de la gravetat', 'm/s²', 9.81] },
    cond: 'A la superfície de la Terra, g ≈ 9,81 m/s². La massa no canvia; el pes depèn de g.',
    example: 'Una caixa de 20 kg pesa P = 20 · 9,81 = 196,2 N.',
    fig: 'weight', level: 'visual',
  },
  {
    id: 'palanca', title: 'Llei de la palanca', show: 'F · dF = R · dR', module: 'Palanques',
    lhs: ['F', 'dF'], rhs: ['R', 'dR'],
    vars: { F: ['Potència (força aplicada)', 'N'], dF: ['Braç de potència', 'm'], R: ['Resistència', 'N'], dR: ['Braç de resistència', 'm'] },
    cond: 'Palanca en equilibri, barra rígida i forces perpendiculars a la barra. Els braços es mesuren des del fulcre.',
    example: 'R = 100 N a 0,5 m del fulcre i dF = 2 m → F = 100 · 0,5 / 2 = 25 N.',
    fig: 'lever', level: 'eso',
  },
  {
    id: 'avantatge', title: 'Avantatge mecànic', show: 'i = R / F', module: 'Totes',
    lhs: ['i', 'F'], rhs: ['R'],
    vars: { i: ['Avantatge mecànic', '—'], R: ['Força resistent', 'N'], F: ['Força motriu', 'N'] },
    cond: 'i > 1: la màquina multiplica la força. i = 1: la força no varia. i < 1: la força es redueix (però es guanya velocitat o precisió).',
    example: 'Amb una força de 350 N vencem 700 N → i = 700 / 350 = 2.',
    fig: 'lever', level: 'eso',
  },
  {
    id: 'politges', title: 'Polispast', show: 'F · 2 · n = R', module: 'Politges',
    lhs: ['F', 'dos', 'n'], rhs: ['R'],
    vars: { F: ['Força motriu', 'N'], n: ['Nombre de politges mòbils', '—'], R: ['Força resistent', 'N'], dos: ['', '', 2] },
    cond: 'Polispast ideal, sense fregament. n és el nombre de politges MÒBILS. Amb una sola politja fixa, F = R. L\'avantatge mecànic és i = 2 · n.',
    example: 'Cos de 120 N amb 3 politges mòbils → F = 120 / 6 = 20 N.',
    fig: 'pulley', level: 'eso',
  },
  {
    id: 'corda', title: 'Corda que cal estirar', show: 'd₁ = d₂ · 2 · n', module: 'Politges',
    lhs: ['d1'], rhs: ['d2', 'dos', 'n'],
    vars: { d1: ['Corda estirada', 'm'], d2: ['Altura que puja la càrrega', 'm'], n: ['Politges mòbils', '—'], dos: ['', '', 2] },
    cond: 'Si la força es divideix entre 2 · n, la corda que cal estirar es multiplica per 2 · n.',
    example: '3 politges mòbils per pujar 12 m → d₁ = 12 · 2 · 3 = 72 m.',
    fig: 'pulley', level: 'eso',
  },
  {
    id: 'torn', title: 'El torn', show: 'F · l = R · r', module: 'Roda',
    lhs: ['F', 'lm'], rhs: ['R', 'r'],
    vars: { F: ['Força motriu', 'N'], lm: ['Longitud de la maneta', 'm'], R: ['Força resistent', 'N'], r: ['Radi del cilindre', 'm'] },
    cond: 'Les dues distàncies en la mateixa unitat. Compte: a la fórmula hi va el RADI, no el diàmetre.',
    example: 'r = 10 cm, l = 40 cm, R = 50 N → F = 50 · 10 / 40 = 12,5 N.',
    fig: 'work', level: 'eso',
  },
  {
    id: 'pla', title: 'La rampa (pla inclinat)', show: 'F · l = R · h', module: 'Pla inclinat',
    lhs: ['F', 'lr'], rhs: ['R', 'h'],
    vars: { F: ['Força motriu (paral·lela a la rampa)', 'N'], lr: ['Longitud de la rampa', 'm'], R: ['Força resistent (pes)', 'N'], h: ['Altura', 'm'] },
    cond: 'Sense fregament i amb la força paral·lela a la rampa. Com més llarga és la rampa, menys força cal.',
    example: 'R = 700 N, h = 2 m, l = 5 m → F = 700 · 2 / 5 = 280 N.',
    fig: 'incline', level: 'eso',
  },
  {
    id: 'pla-angle', title: 'Pla inclinat amb l\'angle', show: 'F = m · g · sin α', module: 'Pla inclinat',
    special: 'sin',
    vars: { F: ['Força paral·lela al pla', 'N'], P: ['Pes (m · g)', 'N'], a: ['Inclinació α', '°'] },
    cond: 'Sense fregament, a velocitat constant. Equivalent a l\'anterior, perquè sin α = h / L.',
    example: 'Rampa de 30° i càrrega de 100 N → F = 100 · sin 30° = 50 N.',
    fig: 'incline', level: 'avancat',
  },
  {
    id: 'treball', title: 'Treball mecànic', show: 'W = F · d', module: 'Totes',
    lhs: ['W'], rhs: ['F', 'd'],
    vars: { W: ['Treball', 'J'], F: ['Força (en la direcció del moviment)', 'N'], d: ['Distància recorreguda', 'm'] },
    cond: 'Força constant i paral·lela al desplaçament. Per elevar una càrrega: W = m · g · h.',
    example: 'Pujar 100 N a 1 m: W = 100 · 1 = 100 J, amb rampa o sense.',
    fig: 'work', level: 'eso',
  },
  {
    id: 'potencia', title: 'Potència', show: 'P = W / t', module: 'Totes',
    lhs: ['Pw', 't'], rhs: ['W'],
    vars: { Pw: ['Potència', 'W'], W: ['Treball', 'J'], t: ['Temps', 's'] },
    cond: 'El temps sempre en segons. Una màquina més potent fa el mateix treball en menys temps.',
    example: 'Un motor fa 600 J en 15 s → P = 600 / 15 = 40 W.',
    fig: 'work', level: 'eso',
  },
  {
    id: 'rendiment', title: 'Rendiment', show: 'η = Wu / Wc · 100', module: 'Totes',
    lhs: ['eta', 'Wf'], rhs: ['Wu', 'cent'],
    vars: { eta: ['Rendiment', '%'], Wu: ['Treball útil', 'J'], Wf: ['Treball consumit (Wc)', 'J'], cent: ['', '', 100] },
    cond: 'En una màquina real η < 100 %, perquè part del treball es perd per fregament (calor).',
    example: 'Fem 125 J per pujar una càrrega que guanya 100 J → η = 100 / 125 · 100 = 80 %.',
    fig: 'work', level: 'eso',
  },
];

/** Aïlla la incògnita x en una igualtat de productes. */
export function solveProduct(f, unknown, values) {
  const inL = f.lhs.includes(unknown);
  const same = (inL ? f.lhs : f.rhs).filter((v) => v !== unknown);
  const other = inL ? f.rhs : f.lhs;
  const val = (k) => (f.vars[k][2] != null ? f.vars[k][2] : values[k]);
  const num = other.reduce((a, k) => a * val(k), 1);
  const den = same.reduce((a, k) => a * val(k), 1);
  if (!Number.isFinite(num) || !Number.isFinite(den)) return { error: 'Falten dades.' };
  if (Math.abs(den) < 1e-12) return { error: 'Divisió entre zero: revisa les dades.' };
  const x = num / den;
  if (x < 0) return { error: 'El resultat és negatiu: revisa les dades.' };
  return { value: x, numSyms: other, denSyms: same };
}

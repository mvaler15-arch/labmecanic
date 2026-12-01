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
    id: 'am-palanca', title: 'Avantatge mecànic d\'una palanca', show: 'AM = R / F = dF / dR', module: 'Palanques',
    lhs: ['AM', 'dR'], rhs: ['dF'],
    vars: { AM: ['Avantatge mecànic', '—'], dF: ['Braç de potència', 'm'], dR: ['Braç de resistència', 'm'] },
    cond: 'AM > 1: estalviem força (2n gènere, alguns de 1r). AM < 1: guanyem velocitat i recorregut (3r gènere).',
    example: 'dF = 2 m i dR = 0,5 m → AM = 4: la força és 4 vegades més petita que la resistència.',
    fig: 'lever', level: 'eso',
  },
  {
    id: 'politges', title: 'Politges i polispasts (ideal)', show: 'F = R / n', module: 'Politges',
    lhs: ['F', 'n'], rhs: ['R'],
    vars: { F: ['Força aplicada', 'N'], R: ['Resistència (pes de la càrrega)', 'N'], n: ['Ramals que sostenen el bloc mòbil', '—'] },
    cond: 'Sense fregament ni pes de les politges. n és el nombre de ramals sustentants, no el nombre de politges. Politja fixa: n = 1.',
    example: 'Polispast de 4 ramals amb 100 N → F = 100 / 4 = 25 N.',
    fig: 'pulley', level: 'eso',
  },
  {
    id: 'corda', title: 'Corda recollida', show: 's = n · h', module: 'Politges',
    lhs: ['s'], rhs: ['n', 'h'],
    vars: { s: ['Corda que cal estirar', 'm'], n: ['Ramals sustentants', '—'], h: ['Altura que puja la càrrega', 'm'] },
    cond: 'Corda inextensible. Si la força es divideix per n, la distància es multiplica per n.',
    example: 'Politja mòbil (n = 2) per pujar 3 m → cal estirar 6 m de corda.',
    fig: 'pulley', level: 'eso',
  },
  {
    id: 'pla', title: 'Pla inclinat (ideal)', show: 'F · L = R · h', module: 'Pla inclinat',
    lhs: ['F', 'L'], rhs: ['R', 'h'],
    vars: { F: ['Força paral·lela al pla', 'N'], L: ['Longitud del pla', 'm'], R: ['Resistència (pes)', 'N'], h: ['Altura', 'm'] },
    cond: 'Sense fregament, força paral·lela al pla i velocitat constant.',
    example: 'L = 5 m, h = 1 m i R = 100 N → F = 100 · 1 / 5 = 20 N.',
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
    id: 'rendiment', title: 'Rendiment', show: 'η = W útil / W fet · 100', module: 'Totes',
    lhs: ['eta', 'Wf'], rhs: ['Wu', 'cent'],
    vars: { eta: ['Rendiment', '%'], Wu: ['Treball útil', 'J'], Wf: ['Treball fet (motor)', 'J'], cent: ['', '', 100] },
    cond: 'En una màquina real η < 100 %, perquè part del treball es perd per fregament (calor).',
    example: 'Fem 125 J per pujar una càrrega que guanya 100 J → η = 100 / 125 · 100 = 80 %.',
    fig: 'work', level: 'avancat',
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

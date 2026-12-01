/**
 * Banc d'activitats (40). Notació del dossier de l'alumnat:
 *  - Palanca: F · dF = R · dR          - Avantatge mecànic: i = R / F
 *  - Politja fixa: F = R; d₁ = d₂        - Polispast: F · 2 · n = R; d₁ = d₂ · 2 · n (n = politges mòbils)
 *  - Torn: F · l = R · r                 - Rampa: F · l = R · h
 *  - Caragol: F · 2π · l = R · p         - Treball W = F · d; potència P = W / t; rendiment η = Wu / Wc · 100
 * Les solucions es CALCULEN amb codi perquè siguin sempre coherents amb l'enunciat.
 * level: 1 = bàsic, 2 = mitjà, 3 = avançat
 */
import { fmt } from '../physics/units.js';

const g = 9.81;
const N = (v, d = 2) => fmt(v, d);
const P = (m) => m * g;

export const TOPICS = {
  treball: 'Treball, potència i rendiment',
  palanques: 'La palanca',
  politges: 'Politja i polispast',
  torn: 'El torn i el caragol',
  pla: 'El pla inclinat',
  compostes: 'Màquines compostes',
  classifica: 'Classifica i identifica',
};

export const LEVELS = { 1: 'Bàsic', 2: 'Mitjà', 3: 'Avançat' };

const commons = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=480`;
const commonsPage = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;
const img = (name, file, cat, why) => ({ name, src: commons(file), page: commonsPage(file), cat, why });

export const ACTIVITIES = [
  // =============================================================== TREBALL, POTÈNCIA I RENDIMENT
  {
    id: 't01', topic: 'treball', level: 1, title: 'La grua de l\'obra',
    text: 'Una grua aixeca un palet de maons que pesa <b>1.200 N</b> des del terra fins a la tercera planta d\'un edifici, a <b>15 m</b> d\'altura. Quin treball fa la grua?',
    ask: [{ label: 'Treball (W)', unit: 'J' }],
    solve: () => ({ ans: [1200 * 15], steps: ['W = F · d = 1.200 · 15'] }),
  },
  {
    id: 't02', topic: 'treball', level: 2, title: 'La nevera nova',
    text: 'Un muntacàrregues puja una nevera de <b>65 kg</b> fins a un quart pis, que és a <b>12 m</b> d\'altura. Tarda <b>20 s</b>. Calcula el treball útil que fa i la seva potència útil.',
    ask: [{ label: 'Treball (W)', unit: 'J' }, { label: 'Potència (P)', unit: 'W' }],
    solve: () => {
      const W = P(65) * 12;
      return { ans: [W, W / 20], steps: ['F = m · g', 'W = F · d', 'P = W / t'], mistakes: [[65 * 12, 'Has fet servir la massa. Primer calcula la força (el pes): F = m · g.']] };
    },
  },
  {
    id: 't03', topic: 'treball', level: 2, title: 'La cinta transportadora',
    text: 'El motor d\'una cinta transportadora consumeix una potència elèctrica de <b>2.500 W</b>, però només <b>2.000 W</b> es fan servir per moure les caixes. La resta es perd en forma de calor i soroll. Calcula el rendiment del motor i la potència perduda.',
    ask: [{ label: 'Rendiment (η)', unit: '%' }, { label: 'Potència perduda', unit: 'W' }],
    solve: () => ({ ans: [80, 500], steps: ['η = Pu / Pc · 100', 'Pc = Pu + Pp'], mistakes: [[125, 'El rendiment no pot superar el 100 %: la potència útil va al numerador.']] }),
  },
  {
    id: 't04', topic: 'treball', level: 2, title: 'El patinet elèctric',
    text: 'En un trajecte, un patinet elèctric consumeix <b>18.000 J</b> d\'energia de la bateria. El seu rendiment és del <b>75 %</b>. Quin treball útil fa el patinet? Quanta energia es perd?',
    ask: [{ label: 'Treball útil (Wu)', unit: 'J' }, { label: 'Energia perduda', unit: 'J' }],
    solve: () => ({ ans: [18000 * 0.75, 18000 * 0.25], steps: ['Wu = η · Wc / 100', 'Wp = Wc − Wu'] }),
  },
  {
    id: 't05', topic: 'treball', level: 3, title: 'Omplir el dipòsit',
    text: 'Una bomba puja <b>500 litres</b> d\'aigua fins a un dipòsit situat a <b>6 m</b> d\'altura en <b>2 minuts</b>. La bomba consumeix <b>400 W</b>. Calcula el treball útil, la potència útil i el rendiment de la bomba. <i>(1 litre d\'aigua té una massa d\'1 kg.)</i>',
    ask: [{ label: 'Treball útil', unit: 'J' }, { label: 'Potència útil', unit: 'W' }, { label: 'Rendiment', unit: '%' }],
    solve: () => {
      const W = P(500) * 6, Pu = W / 120;
      return { ans: [W, Pu, (Pu / 400) * 100], steps: ['F = m · g', 'W = F · d', 't en segons', 'P = W / t', 'η = Pu / Pc · 100'], mistakes: [[W / 2, 'Revisa les unitats: el temps ha d\'estar en segons (2 min = 120 s).']] };
    },
  },
  {
    id: 't06', topic: 'treball', level: 3, title: 'L\'ascensor ple',
    text: 'El motor d\'un ascensor consumeix <b>6.000 W</b> i té un rendiment del <b>70 %</b>. Hi pugen <b>8 persones de 75 kg</b> cadascuna fins a <b>20 m</b> d\'altura (no tinguis en compte la massa de la cabina). Quant de temps tarda?',
    ask: [{ label: 'Temps', unit: 's' }],
    solve: () => {
      const W = P(600) * 20, Pu = 6000 * 0.7;
      return { ans: [W / Pu], steps: ['Massa total i força', 'W = F · d', 'Pu = η · Pc / 100', 't = W / Pu'], mistakes: [[W / 6000, 'Has fet servir la potència consumida. Només el 70 % es converteix en treball útil.']] };
    },
  },
  {
    id: 't07', topic: 'treball', level: 3, title: 'L\'Anna i el Bernat',
    text: 'L\'Anna i el Bernat han de pujar cadascú una caixa de <b>40 kg</b> a la caixa d\'un camió, a <b>1,2 m</b> d\'altura. L\'Anna l\'aixeca directament i tarda <b>3 s</b>. El Bernat l\'empeny per una rampa de <b>4 m</b> i tarda <b>10 s</b>. Calcula la força que fa cadascú i la potència que desenvolupa cadascú. Qui fa més treball?',
    ask: [{ label: 'Força de l\'Anna', unit: 'N' }, { label: 'Força del Bernat', unit: 'N' }, { label: 'Potència de l\'Anna', unit: 'W' }, { label: 'Potència del Bernat', unit: 'W' }],
    solve: () => {
      const R = P(40), W = R * 1.2;
      return { ans: [R, (R * 1.2) / 4, W / 3, W / 10], steps: ['Anna: F = R', 'Bernat: F · l = R · h', 'Tots dos fan el mateix treball, W = R · h', 'P = W / t'] };
    },
  },
  {
    id: 't08', topic: 'treball', level: 1, title: 'Avantatge mecànic',
    text: 'Amb una màquina simple, la Júlia és capaç de vèncer una resistència de <b>300 N</b> fent una força de només <b>75 N</b>. Calcula l\'avantatge mecànic. La màquina multiplica o redueix la força?',
    ask: [{ label: 'Avantatge mecànic (i)', unit: '' }],
    solve: () => ({ ans: [4], steps: ['i = R / F'], mistakes: [[0.25, 'L\'avantatge mecànic és i = R / F (resistència entre força), no al revés.']] }),
  },
  // =============================================================== PALANCA
  {
    id: 'p01', topic: 'palanques', level: 1, title: 'El balancí',
    text: 'La Laia (<b>32 kg</b>) seu en un balancí a <b>1,5 m</b> del centre. El seu germà gran pesa <b>48 kg</b>. A quina distància del centre s\'ha d\'asseure ell, a l\'altre costat, perquè el balancí quedi equilibrat?',
    ask: [{ label: 'Distància', unit: 'm' }],
    solve: () => ({ ans: [(32 * 1.5) / 48], steps: ['F · dF = R · dR (com que les dues forces són pesos, g se simplifica)'], mistakes: [[(48 * 1.5) / 32, 'Has posat les masses al revés: la persona que pesa més ha d\'estar més a prop del centre.']] }),
  },
  {
    id: 'p02', topic: 'palanques', level: 1, title: 'Moure una pedra',
    fig: { type: 'lever', fulcrum: 0.16, names: { fulcrum: 'Fulcre' }, loads: [{ x: 0.02, label: 'R = 600 N' }], effort: { x: 1, dir: 'down', label: 'F = ?' }, dims: [{ from: 0.02, to: 0.16, label: '20 cm' }, { from: 0.16, to: 1, label: '1,2 m', row: 1 }] },
    text: 'Fem servir una barra com a palanca per aixecar una pedra que fa una resistència de <b>600 N</b>. Observa l\'esquema: calcula la força que cal fer i l\'avantatge mecànic.',
    ask: [{ label: 'Força (F)', unit: 'N' }, { label: 'Avantatge mecànic (i)', unit: '' }],
    solve: () => ({ ans: [(600 * 0.2) / 1.2, 6], steps: ['Les distàncies en la mateixa unitat', 'F · dF = R · dR', 'i = R / F'], mistakes: [[(600 * 20) / 1.2, 'Les dues distàncies han d\'estar en la mateixa unitat (20 cm = 0,2 m).']] }),
  },
  {
    id: 'p03', topic: 'palanques', level: 2, title: 'Quanta terra cap al carretó?',
    text: 'Un carretó fa <b>1,5 m</b> des de l\'eix de la roda fins als mànecs. La terra que hi carreguem queda centrada a <b>40 cm</b> de la roda. Si en Pau pot fer com a màxim <b>300 N</b> cap amunt, quina resistència màxima pot aixecar? Quants quilograms de terra són?',
    ask: [{ label: 'Resistència màxima (R)', unit: 'N' }, { label: 'Massa de terra', unit: 'kg' }],
    solve: () => { const R = (300 * 150) / 40; return { ans: [R, R / g], steps: ['Palanca de 2n gènere: dF = 1,5 m, dR = 0,4 m', 'R = F · dF / dR', 'm = R / g'] }; },
  },
  {
    id: 'p04', topic: 'palanques', level: 2, title: 'La pota de cabra',
    text: 'Una pota de cabra fa <b>80 cm</b> de llarg. Per arrencar un clau, la recolzem sobre la fusta en un punt que queda a <b>6 cm</b> de l\'extrem on hi ha el clau. Empenyem l\'altre extrem amb una força de <b>45 N</b>. Quina força fa la pota de cabra sobre el clau?',
    ask: [{ label: 'Força sobre el clau (R)', unit: 'N' }],
    solve: () => ({ ans: [(45 * 74) / 6], steps: ['dR = 6 cm; dF = 80 − 6 = 74 cm', 'R = F · dF / dR'], mistakes: [[(45 * 80) / 6, 'El braç de potència es mesura des del fulcre: 80 − 6 = 74 cm, no 80 cm.']] }),
  },
  {
    id: 'p05', topic: 'palanques', level: 2, title: 'Les pinces de cuina',
    fig: { type: 'lever', fulcrum: 0.02, names: { fulcrum: 'Unió' }, loads: [{ x: 1, label: 'R = ?', box: false }], effort: { x: 0.35, dir: 'down', label: '15 N' }, dims: [{ from: 0.02, to: 0.35, label: '8 cm' }, { from: 0.02, to: 1, label: '24 cm', row: 1 }] },
    text: 'Unes pinces de cuina fan <b>24 cm</b>. Les premem amb una força de <b>15 N</b> a <b>8 cm</b> de la unió. Quina força fan les puntes sobre l\'aliment? Calcula l\'avantatge mecànic. Per què creus que les pinces es fan així?',
    ask: [{ label: 'Força a la punta (R)', unit: 'N' }, { label: 'Avantatge mecànic (i)', unit: '' }],
    solve: () => ({ ans: [(15 * 8) / 24, 5 / 15], steps: ['Palanca de 3r gènere: dF = 8 cm, dR = 24 cm', 'R = F · dF / dR', 'i = R / F (< 1: no multiplica la força, però guanya precisió)'], mistakes: [[(15 * 24) / 8, 'Revisa els braços: la punta (resistència) és més lluny de la unió que els dits.']] }),
  },
  {
    id: 'p06', topic: 'palanques', level: 2, title: 'Una palanca de segon gènere',
    text: 'Tenim una barra d\'<b>1,8 m</b> amb el fulcre en un extrem. Hi pengem una càrrega de <b>90 kg</b> a <b>30 cm</b> del fulcre i aixequem la barra estirant cap amunt des de l\'altre extrem. Quina força cal fer? Quin és l\'avantatge mecànic?',
    ask: [{ label: 'Força (F)', unit: 'N' }, { label: 'Avantatge mecànic (i)', unit: '' }],
    solve: () => { const R = P(90); return { ans: [(R * 0.3) / 1.8, 6], steps: ['R = m · g', 'F · dF = R · dR', 'i = R / F'] }; },
  },
  {
    id: 'p07', topic: 'palanques', level: 3, title: 'Tres al balancí',
    fig: { type: 'lever', fulcrum: 0.5, names: { fulcrum: 'Centre' }, loads: [{ x: 0.13, label: '40 kg' }, { x: 0.26, label: '25 kg' }, { x: 0.86, label: '50 kg' }], dims: [{ from: 0.13, to: 0.5, label: '1,5 m' }, { from: 0.5, to: 0.86, label: 'd = ?' }, { from: 0.26, to: 0.5, label: '1 m', row: 1 }] },
    text: 'En un costat d\'un balancí hi ha dos germans: un de <b>40 kg</b> a <b>1,5 m</b> del centre i l\'altre de <b>25 kg</b> a <b>1 m</b>. A l\'altre costat s\'asseu el seu cosí, de <b>50 kg</b>. A quina distància del centre s\'ha de col·locar perquè hi hagi equilibri? <i>Pista: els efectes de les dues persones d\'un mateix costat se sumen.</i>',
    ask: [{ label: 'Distància', unit: 'm' }],
    solve: () => ({ ans: [(40 * 1.5 + 25 * 1) / 50], steps: ['Suma dels productes d\'un costat = producte de l\'altre costat'] }),
  },
  {
    id: 'p08', topic: 'palanques', level: 3, title: 'On poso el fulcre?',
    text: 'Volem aixecar un bloc de <b>150 kg</b> amb una barra de <b>2,4 m</b>, com una palanca de 1r gènere: el bloc és en un extrem i nosaltres empenyem a l\'altre. Si podem fer com a màxim <b>400 N</b>, a quina distància màxima del bloc podem posar el fulcre? <i>Pista: si el fulcre és a x metres del bloc, quant mesura el braç de potència?</i>',
    ask: [{ label: 'Distància fulcre–bloc', unit: 'm' }],
    solve: () => { const R = P(150); return { ans: [(400 * 2.4) / (R + 400)], steps: ['dR = x; dF = 2,4 − x', 'R · x = F · (2,4 − x)', 'Aïlla x'] }; },
  },
  {
    id: 'p09', topic: 'palanques', level: 3, title: 'El trencanous',
    text: 'Els mànecs d\'un trencanous fan <b>15 cm</b> des de l\'articulació. Una nou es trenca quan rep una força de <b>250 N</b>. (a) Si posem la nou a <b>3 cm</b> de l\'articulació, quina força mínima hem de fer als extrems dels mànecs? (b) En Marc només pot fer <b>40 N</b>: a quina distància màxima de l\'articulació ha de posar la nou?',
    ask: [{ label: '(a) Força mínima', unit: 'N' }, { label: '(b) Distància màxima', unit: 'cm' }],
    solve: () => ({ ans: [(250 * 3) / 15, (40 * 15) / 250], steps: ['Palanca de 2n gènere', 'F · dF = R · dR'] }),
  },
  // =============================================================== POLITJA I POLISPAST
  {
    id: 'q01', topic: 'politges', level: 1, title: 'La politja del pou',
    text: 'Pugem una galleda d\'aigua de <b>12 kg</b> des del fons d\'un pou de <b>9 m</b> amb una politja fixa. Quina força hem de fer? Quants metres de corda hem d\'estirar?',
    ask: [{ label: 'Força (F)', unit: 'N' }, { label: 'Corda (d₁)', unit: 'm' }],
    solve: () => ({ ans: [P(12), 9], steps: ['Politja fixa: F = R', 'd₁ = d₂'] }),
  },
  {
    id: 'q02', topic: 'politges', level: 1, title: 'Polispast de dues politges mòbils',
    fig: { type: 'pulley', config: 'polispast-4', R: '800 N', F: 'F = ?' },
    text: 'Amb el polispast de l\'esquema, que té <b>2 politges mòbils</b>, volem aixecar una càrrega de <b>800 N</b>. Calcula la força necessària i l\'avantatge mecànic.',
    ask: [{ label: 'Força (F)', unit: 'N' }, { label: 'Avantatge mecànic (i)', unit: '' }],
    solve: () => ({ ans: [800 / 4, 4], steps: ['F · 2 · n = R', 'i = 2 · n'], mistakes: [[400, 'Recorda la fórmula del polispast: F · 2 · n = R. Amb 2 politges mòbils, es divideix entre 4.']] }),
  },
  {
    id: 'q03', topic: 'politges', level: 2, title: 'Sacs de ciment',
    text: 'En una obra pugen sacs de ciment de <b>25 kg</b> fins a una bastida situada a <b>6 m</b> d\'altura. Fan servir un polispast de <b>3 politges mòbils</b>. Quina força cal fer per pujar cada sac? Quants metres de corda s\'han d\'estirar?',
    ask: [{ label: 'Força (F)', unit: 'N' }, { label: 'Corda (d₁)', unit: 'm' }],
    solve: () => ({ ans: [P(25) / 6, 6 * 6], steps: ['R = m · g', 'F · 2 · n = R', 'd₁ = d₂ · 2 · n'], mistakes: [[25 / 6, 'Has fet servir la massa. Primer calcula la resistència en newtons: R = m · g.']] }),
  },
  {
    id: 'q04', topic: 'politges', level: 2, title: 'Dissenya el polispast',
    text: 'Necessitem aixecar una màquina de <b>1.800 N</b> i, com a màxim, podem fer una força de <b>200 N</b>. Quantes politges mòbils ha de tenir el polispast, com a mínim? <i>Recorda que no pots posar «mitja» politja.</i>',
    ask: [{ label: 'Politges mòbils (n)', unit: '', int: true }],
    solve: () => ({ ans: [Math.ceil(1800 / 200 / 2)], steps: ['2 · n = R / F = 9 → n = 4,5', 'Arrodonim cap amunt'], mistakes: [[4, 'Amb 4 politges mòbils caldria fer 225 N, més del màxim. Cal arrodonir cap amunt.'], [9, 'Recorda que cada politja mòbil multiplica la força per 2: F · 2 · n = R.']] }),
  },
  {
    id: 'q05', topic: 'politges', level: 2, title: 'El piano',
    text: 'Per pujar un piano pel balcó, uns operaris han estirat <b>24 m</b> de corda i el piano ha pujat <b>3 m</b>. Quantes politges mòbils té el polispast? Si el piano pesa <b>2.400 N</b>, quina força han fet?',
    ask: [{ label: 'Politges mòbils (n)', unit: '', int: true }, { label: 'Força (F)', unit: 'N' }],
    solve: () => ({ ans: [4, 2400 / 8], steps: ['d₁ = d₂ · 2 · n → n', 'F · 2 · n = R'] }),
  },
  {
    id: 'q06', topic: 'politges', level: 2, title: 'Fixa, mòbil o polispast?',
    text: 'Amb una politja fixa, l\'Èric aixeca una caixa fent una força de <b>300 N</b>. Quina força hauria de fer per aixecar la mateixa caixa amb un polispast d\'<b>1 politja mòbil</b>? I amb un de <b>3 politges mòbils</b>?',
    ask: [{ label: 'Amb 1 politja mòbil', unit: 'N' }, { label: 'Amb 3 politges mòbils', unit: 'N' }],
    solve: () => ({ ans: [150, 50], steps: ['Amb la politja fixa, R = F = 300 N', 'F · 2 · n = R'] }),
  },
  {
    id: 'q07', topic: 'politges', level: 3, title: 'El fregament es nota',
    text: 'Un operari puja una caixa de <b>50 kg</b> a <b>3 m</b> d\'altura amb un polispast de <b>2 politges mòbils</b>. A causa del fregament, ha de fer <b>150 N</b> en comptes de la força ideal. Calcula: (a) la força ideal, (b) el treball útil, (c) el treball que fa realment l\'operari i (d) el rendiment del polispast.',
    ask: [{ label: '(a) Força ideal', unit: 'N' }, { label: '(b) Treball útil', unit: 'J' }, { label: '(c) Treball fet', unit: 'J' }, { label: '(d) Rendiment', unit: '%' }],
    solve: () => {
      const R = P(50), Wu = R * 3, d1 = 3 * 4, Wc = 150 * d1;
      return { ans: [R / 4, Wu, Wc, (Wu / Wc) * 100], steps: ['F · 2 · n = R', 'Wu = R · h', 'd₁ = d₂ · 2 · n i Wc = F · d₁', 'η = Wu / Wc · 100'], mistakes: [[150 * 3, 'El treball de l\'operari és la seva força per la corda que estira (12 m), no per l\'altura.']] };
    },
  },
  {
    id: 'q08', topic: 'politges', level: 3, title: 'El decorat del teatre',
    text: 'Un decorat de teatre de <b>240 kg</b> penja d\'un polispast de <b>3 politges mòbils</b>. Un motor el puja <b>6 m</b> en <b>12 s</b>. Calcula la força que fa el motor sobre el cable, els metres de cable que enrotlla i la potència útil.',
    ask: [{ label: 'Força (F)', unit: 'N' }, { label: 'Cable (d₁)', unit: 'm' }, { label: 'Potència útil', unit: 'W' }],
    solve: () => { const R = P(240); return { ans: [R / 6, 36, (R * 6) / 12], steps: ['F · 2 · n = R', 'd₁ = d₂ · 2 · n', 'W = R · d₂ = F · d₁', 'P = W / t'] }; },
  },
  // =============================================================== TORN I CARAGOL
  {
    id: 'w01', topic: 'torn', level: 1, title: 'El torn del pou',
    fig: { type: 'windlass', r: 'r = 8 cm', l: 'l = 40 cm', R: '60 N', F: 'F = ?' },
    text: 'Pugem una galleda de <b>60 N</b> amb el torn de l\'esquema. Calcula la força que cal fer a la maneta i l\'avantatge mecànic.',
    ask: [{ label: 'Força (F)', unit: 'N' }, { label: 'Avantatge mecànic (i)', unit: '' }],
    solve: () => ({ ans: [(60 * 8) / 40, 5], steps: ['F · l = R · r', 'i = R / F'] }),
  },
  {
    id: 'w02', topic: 'torn', level: 2, title: 'El cabrestant del vaixell',
    text: 'Un mariner fa servir un cabrestant (un torn) per hissar una vela. El cilindre té un radi de <b>5 cm</b> i la maneta fa <b>30 cm</b>. Si fa una força de <b>80 N</b>, quina resistència pot vèncer? A quina massa equival?',
    ask: [{ label: 'Resistència (R)', unit: 'N' }, { label: 'Massa', unit: 'kg' }],
    solve: () => ({ ans: [(80 * 30) / 5, (80 * 30) / 5 / g], steps: ['F · l = R · r', 'm = R / g'] }),
  },
  {
    id: 'w03', topic: 'torn', level: 3, title: 'Quina maneta necessito?',
    text: 'Volem aixecar <b>35 kg</b> amb un torn el cilindre del qual té un <b>diàmetre</b> de <b>12 cm</b>. Si només podem fer <b>70 N</b>, quina longitud mínima ha de tenir la maneta?',
    ask: [{ label: 'Longitud de la maneta (l)', unit: 'cm' }],
    solve: () => ({ ans: [(P(35) * 6) / 70], steps: ['R = m · g', 'r = diàmetre / 2', 'l = R · r / F'], mistakes: [[(P(35) * 12) / 70, 'A la fórmula del torn hi va el radi, no el diàmetre: r = 12 / 2 = 6 cm.']] }),
  },
  {
    id: 'w04', topic: 'torn', level: 3, title: 'Un pou profund',
    text: 'Un pou de <b>15 m</b> de fondària té un torn amb un cilindre de <b>10 cm</b> de radi i una maneta de <b>50 cm</b>. Pugem una galleda plena de <b>10 kg</b> en <b>30 s</b>. Calcula la força que fem a la maneta, el treball útil i la potència útil.',
    ask: [{ label: 'Força (F)', unit: 'N' }, { label: 'Treball útil', unit: 'J' }, { label: 'Potència útil', unit: 'W' }],
    solve: () => { const R = P(10); return { ans: [(R * 10) / 50, R * 15, (R * 15) / 30], steps: ['F · l = R · r', 'W = R · d', 'P = W / t'] }; },
  },
  {
    id: 'w05', topic: 'torn', level: 3, title: 'El serjant del fuster',
    text: 'Un fuster estreny dues fustes amb un serjant. El caragol té un pas de rosca de <b>3 mm</b> i la maneta fa <b>12 cm</b> des de l\'eix. Si fa una força de <b>25 N</b>, quina força de pressió fa el serjant sobre les fustes? Quin és l\'avantatge mecànic?',
    ask: [{ label: 'Resistència (R)', unit: 'N' }, { label: 'Avantatge mecànic (i)', unit: '' }],
    solve: () => { const R = (25 * 2 * Math.PI * 120) / 3; return { ans: [R, R / 25], steps: ['Unitats iguals: l = 120 mm, p = 3 mm', 'F · 2π · l = R · p', 'i = R / F'], mistakes: [[(25 * 2 * Math.PI * 12) / 3, 'Les distàncies han d\'estar en la mateixa unitat: 12 cm = 120 mm.']] }; },
  },
  // =============================================================== PLA INCLINAT
  {
    id: 'i01', topic: 'pla', level: 1, title: 'Pujar a la furgoneta',
    fig: { type: 'incline', sin: 0.25, L: 'l = 6 m', h: 'h = 1,5 m', R: '800 N', F: 'F = ?' },
    text: 'Per pujar una caixa de <b>800 N</b> a una furgoneta fem servir la rampa de l\'esquema. Quina força cal fer (sense fregament)? Quin és l\'avantatge mecànic?',
    ask: [{ label: 'Força (F)', unit: 'N' }, { label: 'Avantatge mecànic (i)', unit: '' }],
    solve: () => ({ ans: [(800 * 1.5) / 6, 4], steps: ['F · l = R · h', 'i = R / F'], mistakes: [[(800 * 6) / 1.5, 'Revisa la fórmula: F · l = R · h. La rampa ha de reduir la força, no augmentar-la.']] }),
  },
  {
    id: 'i02', topic: 'pla', level: 2, title: 'Tres rampes',
    text: 'Volem pujar una càrrega de <b>1.000 N</b> fins a una plataforma de <b>1,2 m</b>. Calcula la força necessària si la rampa fa <b>2 m</b>, <b>4 m</b> o <b>6 m</b> de llarg. Quina conclusió en treus?',
    ask: [{ label: 'Rampa de 2 m', unit: 'N' }, { label: 'Rampa de 4 m', unit: 'N' }, { label: 'Rampa de 6 m', unit: 'N' }],
    solve: () => ({ ans: [600, 300, 200], steps: ['F = R · h / l per a cada longitud'] }),
  },
  {
    id: 'i03', topic: 'pla', level: 2, title: 'Rampa accessible',
    text: 'L\'entrada d\'un casal és a <b>60 cm</b> per sobre de la vorera. Una persona en cadira de rodes (en total, <b>90 kg</b>) pot fer com a màxim una força de <b>150 N</b> per pujar. Quina longitud mínima ha de tenir la rampa?',
    ask: [{ label: 'Longitud mínima (l)', unit: 'm' }],
    solve: () => ({ ans: [(P(90) * 0.6) / 150], steps: ['R = m · g', 'h en metres', 'l = R · h / F'], mistakes: [[(P(90) * 60) / 150, 'Passa l\'altura a metres (60 cm = 0,6 m) si vols la longitud en metres.'], [(90 * 0.6) / 150, 'La resistència ha d\'estar en newtons: R = m · g.']] }),
  },
  {
    id: 'i04', topic: 'pla', level: 3, title: 'Carregar el camió',
    text: 'Un transportista ha de carregar <b>12 caixes de 25 kg</b> a un camió, a <b>1,1 m</b> d\'altura. Les empeny una a una per una rampa de <b>3,5 m</b> i ho fa tot en <b>6 minuts</b>. Calcula la força que fa per a cada caixa, el treball útil total i la potència útil mitjana.',
    ask: [{ label: 'Força per caixa', unit: 'N' }, { label: 'Treball total', unit: 'J' }, { label: 'Potència', unit: 'W' }],
    solve: () => { const R = P(25), W = 12 * R * 1.1; return { ans: [(R * 1.1) / 3.5, W, W / 360], steps: ['F · l = R · h', 'W total = 12 · R · h', 'P = W / t (t en segons)'] }; },
  },
  {
    id: 'i05', topic: 'pla', level: 3, title: 'Una rampa real',
    text: 'Pugem una caixa de <b>60 kg</b> a <b>1 m</b> d\'altura per una rampa de <b>5 m</b>. Amb un dinamòmetre mesurem que, a causa del fregament, fem una força de <b>150 N</b>. Calcula la força ideal (sense fregament), el treball útil, el treball que fem realment i el rendiment de la rampa.',
    ask: [{ label: 'Força ideal', unit: 'N' }, { label: 'Treball útil', unit: 'J' }, { label: 'Treball fet', unit: 'J' }, { label: 'Rendiment', unit: '%' }],
    solve: () => { const R = P(60), Wu = R * 1, Wc = 150 * 5; return { ans: [(R * 1) / 5, Wu, Wc, (Wu / Wc) * 100], steps: ['F · l = R · h', 'Wu = R · h', 'Wc = F · l', 'η = Wu / Wc · 100'] }; },
  },
  // =============================================================== MÀQUINES COMPOSTES
  {
    id: 'c01', topic: 'compostes', level: 3, title: 'Rampa i polispast',
    text: 'Una caixa de <b>80 kg</b> s\'ha de pujar per una rampa de <b>4 m</b> fins a <b>1 m</b> d\'altura. No l\'empenyem directament: hi lliguem una corda que passa per un polispast d\'<b>1 politja mòbil</b>. Quina força hem de fer a la corda? Pensa primer quina força cal per pujar la caixa per la rampa i després considera-la la resistència del polispast.',
    ask: [{ label: 'Força a la rampa', unit: 'N' }, { label: 'Força a la corda', unit: 'N' }],
    solve: () => { const R = P(80), Fr = (R * 1) / 4; return { ans: [Fr, Fr / 2], steps: ['Rampa: F · l = R · h', 'Polispast: F · 2 · n = (força de la rampa)'] }; },
  },
  {
    id: 'c02', topic: 'compostes', level: 3, title: 'La grua de manovella',
    text: 'Una grua antiga té un torn de manovella amb un cilindre de <b>10 cm</b> de radi i una maneta de <b>40 cm</b>. El torn enrotlla el cable d\'un polispast de <b>2 politges mòbils</b> del qual penja una càrrega de <b>200 kg</b>. Calcula la força al cable del polispast, la força a la maneta i l\'avantatge mecànic total.',
    ask: [{ label: 'Força al cable', unit: 'N' }, { label: 'Força a la maneta', unit: 'N' }, { label: 'Avantatge mecànic total', unit: '' }],
    solve: () => { const R = P(200), T = R / 4, F = (T * 10) / 40; return { ans: [T, F, R / F], steps: ['Polispast: F · 2 · n = R', 'Torn: F · l = (força del cable) · r', 'i = R / F'] }; },
  },
  {
    id: 'c03', topic: 'compostes', level: 3, title: 'La grua elèctrica',
    text: 'Una grua amb un polispast de <b>2 politges mòbils</b> puja un contenidor de <b>300 kg</b> a <b>10 m</b> d\'altura en <b>25 s</b>. El motor consumeix <b>1.500 W</b>. Calcula la força que fa el motor sobre el cable, la potència útil i el rendiment de la grua.',
    ask: [{ label: 'Força al cable', unit: 'N' }, { label: 'Potència útil', unit: 'W' }, { label: 'Rendiment', unit: '%' }],
    solve: () => { const R = P(300), Pu = (R * 10) / 25; return { ans: [R / 4, Pu, (Pu / 1500) * 100], steps: ['F · 2 · n = R', 'W = R · h i P = W / t', 'η = Pu / Pc · 100'] }; },
  },
  // =============================================================== CLASSIFICA
  {
    id: 'k01', topic: 'classifica', level: 1, type: 'classify', title: 'Classifica les palanques (imatges reals)',
    text: 'Observa cada objecte i tria de quin gènere de palanca és. Pensa on són el fulcre, la força (on fem força) i la resistència.',
    cats: ['1r gènere', '2n gènere', '3r gènere'],
    items: [
      img('Tisores', 'Standard household scissors.jpg', 0, 'El cargol (fulcre) és entre els dits i el que tallem.'),
      img('Balancí', 'Teetertotter.jpg', 0, 'El punt de gir és al mig, entre les dues persones.'),
      img('Alicates', 'Pliers (AM 2004.44.2-5).jpg', 0, 'L\'eix és entre els mànecs i la boca.'),
      img('Pota de cabra (arrencant claus)', 'Standard Crowbar Black.jpg', 0, 'Recolza en la corba, entre la mà i el clau.'),
      img('Carretó', '2008-07-15 Construction wheelbarrow at Duke.jpg', 1, 'La roda és el fulcre i la càrrega és al mig.'),
      img('Trencanous', 'Casse-noix inox 03.jpg', 1, 'L\'articulació és a un extrem, la nou al mig i la mà a l\'altre extrem.'),
      img('Obreampolles', 'Bottle Opener.jpg', 1, 'Recolza sobre el tap (fulcre); la vora del tap és entre el fulcre i la mà.'),
      img('Pinces', 'Surgical Tweezers.jpg', 2, 'La unió és el fulcre; els dits són al mig i la punta fa la resistència.'),
      img('Canya de pescar', 'Fly fishing rods.JPG', 2, 'Una mà fa de fulcre a l\'extrem, l\'altra estira al mig i el peix és a la punta.'),
    ],
  },
  {
    id: 'k02', topic: 'classifica', level: 1, type: 'classify', title: 'Palanca, roda o pla inclinat?',
    text: 'Classifica cada objecte o mecanisme segons la màquina simple en què es basa.',
    cats: ['Palanca', 'Roda (politja, torn)', 'Pla inclinat (rampa, caragol, falca)'],
    items: [
      { name: 'Grua d\'obra que aixeca maons', cat: 1, why: 'Fa servir cables i politges (sovint un polispast).' },
      { name: 'Rampa d\'accés per a cadires de rodes', cat: 2, why: 'És una rampa: un pla inclinat.' },
      { name: 'Pou amb manovella per pujar la galleda', cat: 1, why: 'És un torn: un cilindre que gira amb una maneta.' },
      { name: 'Carretera de muntanya amb revolts', cat: 2, why: 'Els revolts allarguen el camí i redueixen la pendent: és un pla inclinat.' },
      { name: 'Pala', cat: 0, why: 'Una mà fa de fulcre i l\'altra fa la força: és una palanca.' },
      { name: 'Persiana enrotllable amb cinta', cat: 1, why: 'La cinta passa per una politja o corriola.' },
      { name: 'Caragol de banc', cat: 2, why: 'Un caragol és un pla inclinat enrotllat sobre un cilindre.' },
      { name: 'Destral', cat: 2, why: 'El tall de la destral és una falca: dos plans inclinats.' },
      { name: 'Grapadora', cat: 0, why: 'Gira al voltant d\'una articulació: és una palanca.' },
    ],
  },
  {
    id: 'k03', topic: 'classifica', level: 2, type: 'choice', title: 'Conceptes clau',
    text: 'Respon les preguntes. Fixa\'t bé en les unitats i en el significat de cada magnitud.',
    questions: [
      { q: 'Una politja fixa…', opts: ['redueix la força a la meitat', 'canvia la direcció de la força, però no la redueix', 'augmenta el treball que fem'], ok: 1, why: 'A la politja fixa, F = R: no té avantatge mecànic (i = 1).' },
      { q: 'En un polispast amb n politges mòbils, la força necessària és…', opts: ['R / n', 'R / (2 · n)', 'R · 2 · n'], ok: 1, why: 'F · 2 · n = R, per tant F = R / (2 · n).' },
      { q: 'Si una màquina té un avantatge mecànic i = 0,5…', opts: ['multiplica la força per 2', 'cal fer el doble de força que la resistència', 'no fa res'], ok: 1, why: 'i = R / F = 0,5 → F = 2 · R. Redueix la força, però sol guanyar velocitat o precisió.' },
      { q: 'Una màquina simple ideal…', opts: ['estalvia treball', 'fa el mateix treball amb menys força i més distància', 'crea energia'], ok: 1, why: 'El treball es conserva: si la força es redueix, la distància augmenta.' },
      { q: 'El pes d\'un objecte de 10 kg és…', opts: ['10 kg', '98,1 N', '10 N'], ok: 1, why: 'F = m · g = 10 · 9,81 = 98,1 N.' },
      { q: 'En el torn, la força necessària disminueix si…', opts: ['allarguem la maneta', 'fem el cilindre més gruixut', 'escurcem la maneta'], ok: 0, why: 'F · l = R · r: com més llarga és la maneta (l), menys força cal.' },
      { q: 'Un rendiment del 100 %…', opts: ['és habitual en màquines reals', 'només és possible en una màquina ideal, sense pèrdues', 'vol dir que la màquina no fa treball'], ok: 1, why: 'A les màquines reals sempre es perd energia, normalment en forma de calor.' },
    ],
  },
];

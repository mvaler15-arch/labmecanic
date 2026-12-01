/**
 * Banc d'activitats. Les solucions es CALCULEN amb codi (no s'escriuen a mà) perquè siguin sempre coherents.
 * Tipus:
 *  - 'calc': problema numèric. solve() → { ans: [valors], steps: [text], mistakes?: [[valor, missatge]] }
 *  - 'classify': classificar imatges/elements en categories.
 *  - 'choice': preguntes d'opció múltiple.
 * level: 1 = bàsic, 2 = mitjà, 3 = avançat
 */
import { fmt } from '../physics/units.js';

const g = 9.81;
const N = (v, d = 2) => fmt(v, d);
const P = (m) => m * g;
const rad = (d) => (d * Math.PI) / 180;

export const TOPICS = {
  palanques: 'Palanques',
  politges: 'Politges i polispasts',
  pla: 'Pla inclinat',
  treball: 'Força, treball i rendiment',
  combinats: 'Problemes combinats',
  classifica: 'Classifica i identifica',
};

export const LEVELS = { 1: 'Bàsic', 2: 'Mitjà', 3: 'Avançat' };

// Imatges reals de Wikimedia Commons (llicències lliures). Es carreguen des de Commons.
const commons = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=480`;
const commonsPage = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;
const img = (name, file, cat, why) => ({ name, src: commons(file), page: commonsPage(file), cat, why });

export const ACTIVITIES = [
  // =============================================================== PALANQUES
  {
    id: 'p01', topic: 'palanques', level: 1, title: 'El balancí',
    fig: { type: 'lever', fulcrum: 0.5, names: { fulcrum: 'Centre' }, loads: [{ x: 0.1, label: '30 kg' }, { x: 0.76, label: '75 kg' }], dims: [{ from: 0.1, to: 0.5, label: '2 m' }, { from: 0.5, to: 0.76, label: 'd = ?' }] },
    text: 'Una nena de <b>30 kg</b> seu a <b>2 m</b> del centre d\'un balancí. A quina distància del centre s\'ha d\'asseure el seu pare, de <b>75 kg</b>, a l\'altre costat, perquè el balancí quedi en equilibri?',
    ask: [{ label: 'Distància del pare', unit: 'm' }],
    solve: () => {
      const d = (30 * 2) / 75;
      return {
        ans: [d],
        steps: ['Llei de la palanca: R₁ · d₁ = R₂ · d₂. Com que les dues forces són pesos (m · g), la g es simplifica.', `30 · 2 = 75 · d → d = 60 / 75 = ${N(d)} m`],
        mistakes: [[75 * 2 / 30, 'Has posat les masses al revés: la persona més pesant ha de seure més a prop del centre.']],
      };
    },
  },
  {
    id: 'p02', topic: 'palanques', level: 1, title: 'La pota de cabra',
    fig: { type: 'lever', fulcrum: 0.09, names: { fulcrum: 'Fulcre' }, loads: [{ x: 0.01, label: '600 N', box: false }], effort: { x: 1, dir: 'down', label: 'F = ?' }, dims: [{ from: 0.01, to: 0.09, label: '5 cm' }, { from: 0.09, to: 1, label: '60 cm', row: 1 }] },
    text: 'Amb una pota de cabra volem arrencar un clau que fa una resistència de <b>600 N</b>. La pota de cabra recolza sobre la fusta (fulcre). El clau és a <b>5 cm</b> del fulcre i empenyem el mànec a <b>60 cm</b> del fulcre. Quina força cal fer?',
    ask: [{ label: 'Força', unit: 'N' }],
    solve: () => {
      const F = (600 * 0.05) / 0.6;
      return { ans: [F], steps: ['Passem a metres: dR = 0,05 m; dF = 0,6 m.', `F = R · dR / dF = 600 · 0,05 / 0,6 = ${N(F)} N`], mistakes: [[600 * 0.6 / 0.05, 'Revisa quin és el braç de potència i quin el de resistència.']] };
    },
  },
  {
    id: 'p03', topic: 'palanques', level: 1, title: 'El carretó',
    fig: { type: 'lever', fulcrum: 0.02, names: { fulcrum: 'Roda' }, loads: [{ x: 0.3, label: '80 kg' }], effort: { x: 1, dir: 'up', label: 'F = ?' }, dims: [{ from: 0.02, to: 0.3, label: '0,4 m' }, { from: 0.02, to: 1, label: '1,4 m', row: 1 }] },
    text: 'Un carretó porta <b>80 kg</b> de terra. El centre de la càrrega és a <b>0,4 m</b> de l\'eix de la roda i agafem els mànecs a <b>1,4 m</b> de la roda. Quina força vertical cap amunt hem de fer als mànecs per aixecar-lo?',
    ask: [{ label: 'Força', unit: 'N' }],
    solve: () => {
      const R = P(80), F = (R * 0.4) / 1.4;
      return { ans: [F], steps: [`Pes: R = m · g = 80 · 9,81 = ${N(R)} N`, `F = R · dR / dF = ${N(R)} · 0,4 / 1,4 = ${N(F)} N`] };
    },
  },
  {
    id: 'p04', topic: 'palanques', level: 1, title: 'Avantatge mecànic d\'una palanca',
    text: 'En una palanca, el braç de potència (distància del fulcre a la força que fem) mesura <b>1,2 m</b> i el braç de resistència (distància del fulcre a la càrrega) <b>0,3 m</b>. Calcula l\'avantatge mecànic (AM = dF / dR).',
    ask: [{ label: 'AM', unit: '' }],
    solve: () => ({ ans: [1.2 / 0.3], steps: ['AM = dF / dR', `AM = 1,2 / 0,3 = ${N(1.2 / 0.3)}`, 'La força necessària és 4 vegades més petita que la resistència.'], mistakes: [[0.3 / 1.2, 'L\'avantatge mecànic és dF / dR, no al revés.']] }),
  },
  {
    id: 'p05', topic: 'palanques', level: 2, title: 'Les pinces',
    fig: { type: 'lever', fulcrum: 0.02, names: { fulcrum: 'Unió' }, loads: [{ x: 1, label: 'R = ?', box: false }], effort: { x: 0.35, dir: 'down', label: '12 N' }, dims: [{ from: 0.02, to: 0.35, label: '3 cm' }, { from: 0.02, to: 1, label: '9 cm', row: 1 }] },
    text: 'Premem unes pinces amb una força de <b>12 N</b> a <b>3 cm</b> de la unió (el fulcre). Les puntes, que agafen el pèl, són a <b>9 cm</b> de la unió. Quina força fan les puntes?',
    ask: [{ label: 'Força a la punta', unit: 'N' }],
    solve: () => ({ ans: [(12 * 3) / 9], steps: ['Palanca de 3r gènere: la potència és entre el fulcre i la resistència.', 'R · dR = F · dF → R = F · dF / dR', `R = 12 · 3 / 9 = ${N(4)} N (les unitats de distància es poden deixar en cm perquè se simplifiquen)`], mistakes: [[36, 'Revisa els braços: a la punta hi ha menys força que la que fem amb els dits.']] }),
  },
  {
    id: 'p06', topic: 'palanques', level: 2, title: 'El braç humà',
    fig: { type: 'lever', fulcrum: 0.02, names: { fulcrum: 'Colze' }, loads: [{ x: 0.96, label: '6 kg' }], effort: { x: 0.14, dir: 'up', label: 'F = ?' }, dims: [{ from: 0.02, to: 0.14, label: '4 cm' }, { from: 0.02, to: 0.96, label: '32 cm', row: 1 }] },
    text: 'Sostenim una pesa de <b>6 kg</b> a la mà, a <b>32 cm</b> del colze. El bíceps s\'insereix a <b>4 cm</b> del colze. Quina força fa el bíceps?',
    ask: [{ label: 'Força del bíceps', unit: 'N' }],
    solve: () => {
      const R = P(6), F = (R * 0.32) / 0.04;
      return { ans: [F], steps: [`R = 6 · 9,81 = ${N(R)} N`, `F = R · dR / dF = ${N(R)} · 0,32 / 0,04 = ${N(F)} N`, 'El bíceps fa 8 vegades més força que el pes: és una palanca de 3r gènere.'] };
    },
  },
  {
    id: 'p07', topic: 'palanques', level: 2, title: 'Barra de 2,5 m',
    fig: { type: 'lever', fulcrum: 0.2, loads: [{ x: 0.02, label: '200 kg' }], effort: { x: 1, dir: 'down', label: 'F = ?' }, dims: [{ from: 0.02, to: 0.2, label: '0,5 m' }, { from: 0.02, to: 1, label: '2,5 m', row: 1 }] },
    text: 'Una barra de <b>2,5 m</b> té el fulcre a <b>0,5 m</b> d\'un extrem. En aquest extrem hi ha una càrrega de <b>200 kg</b> i empenyem cap avall a l\'altre extrem. Calcula la força necessària i l\'avantatge mecànic.',
    ask: [{ label: 'Força', unit: 'N' }, { label: 'AM', unit: '' }],
    solve: () => {
      const R = P(200), F = (R * 0.5) / 2;
      return { ans: [F, 4], steps: [`R = 200 · 9,81 = ${N(R)} N`, 'dR = 0,5 m; dF = 2,5 − 0,5 = 2 m', `F = ${N(R)} · 0,5 / 2 = ${N(F)} N`, 'AM = dF / dR = 2 / 0,5 = 4'], mistakes: [[(R * 0.5) / 2.5, 'El braç de potència és la distància des del fulcre, no la longitud total de la barra.']] };
    },
  },
  {
    id: 'p08', topic: 'palanques', level: 2, title: 'Quina barra necessito?',
    text: 'Volem aixecar <b>120 kg</b> situats a <b>0,3 m</b> del fulcre, però només podem fer <b>300 N</b>. A quina distància mínima del fulcre hem d\'empènyer (braç de potència)?',
    ask: [{ label: 'Braç de potència', unit: 'm' }],
    solve: () => {
      const R = P(120), d = (R * 0.3) / 300;
      return { ans: [d], steps: [`R = 120 · 9,81 = ${N(R)} N`, `dF = R · dR / F = ${N(R)} · 0,3 / 300 = ${N(d)} m`] };
    },
  },
  {
    id: 'p09', topic: 'palanques', level: 2, title: 'Tallar amb tisores',
    text: 'Premem les anelles d\'unes tisores amb <b>20 N</b>, a <b>8 cm</b> del cargol (fulcre). Quina força fan les fulles sobre un cartró col·locat a <b>2 cm</b> del cargol? I si el col·loquem a <b>6 cm</b>?',
    ask: [{ label: 'A 2 cm', unit: 'N' }, { label: 'A 6 cm', unit: 'N' }],
    solve: () => ({ ans: [(20 * 8) / 2, (20 * 8) / 6], steps: ['R = F · dF / dR', `A 2 cm: R = 20 · 8 / 2 = ${N(80)} N`, `A 6 cm: R = 20 · 8 / 6 = ${N(160 / 6)} N`, 'Per tallar materials durs, cal posar-los a prop del cargol.'] }),
  },
  {
    id: 'p10', topic: 'palanques', level: 3, title: 'Tres persones al balancí',
    fig: { type: 'lever', fulcrum: 0.5, names: { fulcrum: 'Centre' }, loads: [{ x: 0.13, label: '40 kg' }, { x: 0.26, label: '25 kg' }, { x: 0.86, label: '50 kg' }], dims: [{ from: 0.13, to: 0.5, label: '1,5 m' }, { from: 0.5, to: 0.86, label: 'd = ?' }, { from: 0.26, to: 0.5, label: '1 m', row: 1 }] },
    text: 'A l\'esquerra d\'un balancí hi ha una persona de <b>40 kg</b> a <b>1,5 m</b> i una altra de <b>25 kg</b> a <b>1 m</b> del centre. A quina distància a la dreta ha de seure una persona de <b>50 kg</b> perquè hi hagi equilibri?',
    ask: [{ label: 'Distància', unit: 'm' }],
    solve: () => {
      const d = (40 * 1.5 + 25 * 1) / 50;
      return { ans: [d], steps: ['Els moments de l\'esquerra se sumen: Σ(m · d) = 40 · 1,5 + 25 · 1 = 85 kg·m', `50 · d = 85 → d = ${N(d)} m`, '(La g es pot simplificar perquè totes les forces són pesos.)'] };
    },
  },
  {
    id: 'p11', topic: 'palanques', level: 3, title: 'On poso el fulcre?',
    fig: { type: 'lever', fulcrum: 0.3, loads: [{ x: 0.02, label: '90 kg' }], effort: { x: 1, dir: 'down', label: '300 N' }, dims: [{ from: 0.02, to: 0.3, label: 'x = ?' }, { from: 0.02, to: 1, label: '3 m', row: 1 }] },
    text: 'Tenim una barra de <b>3 m</b>. En un extrem hi ha una càrrega de <b>90 kg</b> i a l\'altre extrem empenyem cap avall amb <b>300 N</b>. És una palanca de 1r gènere: el fulcre és entre tots dos. A quina distància de la càrrega hem de posar el fulcre perquè hi hagi equilibri?',
    ask: [{ label: 'Distància fulcre–càrrega', unit: 'm' }],
    solve: () => {
      const R = P(90), x = (300 * 3) / (R + 300);
      return { ans: [x], steps: [`R = 90 · 9,81 = ${N(R)} N`, 'Si x és la distància a la càrrega: R · x = F · (3 − x)', `${N(R)} · x = 300 · (3 − x) → x · (${N(R)} + 300) = 900`, `x = 900 / ${N(R + 300)} = ${N(x, 3)} m`] };
    },
  },
  {
    id: 'p12', topic: 'palanques', level: 3, title: 'Força inclinada',
    text: 'Una càrrega de <b>50 kg</b> és a <b>0,4 m</b> del fulcre. Empenyem a <b>1,6 m</b> del fulcre, però la força forma un angle de <b>30°</b> amb la barra. Quina força cal fer?',
    ask: [{ label: 'Força', unit: 'N' }],
    solve: () => {
      const R = P(50), F = (R * 0.4) / (1.6 * Math.sin(rad(30)));
      return { ans: [F], steps: [`R = 50 · 9,81 = ${N(R)} N`, 'Només la component perpendicular de la força fa girar: braç efectiu = dF · sin α = 1,6 · sin 30° = 0,8 m', `F = ${N(R)} · 0,4 / 0,8 = ${N(F)} N`], mistakes: [[(R * 0.4) / 1.6, 'Aquest resultat seria correcte si la força fos perpendicular. Amb 30°, només actua la component F · sin 30°.']] };
    },
  },
  {
    id: 'p13', topic: 'palanques', level: 3, title: 'Desplaçaments a la palanca',
    fig: { type: 'lever', fulcrum: 0.2, loads: [{ x: 0.0, label: '400 N' }], effort: { x: 1, dir: 'down', label: 'mà' }, dims: [{ from: 0.0, to: 0.2, label: '0,5 m' }, { from: 0.2, to: 1, label: '2 m', row: 1 }] },
    text: 'En una palanca de 1r gènere, la càrrega és a <b>0,5 m</b> del fulcre i la mà a <b>2 m</b>. Si la mà baixa <b>40 cm</b>, quants centímetres puja la càrrega? Si la càrrega pesa <b>400 N</b>, quin treball fem per pujar-la (sense pèrdues)?',
    ask: [{ label: 'La càrrega puja', unit: 'cm' }, { label: 'Treball', unit: 'J' }],
    solve: () => {
      const h = 40 * (0.5 / 2);
      return { ans: [h, 400 * (h / 100)], steps: ['Els desplaçaments són proporcionals als braços: h = 40 · (0,5 / 2)', `h = ${N(h)} cm = ${N(h / 100)} m`, `W = R · h = 400 · ${N(h / 100)} = ${N(400 * h / 100)} J`, `Comprovació: F = 400 · 0,5 / 2 = 100 N; W = 100 · 0,4 = 40 J. Coincideix!`] };
    },
  },
  // =============================================================== POLITGES
  {
    id: 'q01', topic: 'politges', level: 1, title: 'Politja fixa',
    fig: { type: 'pulley', config: 'fixa', R: '35 kg', F: 'F = ?' },
    text: 'Pugem una galleda de <b>35 kg</b> amb una politja fixa, sense fregament. Quina força cal fer?',
    ask: [{ label: 'Força', unit: 'N' }],
    solve: () => ({ ans: [P(35)], steps: ['Politja fixa: n = 1 ramal sustentant → F = R', `F = 35 · 9,81 = ${N(P(35))} N`] }),
  },
  {
    id: 'q02', topic: 'politges', level: 1, title: 'Politja mòbil',
    fig: { type: 'pulley', config: 'mobil', R: '60 kg', F: 'F = ?' },
    text: 'Una politja mòbil (amb <b>2 ramals</b> que la sostenen) puja una càrrega de <b>60 kg</b>. Quina força cal fer, sense fregament?',
    ask: [{ label: 'Força', unit: 'N' }],
    solve: () => ({ ans: [P(60) / 2], steps: [`R = 60 · 9,81 = ${N(P(60))} N`, `Dos ramals sustentants: F = R / 2 = ${N(P(60) / 2)} N`], mistakes: [[60 / 2, 'Has dividit la massa. Primer calcula el pes en newtons (R = m · g).']] }),
  },
  {
    id: 'q03', topic: 'politges', level: 1, title: 'Polispast de 4 ramals',
    fig: { type: 'pulley', config: 'polispast-4', R: '800 N', F: 'F = ?' },
    text: 'Amb un polispast de <b>4 ramals sustentants</b> pugem una càrrega de <b>800 N</b>. Quina força cal fer?',
    ask: [{ label: 'Força', unit: 'N' }],
    solve: () => ({ ans: [200], steps: ['F = R / n = 800 / 4 = 200 N'] }),
  },
  {
    id: 'q04', topic: 'politges', level: 1, title: 'Corda recollida',
    text: 'Amb una politja mòbil (2 ramals sustentants) volem pujar una càrrega <b>3 m</b>. Quants metres de corda hem d\'estirar?',
    ask: [{ label: 'Corda', unit: 'm' }],
    solve: () => ({ ans: [6], steps: ['s = n · h = 2 · 3 = 6 m', 'Fem la meitat de força, però durant el doble de distància.'], mistakes: [[1.5, 'Al revés: la força es divideix per n, però la corda es multiplica per n.']] }),
  },
  {
    id: 'q05', topic: 'politges', level: 2, title: 'Polispast de 6 ramals',
    fig: { type: 'pulley', config: 'polispast-6', R: '150 kg', F: 'F = ?' },
    text: 'Un polispast de <b>6 ramals sustentants</b> puja <b>150 kg</b> a <b>4 m</b> d\'altura, sense fregament. Calcula la força que cal fer i els metres de corda que cal estirar.',
    ask: [{ label: 'Força', unit: 'N' }, { label: 'Corda', unit: 'm' }],
    solve: () => ({ ans: [P(150) / 6, 24], steps: [`R = 150 · 9,81 = ${N(P(150))} N`, `F = R / 6 = ${N(P(150) / 6)} N`, 's = 6 · 4 = 24 m'] }),
  },
  {
    id: 'q06', topic: 'politges', level: 2, title: 'Quants ramals necessito?',
    text: 'Hem de pujar <b>250 kg</b> i la força màxima que podem fer és de <b>700 N</b>. Quin és el nombre mínim de ramals sustentants que necessitem?',
    ask: [{ label: 'Ramals', unit: '', int: true }],
    solve: () => {
      const R = P(250), n = Math.ceil(R / 700);
      return { ans: [n], steps: [`R = 250 · 9,81 = ${N(R)} N`, `n ≥ R / F = ${N(R)} / 700 = ${N(R / 700)}`, `Els ramals han de ser un nombre enter: arrodonim cap amunt → n = ${n}`], mistakes: [[3, 'Amb 3 ramals caldrien 817,5 N, més de 700 N. Cal arrodonir cap amunt.']] };
    },
  },
  {
    id: 'q07', topic: 'politges', level: 2, title: 'Endevina el sistema',
    text: 'Amb un polispast, hem estirat <b>12 m</b> de corda i la càrrega ha pujat <b>3 m</b>. Quants ramals sustentants té el sistema? Si fem una força de <b>150 N</b>, quina càrrega estem pujant (ideal)?',
    ask: [{ label: 'Ramals', unit: '', int: true }, { label: 'Càrrega', unit: 'N' }],
    solve: () => ({ ans: [4, 600], steps: ['n = s / h = 12 / 3 = 4', 'R = n · F = 4 · 150 = 600 N'] }),
  },
  {
    id: 'q08', topic: 'politges', level: 3, title: 'Polispast real',
    fig: { type: 'pulley', config: 'polispast-4', R: '100 kg', F: 'F = ?' },
    text: 'Un polispast de <b>4 ramals sustentants</b> té un rendiment del <b>80 %</b> (perd un 20 % per fregament). Quina força cal per pujar <b>100 kg</b>?',
    ask: [{ label: 'Força', unit: 'N' }],
    solve: () => {
      const R = P(100), F = R / (4 * 0.8);
      return { ans: [F], steps: [`R = 100 · 9,81 = ${N(R)} N`, `Força ideal: ${N(R)} / 4 = ${N(R / 4)} N`, `Amb rendiment: F = R / (n · η) = ${N(R)} / (4 · 0,8) = ${N(F)} N`], mistakes: [[(R / 4) * 0.8, 'Amb fregament cal MÉS força, no menys: divideix pel rendiment.']] };
    },
  },
  {
    id: 'q09', topic: 'politges', level: 3, title: 'Calcula el rendiment',
    fig: { type: 'pulley', config: 'polispast-3', R: '105 kg', F: '400 N' },
    text: 'Amb un polispast de <b>3 ramals</b> pugem <b>105 kg</b> i mesurem que fem una força de <b>400 N</b>. Quin és el rendiment del sistema?',
    ask: [{ label: 'Rendiment', unit: '%' }],
    solve: () => {
      const R = P(105), Fi = R / 3, eta = (Fi / 400) * 100;
      return { ans: [eta], steps: [`R = 105 · 9,81 = ${N(R)} N`, `Força ideal: ${N(R)} / 3 = ${N(Fi)} N`, `η = F ideal / F real · 100 = ${N(Fi)} / 400 · 100 = ${N(eta)} %`] };
    },
  },
  {
    id: 'q10', topic: 'politges', level: 2, title: 'El pou',
    text: 'Pugem una galleda de <b>12 kg</b> des del fons d\'un pou de <b>15 m</b> amb una politja fixa. Calcula la força i el treball.',
    ask: [{ label: 'Força', unit: 'N' }, { label: 'Treball', unit: 'J' }],
    solve: () => ({ ans: [P(12), P(12) * 15], steps: [`F = R = 12 · 9,81 = ${N(P(12))} N`, `W = F · d = ${N(P(12))} · 15 = ${N(P(12) * 15)} J`] }),
  },
  // =============================================================== PLA INCLINAT
  {
    id: 'i01', topic: 'pla', level: 1, title: 'Rampa senzilla',
    fig: { type: 'incline', sin: 0.25, L: 'L = 4 m', h: 'h = 1 m', R: '400 N', F: 'F = ?' },
    text: 'Una rampa té <b>4 m</b> de llarg i <b>1 m</b> d\'altura. Quina força paral·lela a la rampa cal per pujar una caixa de <b>400 N</b> (sense fregament)?',
    ask: [{ label: 'Força', unit: 'N' }],
    solve: () => ({ ans: [100], steps: ['F · L = R · h → F = R · h / L', 'F = 400 · 1 / 4 = 100 N'], mistakes: [[1600, 'Revisa la fórmula: F = R · h / L.']] }),
  },
  {
    id: 'i02', topic: 'pla', level: 1, title: 'Avantatge de la rampa',
    text: 'Calcula l\'avantatge mecànic ideal d\'una rampa de <b>6 m</b> de llargada i <b>1,5 m</b> d\'altura.',
    ask: [{ label: 'AM', unit: '' }],
    solve: () => ({ ans: [4], steps: ['AM = L / h = 6 / 1,5 = 4'] }),
  },
  {
    id: 'i03', topic: 'pla', level: 1, title: 'Rampa de 30°',
    fig: { type: 'incline', sin: 0.5, angle: '30°', R: '20 kg', F: 'F = ?' },
    text: 'Pugem una càrrega de <b>20 kg</b> per una rampa de <b>30°</b> sense fregament. Quina força cal?',
    ask: [{ label: 'Força', unit: 'N' }],
    solve: () => ({ ans: [P(20) * 0.5], steps: [`P = 20 · 9,81 = ${N(P(20))} N`, `F = P · sin α = ${N(P(20))} · sin 30° = ${N(P(20))} · 0,5 = ${N(P(20) / 2)} N`] }),
  },
  {
    id: 'i04', topic: 'pla', level: 2, title: 'Carregar el camió',
    fig: { type: 'incline', sin: 0.34, L: 'L = ?', h: 'h = 1,2 m', R: '90 kg', F: '300 N' },
    text: 'La plataforma d\'un camió és a <b>1,2 m</b> del terra. Hem de pujar-hi una caixa de <b>90 kg</b> i no podem fer més de <b>300 N</b>. Quina és la longitud mínima de la rampa?',
    ask: [{ label: 'Longitud', unit: 'm' }],
    solve: () => {
      const R = P(90), L = (R * 1.2) / 300;
      return { ans: [L], steps: [`R = 90 · 9,81 = ${N(R)} N`, `L = R · h / F = ${N(R)} · 1,2 / 300 = ${N(L)} m`] };
    },
  },
  {
    id: 'i05', topic: 'pla', level: 2, title: 'Quina altura té la rampa?',
    fig: { type: 'incline', sin: 0.25, L: 'L = 5 m', h: 'h = ?', angle: 'α = ?', R: '600 N', F: '150 N' },
    text: 'Per pujar una caixa que pesa <b>600 N</b> per una rampa de <b>5 m</b> de llarg, cal fer una força de <b>150 N</b> paral·lela a la rampa (sense fregament). Quina altura té la rampa? Quin angle forma amb el terra?',
    ask: [{ label: 'Altura', unit: 'm' }, { label: 'Angle', unit: '°' }],
    solve: () => {
      const h = (150 * 5) / 600, a = (Math.asin(h / 5) * 180) / Math.PI;
      return { ans: [h, a], steps: [`h = F · L / R = 150 · 5 / 600 = ${N(h)} m`, `sin α = h / L = ${N(h)} / 5 = ${N(h / 5, 3)}`, `α = arcsin(${N(h / 5, 3)}) = ${N(a)}°`] };
    },
  },
  {
    id: 'i06', topic: 'pla', level: 2, title: 'Pendent en tant per cent',
    text: 'Una rampa té una pendent del <b>8 %</b>: puja 8 cm per cada metre que avancem en horitzontal. Ha de salvar un desnivell (altura) de <b>0,48 m</b>. Quants metres ocupa en horitzontal? Quina longitud té la superfície de la rampa?',
    ask: [{ label: 'Base horitzontal', unit: 'm' }, { label: 'Longitud', unit: 'm' }],
    solve: () => {
      const b = 0.48 / 0.08, L = Math.sqrt(b * b + 0.48 * 0.48);
      return { ans: [b, L], steps: [`Base = h / pendent = 0,48 / 0,08 = ${N(b)} m`, `Pitàgores: L = √(${N(b)}² + 0,48²) = ${N(L)} m`] };
    },
  },
  {
    id: 'i07', topic: 'pla', level: 3, title: 'Rampa amb fregament',
    fig: { type: 'incline', sin: 0.42, angle: '25°', R: '40 kg', F: 'F = ?', extra: 'μ = 0,3' },
    text: 'Pugem una caixa de <b>40 kg</b> per una rampa de <b>25°</b> a velocitat constant. Hi ha fregament, amb coeficient <b>μ = 0,3</b>. Quina força paral·lela a la rampa cal fer? (F = P · sin α + μ · P · cos α)',
    ask: [{ label: 'Força', unit: 'N' }],
    solve: () => {
      const Pw = P(40), a = rad(25), Fp = Pw * Math.sin(a), Nn = Pw * Math.cos(a), F = Fp + 0.3 * Nn;
      return { ans: [F], steps: [`P = 40 · 9,81 = ${N(Pw)} N`, `Component paral·lela: P · sin 25° = ${N(Fp)} N`, `Normal: N = P · cos 25° = ${N(Nn)} N; fregament = μ · N = ${N(0.3 * Nn)} N`, `F = ${N(Fp)} + ${N(0.3 * Nn)} = ${N(F)} N`], mistakes: [[Fp, 'Aquesta seria la força sense fregament. Cal sumar-hi la força de fregament μ · N.']] };
    },
  },
  {
    id: 'i08', topic: 'pla', level: 3, title: 'Rendiment d\'una rampa',
    fig: { type: 'incline', sin: 0.25, L: 'L = 6 m', h: 'h = 1,5 m', R: '50 kg', F: '160 N' },
    text: 'Pugem <b>50 kg</b> a <b>1,5 m</b> d\'altura empenyent amb <b>160 N</b> al llarg d\'una rampa de <b>6 m</b>. Calcula el treball útil, el treball fet i el rendiment.',
    ask: [{ label: 'Treball útil', unit: 'J' }, { label: 'Treball fet', unit: 'J' }, { label: 'Rendiment', unit: '%' }],
    solve: () => {
      const Wu = P(50) * 1.5, Wf = 160 * 6;
      return { ans: [Wu, Wf, (Wu / Wf) * 100], steps: [`W útil = m · g · h = 50 · 9,81 · 1,5 = ${N(Wu)} J`, `W fet = F · L = 160 · 6 = ${N(Wf)} J`, `η = ${N(Wu)} / ${N(Wf)} · 100 = ${N((Wu / Wf) * 100)} %`] };
    },
  },
  {
    id: 'i09', topic: 'pla', level: 3, title: 'Components del pes',
    fig: { type: 'incline', sin: 0.57, angle: '35°', R: '30 kg' },
    text: 'Un bloc de <b>30 kg</b> és sobre una rampa de <b>35°</b>. Calcula la component del pes paral·lela a la rampa i la força normal.',
    ask: [{ label: 'P∥', unit: 'N' }, { label: 'N', unit: 'N' }],
    solve: () => {
      const Pw = P(30);
      return { ans: [Pw * Math.sin(rad(35)), Pw * Math.cos(rad(35))], steps: [`P = 30 · 9,81 = ${N(Pw)} N`, `P∥ = P · sin 35° = ${N(Pw * Math.sin(rad(35)))} N`, `N = P⊥ = P · cos 35° = ${N(Pw * Math.cos(rad(35)))} N`] };
    },
  },
  // =============================================================== TREBALL I RENDIMENT
  {
    id: 't01', topic: 'treball', level: 1, title: 'Massa i pes',
    text: 'Calcula el pes d\'una motxilla de <b>25 kg</b>.',
    ask: [{ label: 'Pes', unit: 'N' }],
    solve: () => ({ ans: [P(25)], steps: [`P = m · g = 25 · 9,81 = ${N(P(25))} N`, 'La massa es mesura en kg; el pes és una força i es mesura en newtons.'] }),
  },
  {
    id: 't02', topic: 'treball', level: 1, title: 'Treball per pujar',
    text: 'Quin treball cal fer per pujar una caixa de <b>15 kg</b> a una prestatgeria de <b>2 m</b>?',
    ask: [{ label: 'Treball', unit: 'J' }],
    solve: () => ({ ans: [P(15) * 2], steps: [`W = m · g · h = 15 · 9,81 · 2 = ${N(P(15) * 2)} J`], mistakes: [[30, 'Has multiplicat la massa per l\'altura. Cal multiplicar el PES (en N) per l\'altura.']] }),
  },
  {
    id: 't03', topic: 'treball', level: 1, title: 'Empènyer un carro',
    text: 'Empenyem un carro amb una força de <b>80 N</b> durant <b>12 m</b>. Quin treball fem?',
    ask: [{ label: 'Treball', unit: 'J' }],
    solve: () => ({ ans: [960], steps: ['W = F · d = 80 · 12 = 960 J'] }),
  },
  {
    id: 't04', topic: 'treball', level: 1, title: 'Rendiment',
    text: 'Una màquina rep <b>2.000 J</b> i en converteix <b>1.500 J</b> en treball útil. Quin és el seu rendiment?',
    ask: [{ label: 'Rendiment', unit: '%' }],
    solve: () => ({ ans: [75], steps: ['η = W útil / W fet · 100 = 1.500 / 2.000 · 100 = 75 %'], mistakes: [[133.33, 'El rendiment mai pot superar el 100 %: posa el treball útil al numerador.']] }),
  },
  {
    id: 't05', topic: 'treball', level: 2, title: 'Treball necessari',
    text: 'Una màquina amb un rendiment del <b>60 %</b> ha de fer <b>900 J</b> de treball útil. Quin treball s\'hi ha d\'aportar?',
    ask: [{ label: 'Treball aportat', unit: 'J' }],
    solve: () => ({ ans: [1500], steps: ['W fet = W útil / η = 900 / 0,6 = 1.500 J'], mistakes: [[540, 'Com que es perd energia, cal aportar MÉS de 900 J.']] }),
  },
  {
    id: 't06', topic: 'treball', level: 2, title: 'Vertical o rampa?',
    text: 'Volem pujar <b>50 kg</b> a <b>1 m</b> d\'altura. Calcula la força si l\'aixequem verticalment i si l\'empenyem per una rampa de <b>4 m</b> (sense fregament). Calcula també el treball, que és el mateix en tots dos casos.',
    ask: [{ label: 'F vertical', unit: 'N' }, { label: 'F rampa', unit: 'N' }, { label: 'Treball', unit: 'J' }],
    solve: () => ({ ans: [P(50), P(50) / 4, P(50)], steps: [`F vertical = P = ${N(P(50))} N`, `F rampa = P · h / L = ${N(P(50))} · 1 / 4 = ${N(P(50) / 4)} N`, `Treball: ${N(P(50))} · 1 = ${N(P(50) / 4)} · 4 = ${N(P(50))} J`] }),
  },
  {
    id: 't07', topic: 'treball', level: 3, title: 'Potència d\'un muntacàrregues',
    text: 'Un muntacàrregues puja <b>200 kg</b> a <b>10 m</b> en <b>20 s</b>. Calcula el treball i la potència (en watts). <i>Atenció: aquí «potència» és la potència física, no la força motriu de les màquines simples.</i>',
    ask: [{ label: 'Treball', unit: 'J' }, { label: 'Potència', unit: 'W' }],
    solve: () => {
      const W = P(200) * 10;
      return { ans: [W, W / 20], steps: [`W = m · g · h = 200 · 9,81 · 10 = ${N(W)} J`, `Potència = W / t = ${N(W)} / 20 = ${N(W / 20)} W`] };
    },
  },
  {
    id: 't08', topic: 'treball', level: 3, title: 'Energia perduda',
    text: 'Pugem <b>30 kg</b> a <b>2 m</b> d\'altura empenyent amb <b>110 N</b> al llarg d\'una rampa de <b>8 m</b>. Quanta energia es perd per fregament?',
    ask: [{ label: 'Pèrdues', unit: 'J' }],
    solve: () => {
      const Wf = 110 * 8, Wu = P(30) * 2;
      return { ans: [Wf - Wu], steps: [`W fet = 110 · 8 = ${N(Wf)} J`, `W útil = 30 · 9,81 · 2 = ${N(Wu)} J`, `Pèrdues = ${N(Wf)} − ${N(Wu)} = ${N(Wf - Wu)} J (es converteixen en calor)`] };
    },
  },
  {
    id: 't09', topic: 'treball', level: 3, title: 'Quina massa he pujat?',
    text: 'Hem fet <b>3.000 J</b> de treball (sense pèrdues) per pujar una càrrega <b>4 m</b>. Quin és el pes de la càrrega? I la massa?',
    ask: [{ label: 'Pes', unit: 'N' }, { label: 'Massa', unit: 'kg' }],
    solve: () => ({ ans: [750, 750 / g], steps: ['R = W / h = 3.000 / 4 = 750 N', `m = R / g = 750 / 9,81 = ${N(750 / g)} kg`] }),
  },
  // =============================================================== COMBINATS
  {
    id: 'c01', topic: 'combinats', level: 2, title: 'Carretó i rampa',
    text: 'Un carretó porta <b>60 kg</b> a <b>0,5 m</b> de la roda i agafem els mànecs a <b>1,5 m</b> de la roda. (a) Quina força cap amunt fem per aixecar els mànecs? (b) Després pugem els 60 kg a un camió, a <b>0,8 m</b> d\'altura, per una rampa de <b>4 m</b>: quina força paral·lela a la rampa cal fer (sense fregament)?',
    ask: [{ label: '(a) Força mànecs', unit: 'N' }, { label: '(b) Força rampa', unit: 'N' }],
    solve: () => {
      const R = P(60);
      return { ans: [(R * 0.5) / 1.5, (R * 0.8) / 4], steps: [`R = 60 · 9,81 = ${N(R)} N`, `(a) F = R · dR / dF = ${N(R)} · 0,5 / 1,5 = ${N((R * 0.5) / 1.5)} N`, `(b) F = R · h / L = ${N(R)} · 0,8 / 4 = ${N((R * 0.8) / 4)} N`] };
    },
  },
  {
    id: 'c02', topic: 'combinats', level: 3, title: 'La grua de l\'obra',
    text: 'Una grua amb un polispast de <b>4 ramals</b> i rendiment del <b>90 %</b> aixeca <b>500 kg</b> de maons a <b>12 m</b>. Calcula la força al cable, la corda que es recull i el treball que fa el motor.',
    ask: [{ label: 'Força', unit: 'N' }, { label: 'Corda', unit: 'm' }, { label: 'Treball motor', unit: 'J' }],
    solve: () => {
      const R = P(500), F = R / (4 * 0.9);
      return { ans: [F, 48, F * 48], steps: [`R = 500 · 9,81 = ${N(R)} N`, `F = R / (n · η) = ${N(R)} / 3,6 = ${N(F)} N`, 's = n · h = 4 · 12 = 48 m', `W motor = F · s = ${N(F)} · 48 = ${N(F * 48)} J (comprova: ${N(R * 12)} / 0,9)`] };
    },
  },
  {
    id: 'c03', topic: 'combinats', level: 2, title: 'Rescat a la muntanya',
    fig: { type: 'pulley', config: 'polispast-3', R: '80 kg', F: 'F = ?' },
    text: 'Un equip de rescat puja una persona de <b>80 kg</b> amb un polispast de <b>3 ramals sustentants</b>. Poden estirar com a màxim <b>30 m</b> de corda. Quina força fan (sense fregament) i quina altura màxima poden pujar la persona?',
    ask: [{ label: 'Força', unit: 'N' }, { label: 'Altura màxima', unit: 'm' }],
    solve: () => ({ ans: [P(80) / 3, 10], steps: [`F = 80 · 9,81 / 3 = ${N(P(80) / 3)} N`, 'h = s / n = 30 / 3 = 10 m'] }),
  },
  {
    id: 'c04', topic: 'combinats', level: 3, title: 'Què costa menys?',
    text: 'Hem de pujar <b>120 kg</b> a <b>1,5 m</b> d\'altura. Opció A: una politja mòbil (2 ramals). Opció B: una rampa de <b>6 m</b>. Sense fregament, calcula la força de cada opció i quants metres hem d\'estirar o empènyer en cada cas.',
    ask: [{ label: 'F politja', unit: 'N' }, { label: 'F rampa', unit: 'N' }, { label: 'Corda (A)', unit: 'm' }, { label: 'Recorregut (B)', unit: 'm' }],
    solve: () => {
      const R = P(120);
      return { ans: [R / 2, (R * 1.5) / 6, 3, 6], steps: [`R = ${N(R)} N`, `A: F = R / 2 = ${N(R / 2)} N; corda = 2 · 1,5 = 3 m`, `B: F = R · h / L = ${N((R * 1.5) / 6)} N; recorregut = 6 m`, `Treball en tots dos casos: ${N(R * 1.5)} J. La rampa fa menys força però recorre més distància.`] };
    },
  },
  {
    id: 'c05', topic: 'combinats', level: 3, title: 'Moure una pedra',
    fig: { type: 'lever', fulcrum: 0.125, loads: [{ x: 0.02, label: '300 kg' }], effort: { x: 1, dir: 'down', label: 'F' }, dims: [{ from: 0.02, to: 0.125, label: '0,25 m' }, { from: 0.02, to: 1, label: '2 m', row: 1 }] },
    text: 'Volem aixecar una pedra de <b>300 kg</b> amb una barra de <b>2 m</b>: la pedra és en un extrem i empenyem a l\'altre. (a) Si el fulcre és a <b>0,25 m</b> de la pedra, quina força cal? (b) Si només podem fer <b>350 N</b>, a quina distància màxima de la pedra ha d\'estar el fulcre?',
    ask: [{ label: '(a) Força', unit: 'N' }, { label: '(b) Distància', unit: 'm' }],
    solve: () => {
      const R = P(300), F = (R * 0.25) / 1.75, x = (350 * 2) / (R + 350);
      return { ans: [F, x], steps: [`R = ${N(R)} N`, `(a) dF = 2 − 0,25 = 1,75 m → F = ${N(R)} · 0,25 / 1,75 = ${N(F)} N`, `(b) R · x = 350 · (2 − x) → x = 700 / (${N(R)} + 350) = ${N(x, 3)} m`] };
    },
  },
  {
    id: 'c06', topic: 'combinats', level: 3, title: 'Ascensor amb contrapès',
    text: 'La cabina d\'un ascensor, amb els passatgers, té <b>650 kg</b>. Penja d\'un cable que passa per una politja fixa a dalt de tot; a l\'altre extrem del cable hi ha un contrapès de <b>600 kg</b>. El motor fa girar la politja. Quina força ha de fer per pujar la cabina a velocitat constant (sense fregament)?',
    ask: [{ label: 'Força del motor', unit: 'N' }],
    solve: () => ({ ans: [P(650) - P(600)], steps: ['El contrapès compensa gran part del pes de la cabina.', `F = (650 − 600) · 9,81 = ${N(P(50))} N`, `Sense contrapès caldrien ${N(P(650))} N: 13 vegades més.`] }),
  },
  {
    id: 'c07', topic: 'combinats', level: 2, title: 'Palanca + politja',
    text: 'Pugem una càrrega de <b>400 N</b> amb una politja mòbil (2 ramals sustentants). L\'extrem lliure de la corda està lligat a una palanca de 1r gènere, a <b>0,2 m</b> del fulcre. Nosaltres empenyem l\'altre extrem de la palanca, a <b>0,8 m</b> del fulcre. Quina força hem de fer (sense fregament)?',
    ask: [{ label: 'Força a la palanca', unit: 'N' }],
    solve: () => ({ ans: [(400 / 2) * (0.2 / 0.8)], steps: ['Corda: T = 400 / 2 = 200 N', 'Palanca: F = T · dR / dF = 200 · 0,2 / 0,8 = 50 N', 'Avantatge mecànic total: 2 · 4 = 8 → 400 / 8 = 50 N'] }),
  },
  // =============================================================== CLASSIFICA
  {
    id: 'k01', topic: 'classifica', level: 1, type: 'classify', title: 'Classifica les palanques (imatges reals)',
    text: 'Observa cada objecte i tria de quin gènere de palanca és. Pensa on són el fulcre, la potència (on fem força) i la resistència.',
    cats: ['1r gènere', '2n gènere', '3r gènere'],
    items: [
      img('Tisores', 'Standard household scissors.jpg', 0, 'El cargol (fulcre) és entre els dits i el que tallem.'),
      img('Balancí', 'Teetertotter.jpg', 0, 'El punt de gir és al mig, entre les dues persones.'),
      img('Alicates', 'Pliers (AM 2004.44.2-5).jpg', 0, 'L\'eix és entre els mànecs i la boca.'),
      img('Pota de cabra (arrencant claus)', 'Standard Crowbar Black.jpg', 0, 'Recolza en la corba, entre la mà i el clau.'),
      img('Carretó', '2008-07-15 Construction wheelbarrow at Duke.jpg', 1, 'La roda és el fulcre i la càrrega és al mig.'),
      img('Trencanous', 'Casse-noix inox 03.jpg', 1, 'L\'articulació és a un extrem, la nou al mig i la mà a l\'altre extrem.'),
      img('Obridor d\'ampolles', 'Bottle Opener.jpg', 1, 'Recolza al centre del tap (fulcre); la vora del tap és entre el fulcre i la mà.'),
      img('Pinces', 'Surgical Tweezers.jpg', 2, 'La unió és el fulcre; els dits són al mig i la punta fa la resistència.'),
      img('Canya de pescar', 'Fly fishing rods.JPG', 2, 'Una mà fa de fulcre a l\'extrem, l\'altra estira al mig i el peix és a la punta.'),
    ],
  },
  {
    id: 'k02', topic: 'classifica', level: 1, type: 'classify', title: 'Quina màquina simple és?',
    text: 'Classifica cada mecanisme segons la màquina simple principal que fa servir.',
    cats: ['Palanca', 'Politja / polispast', 'Pla inclinat'],
    items: [
      { name: 'Grua d\'obra que aixeca maons', cat: 1, why: 'Fa servir cables i politges (sovint un polispast).' },
      { name: 'Rampa d\'accés per a cadires de rodes', cat: 2, why: 'Una superfície inclinada que permet pujar amb menys força.' },
      { name: 'Pou amb corriola per pujar la galleda', cat: 1, why: 'La corriola és una politja fixa.' },
      { name: 'Carretera de muntanya amb revolts', cat: 2, why: 'Els revolts allarguen el camí i redueixen la pendent: és un pla inclinat.' },
      { name: 'Rem d\'una barca', cat: 0, why: 'Gira al voltant d\'un punt (l\'escàlem): és una palanca.' },
      { name: 'Persiana enrotllable amb cinta', cat: 1, why: 'La cinta passa per una politja o corriola.' },
      { name: 'Grapadora', cat: 0, why: 'Gira al voltant d\'una articulació en un extrem.' },
      { name: 'Escales', cat: 2, why: 'Una escala és un pla inclinat «esglaonat».' },
    ],
  },
  {
    id: 'k03', topic: 'classifica', level: 2, type: 'choice', title: 'Conceptes clau',
    text: 'Respon les preguntes. Fixa\'t bé en les unitats i en el significat de cada magnitud.',
    questions: [
      { q: 'Una politja fixa ideal…', opts: ['redueix la força a la meitat', 'només canvia la direcció de la força', 'augmenta el treball'], ok: 1, why: 'Només té 1 ramal sustentant: F = R.' },
      { q: 'En un polispast, la força es calcula dividint la càrrega entre…', opts: ['el nombre total de politges', 'el nombre de ramals que sostenen el bloc mòbil', 'el nombre de politges fixes'], ok: 1, why: 'Compten els ramals que sostenen el bloc mòbil.' },
      { q: 'Una màquina simple ideal…', opts: ['estalvia treball', 'fa el mateix treball amb menys força i més distància', 'crea energia'], ok: 1, why: 'Conservació de l\'energia: F · d es manté.' },
      { q: 'El pes d\'un objecte de 10 kg és…', opts: ['10 kg', '98,1 N', '10 N'], ok: 1, why: 'P = m · g = 10 · 9,81 = 98,1 N.' },
      { q: 'Quina palanca té sempre avantatge mecànic més petit que 1?', opts: ['1r gènere', '2n gènere', '3r gènere'], ok: 2, why: 'A la de 3r gènere el braç de potència és més curt que el de resistència.' },
      { q: 'Un rendiment del 100 %…', opts: ['és habitual en màquines reals', 'només és possible en una màquina ideal sense fregament', 'vol dir que la màquina no fa treball'], ok: 1, why: 'A les màquines reals sempre hi ha pèrdues per fregament.' },
    ],
  },
];

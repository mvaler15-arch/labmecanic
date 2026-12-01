/**
 * Demostracions guiades. Cada pas aplica uns paràmetres a la simulació real
 * i, opcionalment, executa una acció (escombrat d'un paràmetre, pujar la càrrega…).
 * Els textos poden ser funcions del resultat físic actual (r) per mostrar valors calculats.
 */
import { fmt, G } from '../physics/units.js';

const N = (v, d = 0) => fmt(v, d);

export const DEMOS = [
  // ------------------------------------------------------------- PALANQUES
  {
    id: 'palanca-llarga', group: 'Palanques', scene: 'lever',
    title: 'Per què una palanca llarga facilita aixecar una càrrega',
    init: { barLength: 2, fulcrum: 0.5, loads: [{ x: 0.1, m: 80 }], effortX: 2, mode: 'auto' },
    steps: [
      { text: (r) => `Volem aixecar una caixa de 80 kg. El seu pes és <b>R = 80 · 9,81 = ${N(r.totalW)} N</b>.`, hl: 'resistencia' },
      { text: (r) => `Amb una barra de 2 m i el fulcre a 0,5 m, cal empènyer amb <b>${N(r.F)} N</b>.`, hl: 'potencia' },
      { text: 'Ara allarguem la barra i empenyem sempre per l\'extrem…', sweep: { from: 2, to: 6, ms: 3500, set: (v) => ({ barLength: v, effortX: v }) }, hl: 'braç-potencia' },
      { text: (r) => `Amb 6 m només calen <b>${N(r.F)} N</b>. El braç de potència és més llarg i fa el mateix moment amb menys força.` },
      { text: 'A canvi, la mà ha de recórrer més distància que la caixa. La palanca canvia força per distància.' },
    ],
  },
  {
    id: 'fulcre-resistencia', group: 'Palanques', scene: 'lever',
    title: 'Què passa en apropar el fulcre a la resistència',
    init: { barLength: 4, fulcrum: 2.2, loads: [{ x: 0.2, m: 60 }], effortX: 4, mode: 'auto' },
    steps: [
      { text: (r) => `El fulcre és al mig de la barra. La força necessària és <b>${N(r.F)} N</b>.`, hl: 'fulcre' },
      { text: 'Desplacem el fulcre cap a la càrrega. Observa les cotes blaves: dR s\'escurça i dF s\'allarga.', sweep: { from: 2.2, to: 0.6, ms: 3500, set: (v) => ({ fulcrum: v }) } },
      { text: (r) => `Ara només cal <b>${N(r.F)} N</b>. Avantatge mecànic: ${N(r.ma, 1)}.`, hl: 'braç-resistencia' },
      { text: 'Si portem el fulcre a l\'altre costat passa el contrari: cal més força que el pes.', sweep: { from: 0.6, to: 3.2, ms: 3000, set: (v) => ({ fulcrum: v }) } },
      { text: (r) => `Amb el fulcre a prop de la mà, calen <b>${N(r.F)} N</b>, més que el pes (${N(r.totalW)} N).` },
    ],
  },
  {
    id: 'balanci', group: 'Palanques', scene: 'lever',
    title: 'Com s\'equilibren dos objectes de masses diferents',
    init: { barLength: 4, fulcrum: 2, loads: [{ x: 0.4, m: 30 }, { x: 3.0, m: 60 }], effortX: 2, mode: 'manual', F: 0, showEffort: false },
    steps: [
      { text: 'Un balancí: a l\'esquerra, una persona de 30 kg; a la dreta, una de 60 kg. Ara el balancí s\'inclina cap a la dreta.' },
      { text: 'La persona més pesant s\'apropa al centre…', sweep: { from: 3.0, to: 2.8, ms: 2500, set: (v, p) => ({ loads: [p.loads[0], { ...p.loads[1], x: v }] }) } },
      { text: 'Equilibri! 30 kg a 1,6 m i 60 kg a 0,8 m: <b>30 · 1,6 = 60 · 0,8</b>. Els moments s\'igualen.' },
      { text: 'El doble de massa només necessita la meitat de distància al fulcre.' },
    ],
  },
  {
    id: 'tres-generes', group: 'Palanques', scene: 'lever',
    title: 'Diferències entre els tres gèneres de palanques',
    init: { barLength: 4, fulcrum: 1, loads: [{ x: 0.3, m: 40 }], effortX: 3.8, mode: 'auto' },
    steps: [
      { text: '<b>1r gènere:</b> el fulcre és entre la potència i la resistència (balancí, tisores).', hl: 'fulcre' },
      { text: (r) => `Aquí cal ${N(r.F)} N per a ${N(r.totalW)} N. Segons on posem el fulcre, l'avantatge pot ser més gran o més petit que 1.` },
      { text: '<b>2n gènere:</b> la resistència és entre el fulcre i la potència (carretó, trencanous).', set: { barLength: 4, fulcrum: 0.2, loads: [{ x: 1.2, m: 40 }], effortX: 3.8 }, hl: 'resistencia' },
      { text: (r) => `Sempre cal menys força que la resistència: ${N(r.F)} N < ${N(r.totalW)} N.` },
      { text: '<b>3r gènere:</b> la potència és entre el fulcre i la resistència (pinces, braç).', set: { barLength: 4, fulcrum: 0.2, loads: [{ x: 3.8, m: 10 }], effortX: 1.4 }, hl: 'potencia' },
      { text: (r) => `Cal més força que la resistència (${N(r.F)} N > ${N(r.totalW)} N), però l'extrem es mou més ràpid i amb més precisió.` },
    ],
  },
  {
    id: 'tisores', group: 'Palanques', scene: 'lever',
    title: 'Funcionament d\'unes tisores',
    init: { barLength: 0.3, fulcrum: 0.15, loads: [{ x: 0.28, m: 2 }], effortX: 0.02, mode: 'auto' },
    steps: [
      { text: 'Unes tisores són dues palanques de <b>1r gènere</b> unides pel cargol, que fa de fulcre.', hl: 'fulcre' },
      { text: 'Els dits fan la potència a l\'anella; el paper fa la resistència a les fulles.', hl: 'potencia' },
      { text: (r) => `Si tallem amb la punta, cal ${N(r.F, 1)} N per vèncer la resistència del material.`, hl: 'resistencia' },
      { text: 'Ara apropem el material al cargol…', sweep: { from: 0.28, to: 0.19, ms: 3000, set: (v, p) => ({ loads: [{ ...p.loads[0], x: v }] }) } },
      { text: (r) => `Ara només cal ${N(r.F, 1)} N. Per això el cartró gruixut es talla a prop del cargol.` },
    ],
  },
  {
    id: 'carretilla', group: 'Palanques', scene: 'lever',
    title: 'Funcionament d\'una carretilla',
    init: { barLength: 1.6, fulcrum: 0, loads: [{ x: 0.45, m: 70 }], effortX: 1.6, mode: 'auto' },
    steps: [
      { text: 'La carretilla és una palanca de <b>2n gènere</b>. L\'eix de la roda és el fulcre.', hl: 'fulcre' },
      { text: 'La càrrega és entre la roda i els mànecs.', hl: 'resistencia' },
      { text: (r) => `Per aixecar ${N(r.totalW)} N de terra (70 kg) només cal estirar amunt amb <b>${N(r.F)} N</b>.`, hl: 'potencia' },
      { text: 'Si la càrrega es col·loca a prop de la roda, encara costa menys.', sweep: { from: 0.45, to: 0.2, ms: 2500, set: (v, p) => ({ loads: [{ ...p.loads[0], x: v }] }) } },
      { text: (r) => `Ara: ${N(r.F)} N. Carrega sempre la carretilla a prop de la roda!` },
    ],
  },
  {
    id: 'brac', group: 'Palanques', scene: 'lever',
    title: 'El braç humà com a palanca',
    init: { barLength: 0.36, fulcrum: 0, loads: [{ x: 0.35, m: 5 }], effortX: 0.04, mode: 'auto' },
    steps: [
      { text: 'L\'avantbraç és una palanca de <b>3r gènere</b>: el colze és el fulcre.', hl: 'fulcre' },
      { text: 'El bíceps s\'insereix a uns 4 cm del colze i estira cap amunt.', hl: 'potencia' },
      { text: (r) => `Sostenir 5 kg a la mà (${N(r.totalW)} N) obliga el bíceps a fer <b>${N(r.F)} N</b>: unes ${N(r.F / r.totalW)} vegades més!`, hl: 'resistencia' },
      { text: 'A canvi, un petit escurçament del múscul fa que la mà recorri un gran arc ràpidament. El cos prioritza velocitat i amplitud de moviment.' },
    ],
  },
  // ------------------------------------------------------------- POLITGES
  {
    id: 'politja-fixa', group: 'Politges', scene: 'pulley',
    title: 'Per què una politja fixa no redueix la força',
    init: { config: 'fixa', mass: 100 / G, target: 2, showStrands: true },
    steps: [
      { text: 'Una politja fixa penja del sostre. La càrrega pesa <b>100 N</b>.' },
      { text: 'Estirem la corda cap avall…', action: 'lift', target: 2 },
      { text: (r) => `Cal fer <b>${N(r.F)} N</b>: la mateixa força que el pes. Només hi ha <b>1 ramal</b> que sosté la càrrega.` },
      { text: (r) => `La càrrega ha pujat ${N(r.h, 1)} m i hem recollit ${N(r.rope, 1)} m de corda: la mateixa distància.` },
      { text: 'Aleshores, per a què serveix? Canvia la <b>direcció</b>: estirar cap avall és més còmode i podem ajudar-nos del nostre pes.' },
    ],
  },
  {
    id: 'politja-mobil', group: 'Politges', scene: 'pulley',
    title: 'Com funciona una politja mòbil',
    init: { config: 'mobil-fixa', mass: 100 / G, target: 1.5, showStrands: true },
    steps: [
      { text: 'La politja mòbil puja amb la càrrega. Un extrem de la corda està lligat al sostre.' },
      { text: 'Els dos ramals marcats sostenen el bloc mòbil. Cadascun en fa la meitat.' },
      { text: 'Estirem…', action: 'lift', target: 1.5 },
      { text: (r) => `Força: <b>${N(r.F)} N</b>, la meitat de 100 N. Però per pujar ${N(r.h, 1)} m hem recollit <b>${N(r.rope, 1)} m</b> de corda.` },
      { text: 'La politja fixa de dalt només canvia la direcció: no afegeix cap ramal sustentant.' },
    ],
  },
  {
    id: 'polispast', group: 'Politges', scene: 'pulley',
    title: 'Com es reparteix la força en un polispast',
    init: { config: 'polispast-3', mass: 600 / G, target: 1.5, showStrands: true },
    steps: [
      { text: 'Càrrega de 600 N. Polispast amb la corda ancorada al bloc mòbil: <b>3 ramals</b> el sostenen.' },
      { text: (r) => `F = 600 / 3 = <b>${N(r.F)} N</b>.`, action: 'lift', target: 1.5 },
      { text: 'Ara 4 ramals sustentants (2 politges fixes i 2 de mòbils).', set: { config: 'polispast-4' }, action: 'lift', target: 1.5 },
      { text: (r) => `F = 600 / 4 = <b>${N(r.F)} N</b>.` },
      { text: 'I amb 6 ramals…', set: { config: 'polispast-6' }, action: 'lift', target: 1.5 },
      { text: (r) => `F = 600 / 6 = <b>${N(r.F)} N</b>. La força es reparteix entre els ramals que sostenen el bloc mòbil, no entre totes les politges.` },
    ],
  },
  {
    id: 'forca-corda', group: 'Politges', scene: 'pulley',
    title: 'Relació entre força i longitud de corda',
    init: { config: 'fixa', mass: 200 / G, target: 1, showStrands: true },
    steps: [
      { text: 'Pugem 200 N exactament 1 m amb diferents sistemes.', action: 'lift', target: 1 },
      { text: (r) => `1 ramal: F = ${N(r.F)} N i corda recollida = <b>${N(r.rope, 1)} m</b>.` },
      { text: 'Politja mòbil (2 ramals)…', set: { config: 'mobil-fixa' }, action: 'lift', target: 1 },
      { text: (r) => `2 ramals: F = ${N(r.F)} N i corda = <b>${N(r.rope, 1)} m</b>.` },
      { text: 'Polispast de 4 ramals…', set: { config: 'polispast-4' }, action: 'lift', target: 1 },
      { text: (r) => `4 ramals: F = ${N(r.F)} N i corda = <b>${N(r.rope, 1)} m</b>. La força es divideix per n i la corda es multiplica per n.` },
    ],
  },
  // ------------------------------------------------------------- PLA INCLINAT
  {
    id: 'inclinacio', group: 'Pla inclinat', scene: 'incline',
    title: 'Com influeix la inclinació d\'una rampa',
    init: { L: 5, h: 0.5, mass: 40, show: { P: true, F: true, Ppar: true } },
    steps: [
      { text: (r) => `Rampa de 5 m molt suau (${N(r.angle, 1)}°). Cal <b>${N(r.F)} N</b> per pujar 40 kg (${N(r.P)} N).` },
      { text: 'Mantenim la longitud i augmentem la inclinació…', sweep: { from: 0.5, to: 4, ms: 4000, set: (v) => ({ h: v }) } },
      { text: (r) => `Ara la rampa fa ${N(r.angle, 1)}° i cal <b>${N(r.F)} N</b>. La fletxa discontínua (P∥) és la part del pes que tira rampa avall.` },
      { text: 'Com més inclinada, més gran és P · sin α i més força cal. A 90° seria aixecar-la verticalment.' },
    ],
  },
  {
    id: 'vertical-rampa', group: 'Pla inclinat', scene: 'incline',
    title: 'Aixecar verticalment o utilitzar una rampa',
    init: { L: 1.6, h: 1.38, mass: 50, show: { P: true, F: true, Ppar: false } },
    steps: [
      { text: (r) => `Pujar 50 kg (${N(r.P)} N) quasi verticalment (${N(r.angle)}°) demana ${N(r.F)} N.`, action: 'push' },
      { text: (r) => `Treball: F · L = ${N(r.F)} · ${N(1.6, 1)} ≈ <b>${N(r.F * 1.6)} J</b>.` },
      { text: 'Ara amb una rampa llarga fins a la mateixa altura.', set: { L: 6, h: 1.38 }, action: 'reset' },
      { text: (r) => `Força: només <b>${N(r.F)} N</b>.`, action: 'push' },
      { text: (r) => `Treball: ${N(r.F)} · 6 ≈ <b>${N(r.F * 6)} J</b>. El mateix! El treball ideal és P · h = ${N(r.workIdeal)} J en tots dos casos.` },
    ],
  },
  {
    id: 'fregament', group: 'Pla inclinat', scene: 'incline',
    title: 'Influència del fregament',
    init: { L: 5, h: 1.8, mass: 30, friction: false, muS: 0.4, muK: 0.3, show: { P: true, F: true, Ppar: true, Fr: true } },
    steps: [
      { text: (r) => `Sense fregament, per pujar a velocitat constant cal <b>${N(r.F)} N</b>.`, action: 'push' },
      { text: 'Afegim fregament de fusta sobre fusta (μ ≈ 0,3).', set: { friction: true }, action: 'reset' },
      { text: (r) => `Ara cal <b>${N(r.FupKinetic)} N</b>: el fregament (fletxa ataronjada) s'oposa al moviment.`, action: 'push' },
      { text: (r) => `Treball fet: ${N(r.FupKinetic * 5)} J; treball útil: ${N(r.workIdeal)} J. Rendiment: <b>${N(r.efficiency * 100)} %</b>. La resta es converteix en calor.` },
      { text: 'Però el fregament també ajuda: sense força, el bloc es queda quiet perquè tan α és més petita que el coeficient de fregament estàtic.', set: { mode: 'manual', F: 0, s: 2.6 } },
      { text: 'Sense fregament, el mateix bloc lliscaria avall.', set: { friction: false } },
    ],
  },
  {
    id: 'energia', group: 'Conservació de l\'energia', scene: 'pulley',
    title: 'Conservació de l\'energia en les màquines simples',
    init: { config: 'polispast-4', mass: 400 / G, target: 2, showStrands: true },
    steps: [
      { text: 'Les màquines simples <b>no creen energia</b>. Comprovem-ho pujant 400 N a 2 m.' },
      { text: 'Amb un polispast de 4 ramals…', action: 'lift', target: 2 },
      { text: (r) => `Força ${N(r.F)} N × corda ${N(r.rope)} m = <b>${N(r.workIn)} J</b>.` },
      { text: (r) => `Pes ${N(r.R)} N × altura ${N(r.h)} m = <b>${N(r.workOut)} J</b>. Treball fet = treball útil.` },
      { text: 'Amb una politja fixa la força seria 400 N, però la corda només 2 m: també 800 J.', set: { config: 'fixa' }, action: 'lift', target: 2 },
      { text: 'Guanyem comoditat (menys força) però no treball. En una màquina real, a més, part del treball es perd per fregament.' },
    ],
  },
];

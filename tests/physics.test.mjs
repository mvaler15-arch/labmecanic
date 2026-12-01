// Proves unitàries del motor físic. Executa: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { G, weight } from '../js/physics/units.js';
import { requiredEffort, analyzeLever, leverGenre, stepLever, leverLimits } from '../js/physics/lever.js';
import { PULLEY_CONFIGS, analyzePath, solvePulley, pulleyForce } from '../js/physics/pulley.js';
import { inclineIdealForce, inclineForces, geometry, stepIncline } from '../js/physics/incline.js';

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test('1. Palanca: R=100 N a 0,5 m, braç de potència 2 m → F = 25 N', () => {
  close(requiredEffort(100, 0.5, 2), 25);
});

test('2. Palanca amb moments iguals: equilibri estàtic', () => {
  const m = 100 / G; // càrrega de 100 N
  const r = analyzeLever({ fulcrum: 1, loads: [{ x: 0.5, m }], effort: { x: 3, F: 25, dir: -1 } });
  assert.equal(r.state, 'equilibri');
  close(r.net, 0, 1e-9);
  // i l'evolució dinàmica no la mou
  let st = { theta: 0, omega: 0 };
  const cfg = { fulcrum: 1, loads: [{ x: 0.5, m }], effort: { x: 3, F: 25, dir: -1 } };
  for (let i = 0; i < 200; i++) st = stepLever(st, cfg, 1 / 60, { min: -0.4, max: 0.4 });
  close(st.theta, 0, 1e-9);
});

test('Palanca: estats aixeca / no aixeca / contrari', () => {
  const m = 100 / G;
  const base = { fulcrum: 1, loads: [{ x: 0.5, m }] };
  assert.equal(analyzeLever({ ...base, effort: { x: 3, F: 30, dir: -1 } }).state, 'aixeca');
  assert.equal(analyzeLever({ ...base, effort: { x: 3, F: 20, dir: -1 } }).state, 'no-aixeca');
  assert.equal(analyzeLever({ ...base, effort: { x: 3, F: 20, dir: 1 } }).state, 'contrari');
  const auto = analyzeLever({ ...base, effort: { x: 3, F: null, dir: 1 } });
  close(auto.F, 25); assert.equal(auto.dir, -1); assert.equal(auto.state, 'equilibri');
});

test('Palanca: classificació de gèneres', () => {
  assert.equal(leverGenre(1, 0, 3), 1);
  assert.equal(leverGenre(0, 1, 3), 2);
  assert.equal(leverGenre(0, 3, 1), 3);
  assert.equal(leverGenre(1, 1, 3), 0);
});

test('Palanca: força sobre el fulcre → infinita, sense divisió per zero', () => {
  assert.equal(requiredEffort(100, 0.5, 0), Infinity);
  assert.throws(() => requiredEffort(-1, 0.5, 2));
});

test('Palanca: límits angulars coherents', () => {
  const l = leverLimits(4, 1, 0.5);
  close(l.max, Math.asin(0.5));
  close(l.min, -Math.asin(0.5 / 3));
});

test('3. Politja fixa ideal: 100 N → 100 N', () => {
  const cfg = PULLEY_CONFIGS.find((c) => c.id === 'fixa');
  const r = solvePulley({ path: cfg.path, mass: 100 / G });
  assert.equal(r.n, 1); close(r.F, 100);
});

test('4. Politja mòbil ideal (2 ramals): 100 N → 50 N', () => {
  for (const id of ['mobil', 'mobil-fixa']) {
    const cfg = PULLEY_CONFIGS.find((c) => c.id === id);
    const r = solvePulley({ path: cfg.path, mass: 100 / G });
    assert.equal(r.n, 2); close(r.F, 50);
    close(r.rope, 2); // corda recollida doble per pujar 1 m
  }
});

test('5. Polispast ideal de 4 ramals: 100 N → 25 N', () => {
  const cfg = PULLEY_CONFIGS.find((c) => c.id === 'polispast-4');
  const r = solvePulley({ path: cfg.path, mass: 100 / G });
  assert.equal(r.n, 4); close(r.F, 25); close(pulleyForce(100, 4), 25);
});

test('Politges: el nombre de ramals surt del recorregut, no del nombre de politges', () => {
  for (const c of PULLEY_CONFIGS) assert.equal(analyzePath(c.path).n, c.n, c.id);
  // mòbil + fixa: 2 politges però 2 ramals; polispast-3: 3 politges i 3 ramals
  assert.equal(analyzePath(['anchor-top', 'bottom', 'top', 'hand-down']).n, 2);
});

test('Politges: configuracions no funcionals detectades', () => {
  assert.equal(analyzePath(['top', 'hand-down']).valid, false);
  assert.equal(analyzePath(['anchor-top', 'top', 'hand-down']).valid, false); // sense càrrega
  assert.equal(analyzePath(['anchor-top', 'bottom', 'bottom', 'hand-up']).valid, false);
});

test('Politges: conservació del treball en sistema ideal', () => {
  for (const c of PULLEY_CONFIGS) {
    const r = solvePulley({ path: c.path, mass: 20, h: 1.5 });
    close(r.workIn, r.workOut, 1e-9);
  }
});

test('6. Pla inclinat L=5 m, h=1 m, R=100 N → F = 20 N', () => {
  close(inclineIdealForce(100, 1, 5), 20);
  const geo = geometry({ L: 5, h: 1 });
  const f = inclineForces({ mass: 100 / G, angle: geo.angle, L: 5 });
  close(f.Fideal, 20, 1e-9);
});

test('7. Treball ideal per elevar 100 N a 1 m = 100 J (rampa o vertical)', () => {
  const geo = geometry({ L: 5, h: 1 });
  const f = inclineForces({ mass: 100 / G, angle: geo.angle, L: 5 });
  close(f.Fideal * 5, 100, 1e-9); // amb rampa
  close(weight(100 / G) * 1, 100, 1e-9); // vertical
  close(f.workIdeal, 100, 1e-9);
});

test('8. Pla de 30° sense fregament, 100 N → F = 50 N', () => {
  const f = inclineForces({ mass: 100 / G, angle: 30 });
  close(f.Fideal, 50, 1e-9);
});

test('Pla inclinat: geometria impossible rebutjada', () => {
  assert.throws(() => geometry({ L: 2, h: 3 }));
  assert.throws(() => inclineIdealForce(100, 6, 5));
  assert.throws(() => geometry({ L: 0, h: 0 }));
});

test('Pla inclinat: fregament estàtic manté el bloc i el cinètic s\'oposa', () => {
  const p = { mass: 10, angle: 20, L: 4, muS: 0.5, muK: 0.4 };
  let st = { s: 0, v: 0 };
  for (let i = 0; i < 100; i++) st = stepIncline(st, p, 0, 1 / 60); // tan20°=0,36 < 0,5
  close(st.s, 0, 1e-9);
  const f = inclineForces(p);
  // amb F = força cinètica i velocitat inicial, velocitat constant
  st = { s: 0, v: 0.5 };
  for (let i = 0; i < 60; i++) st = stepIncline(st, p, f.FupKinetic, 1 / 60);
  close(st.v, 0.5, 1e-9);
});

test('Balancí: dues masses en equilibri (m1·d1 = m2·d2) sense potència', () => {
  const r = analyzeLever({ fulcrum: 2, loads: [{ x: 0.5, m: 40 }, { x: 3.2, m: 50 }], effort: { x: 2, F: 0, dir: 1 } });
  assert.equal(r.state, 'equilibri');
  const r2 = analyzeLever({ fulcrum: 2, loads: [{ x: 0.5, m: 40 }, { x: 3.5, m: 50 }], effort: { x: 2, F: 0, dir: 1 } });
  assert.equal(r2.state, 'desequilibri');
});

// ---------------------------------------------------------------- Banc d'activitats
import { ACTIVITIES } from '../js/data/activities.js';

test('Activitats: identificadors únics i solucions vàlides', () => {
  const ids = new Set();
  for (const a of ACTIVITIES) {
    assert.ok(!ids.has(a.id), `id repetit ${a.id}`); ids.add(a.id);
    if (!a.type) {
      const s = a.solve();
      assert.equal(s.ans.length, a.ask.length, a.id);
      s.ans.forEach((v, i) => {
        assert.ok(Number.isFinite(v) && v >= 0, `${a.id}: resposta no vàlida`);
        if (a.ask[i].int) assert.ok(Number.isInteger(v), `${a.id}: ha de ser enter`);
      });
      assert.ok(s.steps.length > 0 && s.steps.every((t) => !/NaN|undefined|Infinity/.test(t)), `${a.id}: passos`);
    } else if (a.type === 'classify') {
      a.items.forEach((it) => assert.ok(it.cat >= 0 && it.cat < a.cats.length, `${a.id}: ${it.name}`));
    } else {
      a.questions.forEach((q) => assert.ok(q.ok >= 0 && q.ok < q.opts.length));
    }
  }
  assert.ok(ACTIVITIES.length >= 40);
});

test('Activitats: valors de referència', () => {
  const get = (id) => ACTIVITIES.find((a) => a.id === id).solve().ans;
  close(get('p01')[0], 1, 1e-9);
  close(get('p02')[0], 100, 1e-9);
  close(get('q02')[0], 200, 1e-9);
  assert.equal(get('q04')[0], 5);
  assert.equal(get('q05')[0], 4);
  close(get('i01')[0], 200, 1e-9);
  close(get('w01')[0], 12, 1e-9);
  close(get('t04')[0], 13500, 1e-9);
  close(get('c02')[2], 16, 1e-9);
  close(get('q07')[3], 81.75, 1e-9);
});

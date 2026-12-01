/** Demostracions guiades: llista i reproductor pas a pas. */
import { h, icon } from '../ui/dom.js';
import { DEMOS } from '../data/demos.js';
import { createLeverScene } from '../scenes/lever-scene.js';
import { createPulleyScene } from '../scenes/pulley-scene.js';
import { createInclineScene } from '../scenes/incline-scene.js';
import { fmt } from '../physics/units.js';
import { store, markDemo, markVisited, reducedMotion } from '../state.js';
import { toggleFullscreen, sleep } from './common.js';

export function demosView(main, id) {
  if (id) {
    const demo = DEMOS.find((d) => d.id === id);
    if (demo) return player(main, demo);
  }
  const groups = [...new Set(DEMOS.map((d) => d.group))];
  const page = h('div', { class: 'page view-enter' },
    h('div', { class: 'eyebrow' }, 'Per a la pissarra digital'),
    h('h1', { class: 'page-title' }, 'Demostracions guiades'),
    h('p', { class: 'lead' }, 'Escenes interactives dividides en passos, generades amb les mateixes simulacions de l\'aplicació. Pots pausar-les en qualsevol moment i manipular l\'escena.'),
    groups.map((g) => [
      h('h2', { class: 'demo-group-title' }, g),
      h('div', { class: 'demo-grid' }, DEMOS.filter((d) => d.group === g).map((d) => h('a', { class: 'demo-card', href: `#/demostracions/${d.id}` },
        h('span', { class: 'num' }, `Demostració ${DEMOS.indexOf(d) + 1}`),
        h('b', {}, d.title),
        h('span', { class: 'meta' }, `${d.steps.length} passos`, store.progress.demos[d.id] ? h('span', { class: 'done' }, '✓ Vista') : '')))),
    ]),
  );
  main.append(page);
  return null;
}

function makeScene(type, container, init) {
  if (type === 'lever') return createLeverScene(container, { ...init, interactive: true });
  if (type === 'pulley') return createPulleyScene(container, init);
  return createInclineScene(container, init);
}

function player(main, demo) {
  const idx = DEMOS.indexOf(demo);
  const stage = h('div', { class: 'stage' });
  let scene = makeScene(demo.scene, stage, demo.init);
  let step = -1;
  let playing = false;
  let speed = 1;
  let token = 0; // invalida accions en curs quan es canvia de pas
  let labelsOn = true;

  const dots = h('div', { class: 'step-dots', role: 'tablist', 'aria-label': 'Passos' });
  const stepText = h('div', { class: 'demo-step-text', 'aria-live': 'polite' });
  const counter = h('span', { class: 'chip' });
  const values = h('dl', { class: 'results', style: { marginTop: '18px' } });
  const pausedHint = h('p', { class: 'hint', style: { marginTop: '16px' } }, 'Demostració en pausa: pots arrossegar els elements de l\'escena per provar altres valors. Prem «Reprèn» o canvia de pas per continuar.');

  const playBtn = h('button', { class: 'btn primary', onclick: () => (playing ? pause() : play()) });
  const prevBtn = h('button', { class: 'btn', 'aria-label': 'Pas anterior', onclick: () => go(step - 1) }, icon('prev'), 'Anterior');
  const nextBtn = h('button', { class: 'btn', 'aria-label': 'Pas següent', onclick: () => go(step + 1) }, 'Següent', icon('next'));
  const resetBtn = h('button', { class: 'btn ghost', onclick: () => restart() }, icon('reset'), 'Reinicia');
  const speedSel = h('select', { 'aria-label': 'Velocitat', onchange: (e) => { speed = +e.target.value; scene.setSpeed?.(speed); if (demo.scene === 'incline') scene.set({ speed }); } },
    [['0.5', '0,5×'], ['1', '1×'], ['1.5', '1,5×'], ['2', '2×']].map(([v, t]) => h('option', { value: v, selected: v === '1' }, t)));
  const labelsBtn = h('button', { class: 'btn ghost', 'aria-pressed': 'true', onclick: () => { labelsOn = !labelsOn; labelsBtn.setAttribute('aria-pressed', String(labelsOn)); scene.set({ showLabels: labelsOn }); } }, icon('tag'), 'Etiquetes');

  const prevDemo = DEMOS[idx - 1], nextDemo = DEMOS[idx + 1];
  const el = h('div', { class: 'demo-player view-enter' },
    h('div', { class: 'demo-top' },
      h('a', { class: 'btn ghost small', href: '#/demostracions' }, icon('prev'), 'Totes'),
      h('h1', {}, demo.title), counter,
      h('span', { style: { marginLeft: 'auto', display: 'flex', gap: '6px' } },
        prevDemo ? h('a', { class: 'btn small ghost', href: `#/demostracions/${prevDemo.id}`, title: prevDemo.title }, icon('prev')) : null,
        nextDemo ? h('a', { class: 'btn small ghost', href: `#/demostracions/${nextDemo.id}`, title: nextDemo.title }, icon('next')) : null,
        h('button', { class: 'icon-btn', title: 'Pantalla completa', 'aria-label': 'Pantalla completa', onclick: toggleFullscreen }, icon('expand')))),
    h('div', { class: 'demo-body' }, stage,
      h('aside', { class: 'demo-side' }, dots, stepText, pausedHint, values)),
    h('div', { class: 'demo-controls' }, prevBtn, playBtn, nextBtn, resetBtn, h('span', { class: 'spacer' }),
      h('label', {}, 'Velocitat', speedSel), labelsBtn),
  );
  main.append(el);

  demo.steps.forEach((_, i) => dots.append(h('button', { role: 'tab', 'aria-label': `Pas ${i + 1}`, onclick: () => go(i) })));

  function renderPlay() {
    playBtn.replaceChildren(icon(playing ? 'pause' : 'play'), playing ? 'Pausa' : (step < 0 ? 'Comença' : step >= demo.steps.length - 1 ? 'Torna a veure' : 'Reprèn'));
    pausedHint.style.display = !playing && step >= 0 ? '' : 'none';
  }

  function textOf(s) { return typeof s.text === 'function' ? s.text(scene.result) : s.text; }

  async function runStep(i) {
    const my = ++token;
    const s = demo.steps[i];
    step = i;
    [...dots.children].forEach((d, j) => { d.className = j < i ? 'done' : j === i ? 'cur' : ''; d.setAttribute('aria-selected', String(j === i)); });
    counter.textContent = `Pas ${i + 1} de ${demo.steps.length}`;
    prevBtn.disabled = i <= 0;
    nextBtn.disabled = i >= demo.steps.length - 1;
    if (s.set) {
      const patch = typeof s.set === 'function' ? s.set(scene.params) : s.set;
      if (demo.scene === 'lever') scene.set(patch, { resetAngle: true }); else scene.set(patch);
    }
    if (demo.scene === 'lever') scene.highlight(s.hl || null);
    if (s.action === 'reset') scene.reset?.();
    stepText.innerHTML = textOf(s);

    if (s.sweep) {
      const { from, to, ms } = s.sweep;
      const dur = reducedMotion() ? 0 : ms / speed;
      const t0 = performance.now();
      while (my === token) {
        const t = dur ? Math.min(1, (performance.now() - t0) / dur) : 1;
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        scene.set(s.sweep.set(from + (to - from) * e, scene.params));
        if (t >= 1) break;
        await sleep(16);
      }
    }
    if (s.action === 'lift') {
      scene.setHeight(0);
      await new Promise((res) => scene.lift(s.target, res));
    }
    if (s.action === 'push') await new Promise((res) => scene.push(res));
    if (my !== token) return false;
    stepText.innerHTML = textOf(s); // actualitza valors calculats després de l'acció
    updateValues();
    if (i === demo.steps.length - 1) { markDemo(demo.id); }
    return true;
  }

  async function play() {
    playing = true; renderPlay();
    if (step >= demo.steps.length - 1) { restart(true); return; }
    if (step < 0) step = -1;
    while (playing && step < demo.steps.length - 1) {
      const ok = await runStep(step + 1);
      if (!ok || !playing) return;
      const words = stepText.textContent.split(/\s+/).length;
      const wait = (1800 + words * 230) / speed;
      const my = token;
      await sleep(wait);
      if (my !== token) return;
    }
    playing = false; renderPlay();
  }
  function pause() { playing = false; token++; renderPlay(); }
  function go(i) {
    if (i < 0 || i >= demo.steps.length) return;
    playing = false; renderPlay();
    runStep(i);
  }
  function restart(autoplay = false) {
    token++;
    playing = false;
    scene.destroy();
    scene = makeScene(demo.scene, stage, demo.init);
    if (!labelsOn) scene.set({ showLabels: false });
    scene.setSpeed?.(speed);
    if (demo.scene === 'incline') scene.set({ speed });
    step = -1;
    [...dots.children].forEach((d) => { d.className = ''; });
    counter.textContent = `${demo.steps.length} passos`;
    stepText.innerHTML = `<span style="color:var(--text-2)">Prem <b>Comença</b> per iniciar la demostració o fes clic sobre un pas.</span>`;
    updateValues();
    renderPlay();
    if (autoplay) play();
  }

  function updateValues() {
    const r = scene.result;
    if (!r) return;
    let rows = [];
    if (demo.scene === 'lever') rows = [['Resistència total', `${fmt(r.totalW, 1)} N`], ['Força (F)', Number.isFinite(r.F) ? `${fmt(r.F, 1)} N` : '—'], ['Braç de potència', `${fmt(Math.abs(r.dF), 2)} m`], ['Gènere', r.genre ? `${r.genre}r`.replace('2r', '2n') : '—']];
    if (demo.scene === 'pulley') rows = [['Càrrega (R)', `${fmt(r.R, 1)} N`], ['Ramals sustentants', String(r.n)], ['Força (F)', `${fmt(r.F, 1)} N`], ['Altura', `${fmt(r.h, 2)} m`], ['Corda recollida', `${fmt(r.rope, 2)} m`]];
    if (demo.scene === 'incline') rows = [['Pes (P)', `${fmt(r.P, 1)} N`], ['Inclinació', `${fmt(r.angle, 1)}°`], ['Força (F)', `${fmt(r.F, 1)} N`], ['Treball útil P·h', `${fmt(r.workIdeal, 0)} J`]];
    values.replaceChildren(...rows.flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]));
  }
  const iv = setInterval(updateValues, 250);

  const onKey = (e) => {
    if (e.target.closest('input, select, textarea')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(step + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(step - 1); }
    if (e.key === ' ' && e.target === document.body) { e.preventDefault(); playing ? pause() : play(); }
  };
  document.addEventListener('keydown', onKey);
  restart();
  markVisited(`demostracions/${demo.id}`);
  return () => { token++; playing = false; clearInterval(iv); document.removeEventListener('keydown', onKey); scene.destroy(); };
}

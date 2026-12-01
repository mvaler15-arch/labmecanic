/** Formulari interactiu: fórmula, variables, condicions, figura, exemple i calculadora. */
import { h, icon } from '../ui/dom.js';
import { FORMULAS, solveProduct } from '../data/formulas.js';
import { fmt } from '../physics/units.js';
import { markVisited } from '../state.js';

const FIGS = {
  weight: '<svg viewBox="0 0 120 90"><rect x="40" y="20" width="40" height="36" rx="3" fill="var(--c-load)"/><line x1="60" y1="38" x2="60" y2="78" stroke="var(--c-load)" stroke-width="3.5"/><path d="M53 72 L60 84 L67 72" fill="none" stroke="var(--c-load)" stroke-width="3.5"/><text x="70" y="78" font-family="var(--mono)" font-size="12" fill="var(--c-load)">P</text></svg>',
  lever: '<svg viewBox="0 0 160 90"><path d="M50 52 L40 80 L60 80Z" fill="var(--c-fulcrum)"/><rect x="10" y="46" width="140" height="7" fill="var(--c-struct)"/><rect x="16" y="28" width="20" height="18" fill="var(--c-load)"/><line x1="140" y1="10" x2="140" y2="40" stroke="var(--c-effort)" stroke-width="3"/><path d="M134 36 L140 46 L146 36Z" fill="var(--c-effort)"/><g stroke="var(--c-dist)" stroke-width="1.3"><line x1="26" y1="64" x2="50" y2="64"/><line x1="50" y1="64" x2="140" y2="64"/></g><text x="32" y="76" font-size="10" fill="var(--c-dist)" font-family="var(--mono)">dR</text><text x="92" y="76" font-size="10" fill="var(--c-dist)" font-family="var(--mono)">dF</text></svg>',
  pulley: '<svg viewBox="0 0 120 90"><rect x="30" y="2" width="60" height="6" fill="var(--c-struct)"/><circle cx="60" cy="18" r="9" fill="none" stroke="var(--c-struct-dark)" stroke-width="2.5"/><circle cx="60" cy="52" r="9" fill="none" stroke="var(--c-struct)" stroke-width="2.5"/><g stroke="var(--rope)" stroke-width="2"><line x1="51" y1="18" x2="51" y2="52"/><line x1="69" y1="18" x2="69" y2="52"/><line x1="78" y1="8" x2="78" y2="80"/></g><rect x="48" y="64" width="24" height="18" fill="var(--c-load)"/></svg>',
  incline: '<svg viewBox="0 0 160 90"><path d="M10 80 L150 80 L150 25Z" fill="color-mix(in srgb,var(--c-struct) 25%,transparent)" stroke="var(--c-struct-dark)" stroke-width="2"/><rect x="70" y="46" width="18" height="18" fill="var(--c-load)" transform="rotate(-21 79 55)"/><text x="72" y="40" font-size="11" fill="var(--c-dist)" font-family="var(--mono)">L</text><text x="154" y="56" font-size="11" fill="var(--c-dist)" font-family="var(--mono)">h</text><path d="M38 80 A28 28 0 0 0 36 70" fill="none" stroke="var(--c-fulcrum)" stroke-width="2"/></svg>',
  work: '<svg viewBox="0 0 160 90"><line x1="10" y1="80" x2="150" y2="80" stroke="var(--ground)" stroke-width="3"/><rect x="20" y="52" width="26" height="26" fill="var(--c-load)"/><line x1="50" y1="65" x2="90" y2="65" stroke="var(--c-effort)" stroke-width="3"/><path d="M86 59 L96 65 L86 71Z" fill="var(--c-effort)"/><g stroke="var(--c-dist)" stroke-width="1.3"><line x1="33" y1="40" x2="120" y2="40"/><line x1="33" y1="35" x2="33" y2="45"/><line x1="120" y1="35" x2="120" y2="45"/></g><text x="72" y="33" font-size="11" fill="var(--c-dist)" font-family="var(--mono)">d</text></svg>',
};

const SYM = { eta: 'η', Wu: 'Wu', Wf: 'Wc', a: 'α', AM: 'AM', dF: 'dF', dR: 'dR', cent: '100', dos: '2', d1: 'd₁', d2: 'd₂', Pw: 'P', lm: 'l', lr: 'l' };
const sym = (k) => SYM[k] || k;

export function formulariView(main) {
  markVisited('formulari');
  const page = h('div', { class: 'page view-enter' },
    h('div', { class: 'eyebrow' }, 'Consulta i calcula'),
    h('h1', { class: 'page-title' }, 'Formulari'),
    h('p', { class: 'lead' }, 'Cada fórmula amb el significat de les variables, les unitats, quan es pot fer servir i una calculadora que aïlla la variable que triïs.'),
    h('div', { class: 'formula-list', style: { marginTop: '20px' } }, FORMULAS.map(card)),
  );
  main.append(page);
}

function card(f) {
  const editable = Object.keys(f.vars).filter((k) => f.vars[k][2] == null);
  let unknown = editable[0];
  const inputs = {};
  const result = h('div', { class: 'result', 'aria-live': 'polite' });
  const solved = h('div', { class: 'solved' });
  const inputsBox = h('div', { class: 'inputs' });
  const sel = h('select', { 'aria-label': 'Variable a calcular', onchange: (e) => { unknown = e.target.value; build(); } },
    editable.map((k) => h('option', { value: k }, `${sym(k)} — ${f.vars[k][0]}`)));

  const defaults = { P: 196.2, m: 20, F: 25, dF: 2, R: 100, dR: 0.5, AM: 4, i: 4, n: 2, s: 6, h: 1, L: 5, lr: 5, lm: 0.4, r: 0.1, d1: 24, d2: 3, W: 100, Pw: 40, t: 15, d: 1, eta: 80, Wu: 100, Wf: 125, a: 30 };

  function build() {
    inputsBox.replaceChildren();
    editable.filter((k) => k !== unknown).forEach((k) => {
      const inp = h('input', { type: 'number', step: 'any', min: 0, value: defaults[k] ?? 1, inputmode: 'decimal', oninput: compute });
      inputs[k] = inp;
      inputsBox.append(h('label', {}, `${sym(k)} (${f.vars[k][1]})`, inp));
    });
    compute();
  }

  function compute() {
    const vals = {};
    for (const k of editable) if (k !== unknown) vals[k] = parseFloat(String(inputs[k].value).replace(',', '.'));
    if (Object.values(vals).some((v) => !Number.isFinite(v) || v < 0)) { result.className = 'result err'; result.textContent = 'Introdueix valors positius.'; solved.textContent = ''; return; }
    if (f.special === 'sin') return computeSin(vals);
    if (f.id === 'politges' && unknown !== 'n' && vals.n != null && (!Number.isInteger(vals.n) || vals.n < 1)) {
      result.className = 'result err'; result.textContent = 'El nombre de ramals ha de ser un enter positiu.'; solved.textContent = ''; return;
    }
    const r = solveProduct(f, unknown, vals);
    if (r.error) { result.className = 'result err'; result.textContent = r.error; solved.textContent = ''; return; }
    result.className = 'result';
    result.textContent = `${sym(unknown)} = ${fmt(r.value, 3)} ${f.vars[unknown][1] === '—' ? '' : f.vars[unknown][1]}`;
    const show = (arr) => arr.map(sym).join(' · ') || '1';
    const showV = (arr) => arr.map((k) => fmt(f.vars[k][2] ?? vals[k], 3)).join(' · ') || '1';
    solved.textContent = r.denSyms.length
      ? `${sym(unknown)} = ${show(r.numSyms)} / ${show(r.denSyms)} = ${showV(r.numSyms)} / ${showV(r.denSyms)}`
      : `${sym(unknown)} = ${show(r.numSyms)} = ${showV(r.numSyms)}`;
    if (f.id === 'politges' && unknown === 'n' && !Number.isInteger(Math.round(r.value * 1e6) / 1e6)) solved.textContent += '  →  n ha de ser enter: tria el valor enter superior.';
  }

  function computeSin(vals) {
    const rad = (d) => (d * Math.PI) / 180;
    let out;
    let steps;
    if (unknown === 'F') {
      if (vals.a >= 90) return err('L\'angle ha de ser menor de 90°.');
      out = vals.P * Math.sin(rad(vals.a)); steps = `F = P · sin α = ${fmt(vals.P, 3)} · sin ${fmt(vals.a, 2)}°`;
    } else if (unknown === 'P') {
      if (vals.a <= 0 || vals.a >= 90) return err('L\'angle ha d\'estar entre 0° i 90°.');
      out = vals.F / Math.sin(rad(vals.a)); steps = `P = F / sin α = ${fmt(vals.F, 3)} / sin ${fmt(vals.a, 2)}°`;
    } else {
      if (vals.F > vals.P) return err('F no pot ser més gran que P en un pla inclinat ideal.');
      out = (Math.asin(vals.F / vals.P) * 180) / Math.PI; steps = `α = arcsin(F / P) = arcsin(${fmt(vals.F, 3)} / ${fmt(vals.P, 3)})`;
    }
    result.className = 'result';
    result.textContent = `${sym(unknown)} = ${fmt(out, 3)} ${f.vars[unknown][1]}`;
    solved.textContent = steps;
  }
  function err(t) { result.className = 'result err'; result.textContent = t; solved.textContent = ''; }

  build();
  const levelCls = f.level === 'avancat' ? 'only-adv' : '';
  return h('article', { class: `formula-card ${levelCls}`, id: f.id },
    h('div', { class: 'left' },
      h('div', { class: 'eyebrow' }, f.module),
      h('h3', {}, f.title),
      h('div', { class: 'fig-mini', html: FIGS[f.fig] || '' }),
      h('div', { class: 'formula-big' }, f.show),
      h('div', { class: 'vars' }, Object.entries(f.vars).filter(([, v]) => v[0]).flatMap(([k, v]) => [h('span', { class: 'sym' }, sym(k)), h('span', {}, v[0]), h('span', { class: 'unit' }, v[1])])),
      h('p', { class: 'cond' }, h('b', {}, 'Quan es fa servir: '), f.cond),
      h('p', { class: 'cond' }, h('b', {}, 'Exemple: '), f.example)),
    h('div', { class: 'right' },
      h('div', { class: 'calc' },
        h('label', {}, h('span', { style: { display: 'flex', gap: '6px', alignItems: 'center' } }, icon('sigma', 'width="16" height="16"'), 'Vull calcular'), sel),
        inputsBox, result, solved)));
}

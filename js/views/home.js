/** Pantalla d'inici. */
import { h, icon } from '../ui/dom.js';
import { reducedMotion } from '../state.js';

const anim = (s) => (reducedMotion() ? '' : s);

export function leverFig() {
  return `<svg viewBox="0 0 320 200" role="img" aria-label="Palanca que aixeca una caixa">
    <line x1="0" y1="170" x2="320" y2="170" stroke="var(--ground)" stroke-width="3"/>
    <path d="M120 128 L104 170 L136 170 Z" fill="var(--c-fulcrum)"/>
    <g>
      ${anim('<animateTransform attributeName="transform" type="rotate" values="-9 120 128; 7 120 128; -9 120 128" dur="4s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>')}
      <rect x="40" y="122" width="250" height="11" rx="2" fill="var(--c-struct)"/>
      <rect x="50" y="92" width="32" height="30" rx="3" fill="var(--c-load)"/>
      <line x1="270" y1="66" x2="270" y2="114" stroke="var(--c-effort)" stroke-width="4" stroke-linecap="round"/>
      <path d="M262 108 L270 121 L278 108 Z" fill="var(--c-effort)"/>
    </g>
  </svg>`;
}

export function pulleyFig() {
  return `<svg viewBox="0 0 320 200" role="img" aria-label="Polispast que puja una càrrega">
    <rect x="90" y="8" width="140" height="9" rx="2" fill="var(--c-struct)"/>
    <line x1="0" y1="190" x2="320" y2="190" stroke="var(--ground)" stroke-width="3"/>
    <line x1="140" y1="17" x2="140" y2="40" stroke="var(--c-struct-dark)" stroke-width="3"/>
    <line x1="180" y1="17" x2="180" y2="40" stroke="var(--c-struct-dark)" stroke-width="3"/>
    <circle cx="140" cy="48" r="12" fill="var(--surface)" stroke="var(--c-struct-dark)" stroke-width="3"/>
    <circle cx="180" cy="48" r="12" fill="var(--surface)" stroke="var(--c-struct-dark)" stroke-width="3"/>
    <g>
      ${anim('<animateTransform attributeName="transform" type="translate" values="0 0; 0 -42; 0 0" dur="5s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>')}
      <circle cx="160" cy="130" r="12" fill="var(--surface)" stroke="var(--c-struct)" stroke-width="3"/>
      <line x1="160" y1="142" x2="160" y2="150" stroke="var(--c-struct-dark)" stroke-width="3"/>
      <rect x="134" y="150" width="52" height="36" rx="3" fill="var(--c-load)"/>
    </g>
    <g stroke="var(--rope)" stroke-width="2.5" fill="none">
      <line x1="128" y1="17" x2="128" y2="130">${anim('<animate attributeName="y2" values="130;88;130" dur="5s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>')}</line>
      <line x1="148" y1="130" x2="152" y2="48">${anim('<animate attributeName="y1" values="130;88;130" dur="5s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>')}</line>
      <line x1="172" y1="130" x2="168" y2="48">${anim('<animate attributeName="y1" values="130;88;130" dur="5s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>')}</line>
      <line x1="192" y1="48" x2="192" y2="160"/>
    </g>
    <path d="M186 150 L192 163 L198 150 Z" fill="var(--c-effort)"/>
  </svg>`;
}

export function inclineFig() {
  return `<svg viewBox="0 0 320 200" role="img" aria-label="Bloc que puja per una rampa">
    <line x1="0" y1="176" x2="320" y2="176" stroke="var(--ground)" stroke-width="3"/>
    <path d="M30 176 L290 176 L290 70 Z" fill="color-mix(in srgb, var(--c-struct) 22%, var(--stage))" stroke="var(--c-struct-dark)" stroke-width="2.5" stroke-linejoin="round"/>
    <g>
      ${anim('<animateMotion path="M70 160 L230 95 L70 160" dur="6s" repeatCount="indefinite" calcMode="spline" keyPoints="0;1;0" keyTimes="0;.5;1" keySplines=".45 0 .55 1; .45 0 .55 1"/>')}
      <g transform="${reducedMotion() ? 'translate(150 128)' : ''} rotate(-22)">
        <rect x="-18" y="-34" width="36" height="34" rx="3" fill="var(--c-load)"/>
        <line x1="20" y1="-17" x2="56" y2="-17" stroke="var(--c-effort)" stroke-width="4" stroke-linecap="round"/>
        <path d="M54 -24 L66 -17 L54 -10 Z" fill="var(--c-effort)"/>
      </g>
    </g>
    <path d="M80 176 A50 50 0 0 0 76 157" fill="none" stroke="var(--c-fulcrum)" stroke-width="2.5"/>
  </svg>`;
}

function heroFig() {
  return `<svg viewBox="0 0 480 360" role="img" aria-label="Laboratori de màquines simples">
    <defs><pattern id="hh" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="var(--ground-hatch)" stroke-width="2"/></pattern></defs>
    <rect x="0" y="300" width="480" height="60" fill="url(#hh)" opacity=".6"/>
    <line x1="0" y1="300" x2="480" y2="300" stroke="var(--ground)" stroke-width="3"/>
    <path d="M170 238 L148 300 L192 300 Z" fill="var(--c-fulcrum)"/>
    <g>
      ${anim('<animateTransform attributeName="transform" type="rotate" values="8 170 238; -8 170 238; 8 170 238" dur="5s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1"/>')}
      <rect x="60" y="231" width="360" height="14" rx="3" fill="var(--c-struct)"/>
      <rect x="72" y="171" width="58" height="60" rx="4" fill="var(--c-load)"/>
      <text x="101" y="207" text-anchor="middle" fill="#fff" font-family="var(--mono)" font-weight="700" font-size="16">80 kg</text>
      <line x1="390" y1="150" x2="390" y2="215" stroke="var(--c-effort)" stroke-width="5" stroke-linecap="round"/>
      <path d="M379 210 L390 229 L401 210 Z" fill="var(--c-effort)"/>
      <g stroke="var(--c-dist)" stroke-width="1.6"><line x1="101" y1="262" x2="170" y2="262"/><line x1="170" y1="262" x2="390" y2="262"/><line x1="101" y1="256" x2="101" y2="268"/><line x1="170" y1="256" x2="170" y2="268"/><line x1="390" y1="256" x2="390" y2="268"/></g>
      <text x="135" y="282" text-anchor="middle" fill="var(--c-dist)" font-family="var(--mono)" font-size="13" font-weight="600">dR</text>
      <text x="280" y="282" text-anchor="middle" fill="var(--c-dist)" font-family="var(--mono)" font-size="13" font-weight="600">dF</text>
    </g>
    <text x="390" y="138" text-anchor="middle" fill="var(--c-effort)" font-family="var(--mono)" font-size="15" font-weight="700">F</text>
    <g font-family="var(--mono)" font-size="15" font-weight="600" fill="var(--text-2)">
      <text x="240" y="48" text-anchor="middle"><tspan fill="var(--c-effort)">F</tspan> · <tspan fill="var(--c-dist)">dF</tspan> = <tspan fill="var(--c-load)">R</tspan> · <tspan fill="var(--c-dist)">dR</tspan></text>
    </g>
  </svg>`;
}

const TILES = [
  ['#/activitats', 'flask', 'Activitats', 'Problemes autocorregibles de tres nivells'],
  ['#/demostracions', 'presentation', 'Demostracions', 'Escenes guiades per a la pissarra digital'],
  ['#/formulari', 'sigma', 'Formulari', 'Fórmules amb calculadora interactiva'],
  ['#/progres', 'chart', 'El meu progrés', 'Què has explorat i què cal repassar'],
  ['#/ajustos', 'gear', 'Accessibilitat', 'Mida del text, contrast i moviment'],
];

export function homeView(main) {
  const page = h('div', { class: 'page view-enter' },
    h('section', { class: 'hero' },
      h('div', {},
        h('div', { class: 'eyebrow' }, 'Tecnologia i Digitalització · ESO'),
        h('h1', { html: 'Laboratori de <span>màquines simples</span>' }),
        h('p', {}, 'Manipula palanques, politges i rampes. Prediu què passarà, comprova-ho amb la simulació i descobreix per què una força petita pot moure una càrrega gran.'),
        h('div', { class: 'hero-actions' },
          h('a', { class: 'btn primary', href: '#/palanques/laboratori' }, icon('flask'), 'Comença a experimentar'),
          h('a', { class: 'btn', href: '#/activitats' }, icon('sigma'), 'Activitats'),
          h('a', { class: 'btn', href: '#/demostracions' }, icon('presentation'), 'Demostracions'))),
      h('div', { class: 'hero-figure', html: heroFig() })),

    h('div', { class: 'section-head' }, h('h2', {}, 'Mòduls')),
    h('div', { class: 'modules' },
      moduleCard('#/palanques/apren', leverFig(), 'Palanques', 'Fulcre, potència i resistència. La llei de la palanca i els tres gèneres.', [['#/palanques/apren', 'Aprèn'], ['#/palanques/laboratori', 'Laboratori'], ['#/palanques/generes', 'Gèneres']]),
      moduleCard('#/politges/apren', pulleyFig(), 'Politges i polispasts', 'Politja fixa, mòbil i polispasts. Ramals sustentants i corda recollida.', [['#/politges/apren', 'Aprèn'], ['#/politges/laboratori', 'Laboratori']]),
      moduleCard('#/pla/apren', inclineFig(), 'Pla inclinat', 'Longitud, altura i inclinació. Forces, treball i fregament.', [['#/pla/apren', 'Aprèn'], ['#/pla/laboratori', 'Laboratori']]),
    ),

    h('div', { class: 'section-head' }, h('h2', {}, 'Més eines')),
    h('div', { class: 'tiles' }, TILES.map(([href, ic, t, d]) => h('a', { class: 'tile', href }, icon(ic), h('div', {}, h('b', {}, t), h('span', {}, d))))),

    h('div', { class: 'section-head' }, h('h2', {}, 'Codi de colors')),
    h('div', { class: 'legend-strip' },
      h('span', { style: { color: 'var(--c-effort)' } }, h('i', { class: 'arrow' }), h('span', { style: { color: 'var(--text-2)' } }, 'Potència o força aplicada (F)')),
      h('span', { style: { color: 'var(--c-load)' } }, h('i', { class: 'arrow' }), h('span', { style: { color: 'var(--text-2)' } }, 'Resistència, càrrega o pes (R, P)')),
      h('span', { style: { color: 'var(--c-dist)' } }, h('i', {}), h('span', { style: { color: 'var(--text-2)' } }, 'Distàncies i cotes (d, L, h)')),
      h('span', { style: { color: 'var(--c-fulcrum)' } }, h('i', {}), h('span', { style: { color: 'var(--text-2)' } }, 'Fulcre o referència')),
      h('span', { style: { color: 'var(--c-struct)' } }, h('i', {}), h('span', { style: { color: 'var(--text-2)' } }, 'Estructures'))),
  );
  main.append(page);
}

function moduleCard(href, fig, title, text, links) {
  return h('div', { class: 'module-card' },
    h('a', { href, class: 'fig', html: fig, 'aria-label': title, style: { display: 'block' } }),
    h('div', { class: 'body' },
      h('h3', {}, h('a', { href, style: { color: 'inherit', textDecoration: 'none' } }, title)),
      h('p', {}, text),
      h('div', { class: 'links' }, links.map(([hr, t]) => h('a', { class: 'chip', href: hr, style: { textDecoration: 'none' } }, t)))));
}

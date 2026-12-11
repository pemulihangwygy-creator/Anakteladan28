import React from 'react';
import {pointsToPath, polar, rgba} from './motion.mjs';

export const PAL = Object.freeze({
  night: '#08152F',
  indigo: '#11264A',
  lapis: '#1B3863',
  slate: '#29476E',
  turquoise: '#39B8AE',
  turquoiseDark: '#1F7776',
  palm: '#1F5D5B',
  palmLight: '#3E8275',
  cinnabar: '#D9553F',
  cinnabarDark: '#8F352D',
  coral: '#F08262',
  marigold: '#FFD27A',
  ivory: '#F6EBD6',
  linen: '#D8C8AC',
  sand: '#C69B72',
  ochre: '#A66D4E',
  clay: '#7B4C3E',
  date: '#4A2F2A',
  ink: '#101722',
  plum: '#533B5D',
  water: '#8DE2DC',
});

export const SANS = "'Plus Jakarta Sans', system-ui, sans-serif";
export const DISPLAY = "'Fraunces', Georgia, serif";

export const E = (type, props, ...children) => React.createElement(
  type,
  props,
  ...children
    .flat(4)
    .filter((child) => child !== null && child !== undefined && child !== false),
);

export const G = (props, ...children) => E('g', props, ...children);
export const P = (d, fill = 'none', props = {}) => E('path', {d, fill, ...props});
export const C = (cx, cy, r, fill = 'none', props = {}) =>
  E('circle', {cx, cy, r, fill, ...props});
export const El = (cx, cy, rx, ry, fill = 'none', props = {}) =>
  E('ellipse', {cx, cy, rx, ry, fill, ...props});
export const R = (x, y, width, height, fill = 'none', props = {}) =>
  E('rect', {x, y, width, height, fill, ...props});
export const L = (x1, y1, x2, y2, stroke = PAL.ivory, props = {}) =>
  E('line', {x1, y1, x2, y2, stroke, ...props});
export const Poly = (points, fill = 'none', props = {}) =>
  E('polygon', {points: points.map(([x, y]) => `${x},${y}`).join(' '), fill, ...props});
export const T = (x, y, value, props = {}) =>
  E('text', {x, y, fill: PAL.ivory, fontFamily: SANS, ...props}, value);

export const strokePath = (d, stroke, width = 2, props = {}) =>
  P(d, 'none', {
    stroke,
    strokeWidth: width,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    ...props,
  });

export const polyPath = (points, close = false) => pointsToPath(points, close);

export const pointedArch = (x, y, width, height) => {
  const shoulder = y + height * 0.34;
  const apex = y;
  const mid = x + width / 2;
  return [
    `M ${x} ${y + height}`,
    `L ${x} ${shoulder}`,
    `C ${x} ${y + height * 0.14}, ${mid - width * 0.18} ${y + height * 0.08}, ${mid} ${apex}`,
    `C ${mid + width * 0.18} ${y + height * 0.08}, ${x + width} ${y + height * 0.14}, ${x + width} ${shoulder}`,
    `L ${x + width} ${y + height}`,
    'Z',
  ].join(' ');
};

export const roundedArch = (x, y, width, height) => {
  const radius = width / 2;
  return [
    `M ${x} ${y + height}`,
    `L ${x} ${y + radius}`,
    `A ${radius} ${radius} 0 0 1 ${x + width} ${y + radius}`,
    `L ${x + width} ${y + height}`,
    'Z',
  ].join(' ');
};

export function MaterialDefs({id = 'lk'}) {
  const pid = (name) => `${id}-${name}`;
  const brickLines = [];
  for (let row = 0; row < 3; row += 1) {
    const y = row * 18;
    brickLines.push(L(0, y, 54, y, rgba(PAL.date, 0.32), {strokeWidth: 1.4, key: `bh-${row}`}));
    const offset = row % 2 ? 13 : 40;
    brickLines.push(L(offset, y, offset, y + 18, rgba(PAL.date, 0.25), {strokeWidth: 1.2, key: `bv-${row}`}));
  }
  const crackle = [
    'M 4 3 L 11 10 L 9 19 L 16 27',
    'M 11 10 L 22 7 L 31 12',
    'M 22 7 L 25 0',
    'M 9 19 L 2 24',
    'M 16 27 L 24 22 L 32 26',
    'M 24 22 L 27 15',
  ];
  return E(
    'defs',
    null,
    E('linearGradient', {id: pid('sky-night'), x1: '0', y1: '0', x2: '0', y2: '1'},
      E('stop', {offset: '0%', stopColor: '#061129'}),
      E('stop', {offset: '58%', stopColor: '#132B50'}),
      E('stop', {offset: '100%', stopColor: '#2A4A65'}),
    ),
    E('linearGradient', {id: pid('sky-dawn'), x1: '0', y1: '0', x2: '0', y2: '1'},
      E('stop', {offset: '0%', stopColor: '#0D1B3B'}),
      E('stop', {offset: '48%', stopColor: '#3C4669'}),
      E('stop', {offset: '80%', stopColor: '#C46B5B'}),
      E('stop', {offset: '100%', stopColor: '#F3B66E'}),
    ),
    E('linearGradient', {id: pid('sky-day'), x1: '0', y1: '0', x2: '0', y2: '1'},
      E('stop', {offset: '0%', stopColor: '#23466E'}),
      E('stop', {offset: '56%', stopColor: '#739AA5'}),
      E('stop', {offset: '100%', stopColor: '#F5C88C'}),
    ),
    E('linearGradient', {id: pid('sand-night'), x1: '0', y1: '0', x2: '0', y2: '1'},
      E('stop', {offset: '0%', stopColor: '#34465E'}),
      E('stop', {offset: '100%', stopColor: '#14243C'}),
    ),
    E('linearGradient', {id: pid('sand-day'), x1: '0', y1: '0', x2: '0', y2: '1'},
      E('stop', {offset: '0%', stopColor: '#D6A575'}),
      E('stop', {offset: '100%', stopColor: '#7F5143'}),
    ),
    E('linearGradient', {id: pid('glaze'), x1: '0', y1: '0', x2: '1', y2: '0'},
      E('stop', {offset: '0%', stopColor: '#1A6E73'}),
      E('stop', {offset: '28%', stopColor: '#55C9BE'}),
      E('stop', {offset: '62%', stopColor: '#2E9F9C'}),
      E('stop', {offset: '100%', stopColor: '#14515E'}),
    ),
    E('linearGradient', {id: pid('copper'), x1: '0', y1: '0', x2: '1', y2: '0'},
      E('stop', {offset: '0%', stopColor: '#673A30'}),
      E('stop', {offset: '26%', stopColor: '#D7855D'}),
      E('stop', {offset: '44%', stopColor: '#F2B982'}),
      E('stop', {offset: '72%', stopColor: '#A85A42'}),
      E('stop', {offset: '100%', stopColor: '#542F2B'}),
    ),
    E('linearGradient', {id: pid('water'), x1: '0', y1: '0', x2: '0', y2: '1'},
      E('stop', {offset: '0%', stopColor: '#D7FAF2', stopOpacity: '0.92'}),
      E('stop', {offset: '100%', stopColor: '#39B8AE', stopOpacity: '0.55'}),
    ),
    E('radialGradient', {id: pid('sun-halo')},
      E('stop', {offset: '0%', stopColor: '#FFF3C6', stopOpacity: '0.85'}),
      E('stop', {offset: '38%', stopColor: '#FFD27A', stopOpacity: '0.34'}),
      E('stop', {offset: '100%', stopColor: '#F08262', stopOpacity: '0'}),
    ),
    E('radialGradient', {id: pid('lamp-halo')},
      E('stop', {offset: '0%', stopColor: '#FFE3A0', stopOpacity: '0.55'}),
      E('stop', {offset: '100%', stopColor: '#FFD27A', stopOpacity: '0'}),
    ),
    E('linearGradient', {id: pid('bottom-fade'), x1: '0', y1: '0', x2: '0', y2: '1'},
      E('stop', {offset: '0%', stopColor: PAL.night, stopOpacity: '0'}),
      E('stop', {offset: '58%', stopColor: PAL.night, stopOpacity: '0.88'}),
      E('stop', {offset: '100%', stopColor: PAL.night, stopOpacity: '0.98'}),
    ),
    E('pattern', {id: pid('linen'), width: 8, height: 8, patternUnits: 'userSpaceOnUse'},
      L(0, 1, 8, 1, rgba(PAL.ivory, 0.09), {strokeWidth: 1}),
      L(2, 0, 2, 8, rgba(PAL.ink, 0.10), {strokeWidth: 1}),
      L(6, 0, 6, 8, rgba(PAL.ivory, 0.05), {strokeWidth: 1}),
    ),
    E('pattern', {id: pid('mudbrick'), width: 54, height: 54, patternUnits: 'userSpaceOnUse'},
      R(0, 0, 54, 54, '#A66D4E'),
      ...brickLines,
      P('M 7 8 l 5 -2 M 30 29 l 7 -1 M 44 45 l 4 -3', 'none', {
        stroke: rgba(PAL.ivory, 0.18),
        strokeWidth: 1.5,
      }),
    ),
    E('pattern', {id: pid('teak'), width: 96, height: 28, patternUnits: 'userSpaceOnUse'},
      R(0, 0, 96, 28, '#58392E'),
      L(0, 27, 96, 27, '#2D2020', {strokeWidth: 1.5}),
      P('M 0 8 C 24 3 45 13 72 7 S 90 6 96 9', 'none', {stroke: '#825944', strokeWidth: 1.4}),
      P('M 0 18 C 28 13 51 23 96 16', 'none', {stroke: '#3E2A25', strokeWidth: 1.2}),
      El(63, 11, 8, 3, 'none', {stroke: '#3E2A25', strokeWidth: 1}),
    ),
    E('pattern', {id: pid('floor-tile'), width: 72, height: 72, patternUnits: 'userSpaceOnUse'},
      R(0, 0, 72, 72, '#C9B898'),
      R(3, 3, 66, 66, '#D8C9AA', {stroke: rgba(PAL.clay, 0.22), strokeWidth: 1}),
      Poly([[36, 12], [44, 36], [36, 60], [28, 36]], rgba(PAL.turquoiseDark, 0.10)),
    ),
    E('pattern', {id: pid('crackle'), width: 32, height: 30, patternUnits: 'userSpaceOnUse'},
      ...crackle.map((d, index) => strokePath(d, rgba(PAL.ivory, 0.20), 0.9, {key: index})),
    ),
    E('pattern', {id: pid('lattice'), width: 36, height: 36, patternUnits: 'userSpaceOnUse'},
      P('M 18 1 L 35 18 L 18 35 L 1 18 Z', 'none', {stroke: rgba(PAL.marigold, 0.34), strokeWidth: 1.5}),
      C(18, 18, 4, 'none', {stroke: rgba(PAL.turquoise, 0.35), strokeWidth: 1.2}),
    ),
    E('filter', {id: pid('soft-shadow'), x: '-40%', y: '-80%', width: '180%', height: '260%'},
      E('feGaussianBlur', {stdDeviation: 7}),
    ),
    E('filter', {id: pid('small-blur'), x: '-30%', y: '-30%', width: '160%', height: '160%'},
      E('feGaussianBlur', {stdDeviation: 3}),
    ),
  );
}

export const paint = (id, name) => `url(#${id}-${name})`;

export function ContactShadow({id = 'lk', x = 0, y = 0, rx = 42, ry = 10, opacity = 0.34}) {
  return El(x, y + 3, rx, ry, rgba(PAL.ink, opacity), {
    filter: `url(#${id}-small-blur)`,
  });
}

export function Diamond({x, y, size, outer = PAL.cinnabar, inner = PAL.marigold, opacity = 1}) {
  return G(
    {opacity},
    Poly([[x, y - size], [x + size, y], [x, y + size], [x - size, y]], outer),
    Poly([[x, y - size * 0.58], [x + size * 0.58, y], [x, y + size * 0.58], [x - size * 0.58, y]], PAL.night),
    Poly([[x, y - size * 0.28], [x + size * 0.28, y], [x, y + size * 0.28], [x - size * 0.28, y]], inner),
  );
}

export function KilimBand({
  x,
  y,
  width,
  height,
  step = 42,
  base = PAL.indigo,
  outer = PAL.cinnabar,
  inner = PAL.marigold,
  opacity = 1,
}) {
  const count = Math.max(1, Math.floor(width / step));
  const actualStep = width / count;
  const radius = Math.min(height * 0.36, actualStep * 0.42);
  const motifs = [];
  for (let index = 0; index < count; index += 1) {
    motifs.push(Diamond({
      key: `d-${index}`,
      x: x + actualStep * (index + 0.5),
      y: y + height / 2,
      size: radius,
      outer,
      inner,
    }));
  }
  return G(
    {opacity},
    R(x, y, width, height, base),
    L(x, y + 3, x + width, y + 3, PAL.linen, {strokeWidth: 1.5, strokeOpacity: 0.7}),
    L(x, y + height - 3, x + width, y + height - 3, PAL.turquoise, {strokeWidth: 1.5, strokeOpacity: 0.8}),
    ...motifs,
  );
}

export function Tassels({x, y, width, count = 10, length = 13, color = PAL.linen, direction = 1}) {
  const items = [];
  for (let index = 0; index < count; index += 1) {
    const px = x + ((index + 0.5) / count) * width;
    const sway = index % 2 ? 2 : -2;
    items.push(L(
      px,
      y,
      px + sway,
      y + length * direction,
      color,
      {key: index, strokeWidth: 2.2, strokeLinecap: 'round'},
    ));
  }
  return G(null, ...items);
}

export function StitchLine({x1, y1, x2, y2, color = PAL.marigold, opacity = 0.65, width = 1.6}) {
  return L(x1, y1, x2, y2, color, {
    strokeWidth: width,
    strokeDasharray: '5 5',
    strokeOpacity: opacity,
    strokeLinecap: 'round',
  });
}

export function Mashrabiya({id = 'lk', x, y, width, height, color = PAL.date, stroke = 6}) {
  const cols = Math.max(2, Math.round(width / 42));
  const rows = Math.max(2, Math.round(height / 42));
  const bars = [];
  for (let col = 0; col <= cols; col += 1) {
    const px = x + (col / cols) * width;
    bars.push(L(px, y, px, y + height, color, {key: `v-${col}`, strokeWidth: stroke}));
  }
  for (let row = 0; row <= rows; row += 1) {
    const py = y + (row / rows) * height;
    bars.push(L(x, py, x + width, py, color, {key: `h-${row}`, strokeWidth: stroke}));
  }
  const joints = [];
  for (let col = 0; col <= cols; col += 1) {
    for (let row = 0; row <= rows; row += 1) {
      const [dx, dy] = [x + (col / cols) * width, y + (row / rows) * height];
      joints.push(Poly([
        [dx, dy - 7],
        [dx + 7, dy],
        [dx, dy + 7],
        [dx - 7, dy],
      ], PAL.ochre, {key: `j-${col}-${row}`}));
    }
  }
  void id;
  return G(null, ...bars, ...joints);
}

export function CompassTickRing({cx, cy, radius, count = 36, color = PAL.marigold, progress = 1}) {
  const ticks = [];
  const visible = Math.floor(count * Math.max(0, Math.min(1, progress)));
  for (let index = 0; index < visible; index += 1) {
    const angle = (index / count) * 360 - 90;
    const major = index % 3 === 0;
    const [x1, y1] = polar(cx, cy, radius - (major ? 10 : 5), angle);
    const [x2, y2] = polar(cx, cy, radius, angle);
    ticks.push(L(x1, y1, x2, y2, color, {
      key: index,
      strokeWidth: major ? 2.2 : 1.2,
      strokeOpacity: major ? 0.9 : 0.55,
    }));
  }
  return G(null, ...ticks);
}

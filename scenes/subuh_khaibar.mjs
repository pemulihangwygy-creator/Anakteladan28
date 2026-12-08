import React from 'react';
import '@fontsource/eb-garamond/600.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/800.css';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {
  scenes,
  sceneFrames,
  totalFrames,
  captionCues,
} from './timeline.mjs';
export { totalFrames };

const h = React.createElement;
const PI = Math.PI;
const ink = '#1a292a';
const gold = '#d8ab69';
const cream = '#f6eddb';
const rust = '#bd7053';
const teal = '#96b4a6';
const paper = '#ecdfc6';
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (n) =>
  Math.max(0, Math.min(1, n));
const ease = (n) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
const entrance = (
  frame,
  start,
  duration = 24,
) => ease((frame - start) / duration);
const seed = (n) => {
  const x =
    Math.sin(n * 148.392 + 42.7) * 19451.392;
  return x - Math.floor(x);
};
const s = (tag, props, ...children) =>
  h(tag, props, ...children);
const P = (d, fill, extra = {}) =>
  s('path', { d, fill, ...extra });
const T = (x, y, value, extra = {}) =>
  s(
    'text',
    { x, y, fill: cream, ...extra },
    value,
  );
const G = (props, ...children) =>
  s('g', props, ...children);
const line = (x1, y1, x2, y2, extra = {}) =>
  s('line', {
    x1,
    y1,
    x2,
    y2,
    stroke: gold,
    ...extra,
  });
const C = (cx, cy, r, extra = {}) =>
  s('circle', { cx, cy, r, ...extra });
const R = (
  x,
  y,
  width,
  height,
  extra = {},
) =>
  s('rect', {
    x,
    y,
    width,
    height,
    ...extra,
  });
const font = {
  fontFamily: 'Manrope, sans-serif',
};
const serif = {
  fontFamily: 'EB Garamond, Georgia, serif',
};

function Defs({ dawn }) {
  return s(
    'defs',
    null,
    s(
      'linearGradient',
      {
        id: 'sky',
        x1: '0',
        y1: '0',
        x2: '0',
        y2: '1',
      },
      s('stop', {
        offset: '0%',
        stopColor: dawn
          ? '#283c42'
          : '#0c2028',
      }),
      s('stop', {
        offset: '55%',
        stopColor: dawn
          ? '#a66d5b'
          : '#243b40',
      }),
      s('stop', {
        offset: '100%',
        stopColor: dawn
          ? '#e1af78'
          : '#8a7771',
      }),
    ),
    s(
      'linearGradient',
      {
        id: 'ground',
        x1: '0',
        y1: '0',
        x2: '0',
        y2: '1',
      },
      s('stop', {
        offset: '0%',
        stopColor: dawn
          ? '#9f6c53'
          : '#53615c',
      }),
      s('stop', {
        offset: '100%',
        stopColor: '#162a2b',
      }),
    ),
    s(
      'linearGradient',
      {
        id: 'paper',
        x1: '0',
        y1: '0',
        x2: '1',
        y2: '1',
      },
      s('stop', {
        offset: '0%',
        stopColor: '#f4e8cd',
      }),
      s('stop', {
        offset: '55%',
        stopColor: '#dbc9a8',
      }),
      s('stop', {
        offset: '100%',
        stopColor: '#c4ad88',
      }),
    ),
    s(
      'linearGradient',
      {
        id: 'robe',
        x1: '0',
        y1: '0',
        x2: '1',
        y2: '0',
      },
      s('stop', {
        offset: '0%',
        stopColor: '#253835',
      }),
      s('stop', {
        offset: '48%',
        stopColor: '#4b5a4b',
      }),
      s('stop', {
        offset: '100%',
        stopColor: '#192d2e',
      }),
    ),
    s(
      'linearGradient',
      {
        id: 'robeRust',
        x1: '0',
        y1: '0',
        x2: '1',
        y2: '0',
      },
      s('stop', {
        offset: '0%',
        stopColor: '#69443e',
      }),
      s('stop', {
        offset: '50%',
        stopColor: '#a57259',
      }),
      s('stop', {
        offset: '100%',
        stopColor: '#503b38',
      }),
    ),
    s(
      'linearGradient',
      {
        id: 'brass',
        x1: '0',
        y1: '0',
        x2: '1',
        y2: '1',
      },
      s('stop', {
        offset: '0%',
        stopColor: '#f3d698',
      }),
      s('stop', {
        offset: '50%',
        stopColor: '#ae8050',
      }),
      s('stop', {
        offset: '100%',
        stopColor: '#e7bf7d',
      }),
    ),
    s(
      'radialGradient',
      { id: 'sunGlow' },
      s('stop', {
        offset: '0%',
        stopColor: '#fff1c9',
        stopOpacity: '.8',
      }),
      s('stop', {
        offset: '35%',
        stopColor: '#efbd78',
        stopOpacity: '.32',
      }),
      s('stop', {
        offset: '100%',
        stopColor: '#e9a767',
        stopOpacity: '0',
      }),
    ),
    s(
      'pattern',
      {
        id: 'fibres',
        width: 94,
        height: 88,
        patternUnits: 'userSpaceOnUse',
      },
      P(
        'M4 9l24 -2 M57 15l17 2 M15 43l30 1 M54 70l29 -3 M4 77l13 1',
        'none',
        {
          stroke: '#493f2d',
          strokeWidth: 1,
          opacity: 0.12,
        },
      ),
      C(35, 31, 0.8, {
        fill: '#564b3d',
        opacity: 0.24,
      }),
      C(82, 48, 1, {
        fill: '#564b3d',
        opacity: 0.16,
      }),
      C(8, 63, 0.7, {
        fill: '#564b3d',
        opacity: 0.18,
      }),
    ),
    s(
      'pattern',
      {
        id: 'weave',
        width: 13,
        height: 13,
        patternUnits: 'userSpaceOnUse',
      },
      P('M0 0L13 13 M13 0L0 13', 'none', {
        stroke: '#e8d1a2',
        strokeWidth: 0.65,
        opacity: 0.16,
      }),
    ),
    s(
      'pattern',
      {
        id: 'speckle',
        width: 86,
        height: 79,
        patternUnits: 'userSpaceOnUse',
      },
      C(7, 9, 1, {
        fill: '#f2debd',
        opacity: 0.3,
      }),
      C(33, 29, 0.8, {
        fill: '#f2debd',
        opacity: 0.25,
      }),
      C(74, 56, 1.2, {
        fill: '#f2debd',
        opacity: 0.2,
      }),
      P('M16 62l5 -1 M49 12l4 1', 'none', {
        stroke: '#f2debd',
        opacity: 0.2,
      }),
    ),
    s(
      'clipPath',
      { id: 'artClip' },
      R(44, 286, 992, 1120, { rx: 4 }),
    ),
    s(
      'clipPath',
      { id: 'mapClip' },
      R(116, 420, 848, 720, { rx: 4 }),
    ),
    s(
      'clipPath',
      { id: 'chartClip' },
      R(160, 585, 760, 410, { rx: 4 }),
    ),
  );
}

function Wind({ frame, light = false }) {
  const paths = [
    'M-180 1110 C60 1060 155 1125 390 1080',
    'M-150 1175 C80 1120 180 1180 440 1138',
    'M610 1210 C800 1160 930 1220 1190 1160',
    'M720 1255 C930 1210 1030 1235 1220 1208',
    'M-130 1310 C110 1265 270 1300 430 1268',
    'M550 1350 C760 1305 870 1355 1160 1302',
  ];
  return G(
    { opacity: light ? 0.3 : 0.18 },
    paths.map((d, i) =>
      P(d, 'none', {
        key: i,
        stroke: light
          ? '#f8e2bd'
          : '#b8c1aa',
        strokeWidth: i % 2 ? 1.6 : 2.4,
        strokeDasharray: '230 350',
        strokeDashoffset:
          -(frame * (0.7 + i * 0.13)) % 580,
      }),
    ),
  );
}

function DesertDetails({ frame, dawn }) {
  return G(
    { opacity: dawn ? 0.34 : 0.28 },
    ...Array.from({ length: 16 }, (_, i) => {
      const x = 30 + seed(300 + i) * 1010;
      const y = 1190 + seed(350 + i) * 205;
      const scale =
        0.4 + seed(400 + i) * 0.65;
      return G(
        {
          key: i,
          transform: `translate(${x} ${y}) scale(${scale})`,
        },
        P(
          'M-25 0 L-18 -11 L-7 -14 L0 -23 L14 -19 L24 -9 L28 0 Q2 5 -25 0Z',
          '#203332',
        ),
        P(
          'M-18 -6 L-7 -11 L0 -19 M5 -9 L14 -16',
          'none',
          {
            stroke: '#dbc19b',
            strokeWidth: 1.5,
            opacity: 0.5,
          },
        ),
        P('M-21 1 Q0 4 24 1', 'none', {
          stroke: '#dfc49c',
          strokeWidth: 1,
          opacity: 0.38,
        }),
      );
    }),
  );
}

function Terrain({
  frame,
  dawn = false,
  variant = 0,
}) {
  const drift = Math.sin(frame / 170) * 9;
  const sky = Array.from(
    { length: 38 },
    (_, i) => {
      const x = 48 + seed(i + 7) * 984;
      const y = 330 + seed(i + 77) * 380;
      const radius =
        0.8 + seed(i + 201) * 1.6;
      return C(x, y, radius, {
        key: i,
        fill: '#f4dfbb',
        opacity: dawn
          ? 0.12
          : 0.35 + seed(i + 13) * 0.35,
      });
    },
  );
  return G(
    null,
    R(0, 270, 1080, 1160, {
      fill: 'url(#sky)',
    }),
    G({ opacity: 0.85 }, sky),
    C(
      dawn ? 805 : 820,
      dawn ? 635 : 468,
      dawn ? 360 : 160,
      {
        fill: 'url(#sunGlow)',
        opacity: dawn ? 0.8 : 0.25,
      },
    ),
    dawn && variant === 5
      ? null
      : dawn
        ? C(805, 635, 63, {
            fill: '#f4ddaa',
            opacity: 0.9,
          })
        : G(
            null,
            C(810, 460, 32, {
              fill: '#e2c999',
              opacity: 0.75,
            }),
            C(825, 448, 30, {
              fill: '#172b31',
            }),
          ),
    G(
      {
        transform: `translate(${drift * 0.4} 0)`,
      },
      P(
        'M-80 995 L52 881 139 932 257 797 342 880 480 758 613 912 728 817 861 919 1018 784 1160 908 1160 1450 -80 1450Z',
        dawn ? '#776d6b' : '#465657',
      ),
      P(
        'M-100 1083 C8 1012 71 940 170 958 C230 970 267 1034 340 1008 C450 969 511 894 603 927 C709 964 753 1039 837 1006 C960 958 1050 965 1180 1026 L1180 1470 -100 1470Z',
        dawn ? '#936f63' : '#425852',
      ),
      P(
        'M-100 1140 C36 1084 125 1119 237 1062 C358 1001 442 1115 562 1084 C696 1048 782 1103 896 1062 C984 1031 1071 1061 1180 1027 L1180 1470 -100 1470Z',
        dawn ? '#a67b62' : '#506257',
      ),
    ),
    G(
      {
        opacity: 0.22,
        stroke: '#e8cc9f',
        fill: 'none',
        strokeWidth: 2,
      },
      P(
        'M50 1019q80 -63 153 -27 m-73 -16l28 -19',
        'none',
      ),
      P(
        'M402 964q68 -60 122 -26 m-44 -15l35 -22',
        'none',
      ),
      P(
        'M766 967q73 -56 135 -20 m-50 -12l30 -22',
        'none',
      ),
    ),
    P(
      'M-100 1227 C68 1160 178 1215 308 1194 C450 1171 575 1220 720 1182 C878 1142 1020 1175 1180 1155 L1180 1480 -100 1480Z',
      'url(#ground)',
    ),
    R(0, 280, 1080, 1160, {
      fill: 'url(#speckle)',
      opacity: 0.45,
    }),
    G(
      { transform: `translate(${drift} 0)` },
      P(
        'M-30 1302 Q120 1264 241 1292 T506 1287 T778 1266 T1100 1275',
        'none',
        {
          stroke: '#d1b391',
          strokeWidth: 2,
          opacity: 0.23,
        },
      ),
      P(
        'M-30 1340 Q129 1312 265 1335 T559 1312 T839 1329 T1100 1300',
        'none',
        {
          stroke: '#d1b391',
          strokeWidth: 1.5,
          opacity: 0.23,
        },
      ),
      P(
        'M-30 1372 Q120 1344 260 1368 T565 1353 T857 1368 T1100 1336',
        'none',
        {
          stroke: '#d1b391',
          strokeWidth: 1,
          opacity: 0.2,
        },
      ),
    ),
    h(DesertDetails, { frame, dawn }),
    h(Wind, { frame, light: dawn }),
  );
}

function Ornament({
  x = 0,
  y = 0,
  size = 54,
  opacity = 0.7,
  frame = 0,
}) {
  const points = Array.from(
    { length: 16 },
    (_, i) => {
      const r = i % 2 ? size * 0.7 : size;
      const a = (i * PI) / 8 - PI / 2;
      return `${Math.cos(a) * r},${Math.sin(a) * r}`;
    },
  ).join(' ');
  return G(
    {
      transform: `translate(${x} ${y})`,
      opacity,
      fill: 'none',
      stroke: gold,
    },
    C(0, 0, size * 0.86, { strokeWidth: 1 }),
    C(0, 0, size * 0.62, { strokeWidth: 1 }),
    s('polygon', {
      points,
      strokeWidth: 1.4,
      transform: `rotate(${Math.sin(frame / 100) * 3})`,
    }),
    s('polygon', {
      points,
      strokeWidth: 0.8,
      transform: 'rotate(22.5)',
      opacity: 0.45,
    }),
    C(0, 0, size * 0.14, {
      fill: gold,
      stroke: 'none',
    }),
  );
}

function ClothFigure({
  x,
  y,
  scale = 1,
  frame = 0,
  mode = 'stand',
  color = 'green',
  flip = false,
}) {
  const moving = mode === 'walk';
  const seated = mode === 'sit';
  const rest = mode === 'rest';
  const phase = frame * 0.14;
  const leg = moving
    ? Math.sin(phase) * 17
    : 0;
  const arm = moving
    ? Math.sin(phase + PI) * 9
    : Math.sin(frame / 55) * 2;
  const breath = Math.sin(frame / 36) * 1.3;
  const robe =
    color === 'rust'
      ? 'url(#robeRust)'
      : 'url(#robe)';
  const tilt = rest ? 76 : seated ? 16 : 0;
  return G(
    {
      transform: `translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`,
    },
    s('ellipse', {
      cx: 0,
      cy: 207,
      rx: 64,
      ry: 11,
      fill: '#102323',
      opacity: 0.35,
    }),
    G(
      {
        transform: `rotate(${tilt} 0 145) translate(0 ${breath})`,
      },
      P(
        `M-17 119 Q-19 151 ${-29 + leg} 196 L${-9 + leg} 199 Q1 166 8 140Z`,
        '#27342f',
      ),
      P(
        `M18 120 Q24 153 ${28 - leg} 196 L${43 - leg} 198 Q43 158 33 120Z`,
        '#202d2a',
      ),
      P(
        `M${-31 + leg} 194 l25 0 5 8 -37 0Z`,
        '#192727',
      ),
      P(
        `M${27 - leg} 194 l20 0 8 8 -30 0Z`,
        '#192727',
      ),
      P(
        'M-28 31 Q-48 37 -55 65 Q-59 96 -72 171 Q-38 188 2 185 Q42 188 74 171 Q62 118 53 69 Q46 40 29 31Z',
        robe,
        {
          stroke: '#e7cf9e',
          strokeOpacity: 0.22,
          strokeWidth: 1.4,
        },
      ),
      P(
        'M-28 45 Q-7 80 -20 172 M-6 55 Q4 110 -4 177 M20 54 Q31 105 25 176 M40 61 Q48 109 56 165',
        'none',
        {
          stroke: '#f5d9a9',
          strokeWidth: 2,
          opacity: 0.16,
        },
      ),
      P(
        `M-39 47 Q-56 65 ${-53 + arm} 103 Q${-48 + arm} 120 ${-39 + arm} 127`,
        'none',
        {
          stroke:
            color === 'rust'
              ? '#77564b'
              : '#607264',
          strokeWidth: 14,
          strokeLinecap: 'round',
        },
      ),
      P(
        `M39 50 Q54 68 ${46 - arm} 105 Q${40 - arm} 119 ${34 - arm} 125`,
        'none',
        {
          stroke: '#283b35',
          strokeWidth: 13,
          strokeLinecap: 'round',
        },
      ),
      P(
        'M-31 23 Q-31 -13 0 -19 Q29 -15 31 23 L25 42 Q0 54 -26 40Z',
        '#d5c39f',
      ),
      P(
        'M-30 15 Q-19 29 2 28 Q20 29 31 14 L27 36 Q8 48 -26 36Z',
        '#304039',
      ),
      P(
        'M-31 13 Q-25 -15 0 -17 Q23 -13 31 13 Q2 4 -31 13Z',
        '#e5d2ac',
      ),
      P(
        'M-25 7 Q0 -2 25 8 M-26 13 Q0 5 26 15',
        'none',
        {
          stroke: '#a99578',
          strokeWidth: 2,
          opacity: 0.65,
        },
      ),
      P(
        'M-25 31 Q-3 46 27 31 L35 55 Q2 71 -33 51Z',
        '#c0aa85',
        { opacity: 0.78 },
      ),
      P('M-23 39 Q1 51 25 39', 'none', {
        stroke: '#f1dec0',
        strokeWidth: 2,
        opacity: 0.55,
      }),
    ),
  );
}

function Camel({
  x,
  y,
  scale = 1,
  frame = 0,
  moving = true,
  flip = false,
}) {
  const a = moving
    ? Math.sin(frame * 0.13) * 18
    : Math.sin(frame / 55) * 2;
  const bob = moving
    ? Math.sin(frame * 0.26) * 2
    : Math.sin(frame / 40);
  const leg = (x0, delta, dark) =>
    G(
      {
        transform: `translate(${x0} 0) rotate(${delta} 0 0)`,
      },
      P(
        'M-9 -4 Q-13 24 -8 53 L-18 100 Q-15 109 -4 107 L7 61 Q12 33 10 -4Z',
        dark,
      ),
      P(
        'M-18 103 Q-4 97 8 106 L5 112 -20 112Z',
        '#352e29',
      ),
    );
  return G(
    {
      transform: `translate(${x} ${y + bob}) scale(${flip ? -scale : scale} ${scale})`,
    },
    s('ellipse', {
      cx: 0,
      cy: 110,
      rx: 132,
      ry: 12,
      fill: '#142221',
      opacity: 0.24,
    }),
    leg(-82, a, '#52463a'),
    leg(49, -a, '#52463a'),
    P(
      'M-133 -57 Q-126 -100 -82 -102 Q-55 -168 -13 -103 Q42 -109 72 -71 L98 -66 Q108 -94 114 -139 Q118 -170 137 -178 Q153 -184 163 -169 L179 -161 L175 -148 L152 -145 Q148 -108 146 -69 Q144 -31 100 -18 L66 -8 Q-17 1 -97 -6 Q-137 -14 -133 -57Z',
      '#77644d',
      {
        stroke: '#d9bf91',
        strokeOpacity: 0.26,
        strokeWidth: 2,
      },
    ),
    P(
      'M-120 -64 Q-88 -89 -52 -85 M-45 -99 Q-28 -136 -10 -100 M-102 -21 Q-20 -8 61 -21',
      'none',
      {
        stroke: '#dbc398',
        strokeWidth: 3,
        opacity: 0.23,
      },
    ),
    P(
      'M-143 -67 Q-164 -53 -164 -27',
      'none',
      {
        stroke: '#77644d',
        strokeWidth: 7,
        strokeLinecap: 'round',
      },
    ),
    P(
      'M-91 -100 Q-40 -111 25 -94 L32 -59 Q-24 -75 -93 -63Z',
      '#a27e59',
      { stroke: '#e1bb80', strokeWidth: 2 },
    ),
    P(
      'M-84 -90 Q-31 -101 19 -87 M-85 -82 Q-29 -91 22 -78',
      'none',
      {
        stroke: '#e9cf9f',
        strokeWidth: 2,
        opacity: 0.48,
      },
    ),
    P(
      'M-70 -100 L-65 -61 M-28 -105 L-25 -65 M12 -99 L17 -62',
      'none',
      {
        stroke: '#5b4738',
        strokeWidth: 3,
        opacity: 0.8,
      },
    ),
    leg(-48, -a * 0.8, '#8c7255'),
    leg(85, a * 0.8, '#8c7255'),
    C(161, -160, 2.5, { fill: '#2d302a' }),
    P(
      'M141 -145 Q155 -136 172 -146',
      'none',
      {
        stroke: '#4d4135',
        strokeWidth: 1.6,
      },
    ),
  );
}

function LuminousMark({
  x,
  y,
  frame = 0,
  scale = 1,
}) {
  const pulse =
    1 + Math.sin(frame / 28) * 0.035;
  return G(
    {
      transform: `translate(${x} ${y}) scale(${scale * pulse})`,
    },
    C(0, 0, 135, {
      fill: 'url(#sunGlow)',
      opacity: 0.75,
    }),
    C(0, 0, 66, {
      fill: 'none',
      stroke: '#f5d8a2',
      strokeWidth: 1.2,
      opacity: 0.45,
    }),
    C(0, 0, 48, {
      fill: 'none',
      stroke: '#ffebc7',
      strokeWidth: 1,
      opacity: 0.65,
    }),
    C(0, 0, 28, {
      fill: '#fbe7b8',
      opacity: 0.9,
    }),
    C(0, 0, 18, { fill: '#fff6df' }),
    G(
      { opacity: 0.45, stroke: '#ffdfaa' },
      ...Array.from(
        { length: 12 },
        (_, i) => {
          const a =
            (i * PI) / 6 + frame / 900;
          return line(
            Math.cos(a) * 75,
            Math.sin(a) * 75,
            Math.cos(a) * 85,
            Math.sin(a) * 85,
            { key: i, strokeWidth: 1.5 },
          );
        },
      ),
    ),
  );
}

function PlaceLabel({
  x,
  y,
  title,
  sub = '',
  align = 'left',
  dark = false,
}) {
  const anchor =
    align === 'right' ? 'end' : 'start';
  return G(
    null,
    T(x, y, title, {
      ...font,
      fill: dark ? ink : cream,
      fontSize: 24,
      fontWeight: 800,
      letterSpacing: 2,
      textAnchor: anchor,
    }),
    sub
      ? T(x, y + 28, sub, {
          ...font,
          fill: dark ? '#605849' : '#dfd4bd',
          fontSize: 17,
          letterSpacing: 1,
          textAnchor: anchor,
        })
      : null,
  );
}

function Compass({
  x,
  y,
  frame = 0,
  size = 80,
  dark = false,
}) {
  const col = dark ? '#725c40' : gold;
  return G(
    {
      transform: `translate(${x} ${y})`,
      fill: 'none',
      stroke: col,
      opacity: 0.8,
    },
    C(0, 0, size, { strokeWidth: 1 }),
    C(0, 0, size * 0.75, { strokeWidth: 1 }),
    ...Array.from({ length: 16 }, (_, i) => {
      const a = (i * PI) / 8;
      return line(
        Math.cos(a) * size * 0.84,
        Math.sin(a) * size * 0.84,
        Math.cos(a) * size * 0.97,
        Math.sin(a) * size * 0.97,
        {
          key: i,
          stroke: col,
          strokeWidth: i % 4 === 0 ? 2 : 1,
        },
      );
    }),
    G(
      {
        transform: `rotate(${Math.sin(frame / 100) * 4})`,
      },
      P(
        `M0 ${-size * 0.62} L${size * 0.12} 0 L0 ${size * 0.62} L${-size * 0.12} 0Z`,
        col,
        { fillOpacity: 0.8, stroke: 'none' },
      ),
      C(0, 0, 4, {
        fill: col,
        stroke: 'none',
      }),
    ),
    T(0, -size - 14, 'N', {
      ...font,
      fill: col,
      fontSize: 14,
      textAnchor: 'middle',
      fontWeight: 800,
    }),
  );
}

function OldMap({ frame }) {
  const reveal = entrance(frame, 20, 100);
  const route =
    'M258 505 C 325 537 305 610 378 645 C 430 669 423 735 490 770 C 558 806 588 859 650 872 C 706 884 726 949 800 1000';
  return G(
    null,
    P(
      'M106 412 Q117 394 140 404 L941 404 Q963 403 974 416 L968 1127 Q957 1147 939 1138 L135 1140 Q115 1140 104 1126Z',
      'url(#paper)',
      { stroke: '#d0b283', strokeWidth: 3 },
    ),
    R(109, 405, 861, 734, {
      fill: 'url(#fibres)',
      opacity: 0.7,
    }),
    R(128, 426, 820, 690, {
      fill: 'none',
      stroke: '#896d4f',
      strokeWidth: 1,
      opacity: 0.6,
    }),
    G(
      { clipPath: 'url(#mapClip)' },
      G(
        {
          stroke: '#8b765b',
          fill: 'none',
          opacity: 0.31,
        },
        P(
          'M-20 570 Q200 485 330 580 T690 550 T1110 545',
          'none',
          { strokeWidth: 2 },
        ),
        P(
          'M-10 610 Q205 535 337 625 T690 593 T1100 595',
          'none',
        ),
        P(
          'M-10 655 Q210 585 340 672 T690 640 T1100 640',
          'none',
        ),
        P(
          'M-10 700 Q220 635 340 719 T680 690 T1100 688',
          'none',
        ),
        P(
          'M-10 745 Q210 680 345 765 T680 733 T1100 730',
          'none',
        ),
        P(
          'M-10 789 Q225 729 350 810 T690 777 T1100 775',
          'none',
        ),
        P(
          'M-10 835 Q215 775 345 855 T680 825 T1100 821',
          'none',
        ),
        P(
          'M-10 885 Q218 825 353 904 T681 875 T1100 869',
          'none',
        ),
        P(
          'M-10 930 Q220 872 350 950 T687 920 T1100 916',
          'none',
        ),
        P(
          'M-10 977 Q220 920 353 998 T690 965 T1100 962',
          'none',
        ),
        P(
          'M-10 1025 Q222 966 350 1045 T690 1015 T1100 1008',
          'none',
        ),
      ),
      G(
        { fill: '#b49d79', opacity: 0.5 },
        P(
          'M150 740l31 -32 32 32 27 -25 33 25Z',
          '#aa9372',
        ),
        P(
          'M628 610l31 -32 32 32 27 -25 33 25Z',
          '#aa9372',
        ),
        P(
          'M244 1000l31 -32 32 32 27 -25 33 25Z',
          '#aa9372',
        ),
        P(
          'M695 760l24 -26 24 26 21 -20 26 20Z',
          '#aa9372',
        ),
      ),
      P(route, 'none', {
        stroke: '#be6c4e',
        strokeWidth: 5,
        strokeLinecap: 'round',
        strokeDasharray: '10 13',
        opacity: 0.3,
      }),
      P(route, 'none', {
        stroke: '#a9553f',
        strokeWidth: 5,
        strokeLinecap: 'round',
        strokeDasharray: `${reveal * 760} 760`,
      }),
      C(258, 505, 9, { fill: '#a9553f' }),
      C(258, 505, 17, {
        fill: 'none',
        stroke: '#a9553f',
        strokeWidth: 2,
      }),
      C(800, 1000, 9, {
        fill: '#a9553f',
        opacity: reveal,
      }),
      C(800, 1000, 17, {
        fill: 'none',
        stroke: '#a9553f',
        strokeWidth: 2,
        opacity: reveal,
      }),
      h(PlaceLabel, {
        x: 287,
        y: 503,
        title: 'KHAIBAR',
        sub: 'TITIK KEPULANGAN',
        dark: true,
      }),
      h(PlaceLabel, {
        x: 778,
        y: 1050,
        title: 'MADINAH',
        sub: 'ARAH PERJALANAN',
        align: 'right',
        dark: true,
      }),
      h(Compass, {
        x: 823,
        y: 560,
        size: 66,
        frame,
        dark: true,
      }),
    ),
    T(
      150,
      1088,
      'PETA ILUSTRATIF · BUKAN RUTE PASTI',
      {
        ...font,
        fill: '#78654d',
        fontSize: 16,
        letterSpacing: 1.5,
      },
    ),
  );
}

function Rug({ x, y, scale = 1 }) {
  return G(
    {
      transform: `translate(${x} ${y}) scale(${scale})`,
    },
    P(
      'M-88 0 Q-65 -24 0 -22 Q65 -24 88 0 L101 25 Q0 49 -101 25Z',
      '#976448',
      { stroke: '#d6b18b', strokeWidth: 2 },
    ),
    P(
      'M-68 4 Q0 -5 68 4 L78 18 Q0 29 -78 18Z',
      'none',
      {
        stroke: '#e4c59a',
        strokeWidth: 2,
        opacity: 0.7,
      },
    ),
    P(
      'M-43 8 l14 8 14 -8 15 8 15 -8 15 8 14 -8',
      'none',
      {
        stroke: '#e4c59a',
        strokeWidth: 2,
      },
    ),
    ...Array.from({ length: 9 }, (_, i) =>
      line(
        -83 + i * 21,
        27,
        -87 + i * 21,
        34,
        {
          key: i,
          stroke: '#ddc39f',
          strokeWidth: 1.5,
        },
      ),
    ),
  );
}

function NightCamp({ frame, dawn = false }) {
  return G(
    null,
    P(
      'M109 1190 Q380 1150 620 1205 T982 1198',
      'none',
      {
        stroke: '#d8bc93',
        opacity: 0.26,
        strokeWidth: 3,
      },
    ),
    h(Rug, { x: 275, y: 1190, scale: 1.12 }),
    h(Rug, { x: 456, y: 1220, scale: 0.8 }),
    h(ClothFigure, {
      x: 272,
      y: 1120,
      scale: 0.82,
      frame,
      mode: 'rest',
      color: 'rust',
    }),
    h(ClothFigure, {
      x: 449,
      y: 1165,
      scale: 0.64,
      frame,
      mode: 'rest',
    }),
    h(Camel, {
      x: 746,
      y: 1125,
      scale: 1.1,
      frame,
      moving: false,
      flip: true,
    }),
    h(ClothFigure, {
      x: 630,
      y: 1123,
      scale: 0.92,
      frame,
      mode: 'sit',
      color: 'green',
    }),
    h(LuminousMark, {
      x: 447,
      y: 1040,
      frame,
      scale: 0.7,
    }),
    h(PlaceLabel, {
      x: 120,
      y: 658,
      title: dawn
        ? 'FAJAR MENDEKAT'
        : 'MALAM PERJALANAN',
      sub: dawn
        ? 'Bilal berjaga menghadap ufuk'
        : 'Rombongan berhenti untuk beristirahat',
    }),
    P('M120 720H375', 'none', {
      stroke: gold,
      strokeWidth: 2,
      opacity: 0.55,
    }),
  );
}

function SleepDiagram({ frame }) {
  const reveal = entrance(frame, 28, 115);
  const ring = entrance(frame, 12, 50);
  const clockAngle =
    -90 + Math.min(1, frame / 250) * 290;
  return G(
    null,
    R(94, 450, 892, 680, {
      rx: 5,
      fill: '#18312f',
      fillOpacity: 0.93,
      stroke: '#d0a46e',
      strokeWidth: 2,
    }),
    R(109, 465, 862, 650, {
      rx: 2,
      fill: 'url(#fibres)',
      opacity: 0.4,
    }),
    T(138, 518, 'ILMU TIDUR', {
      ...font,
      fill: gold,
      fontSize: 20,
      fontWeight: 800,
      letterSpacing: 4,
    }),
    T(138, 562, 'Tubuh dan jam biologis', {
      ...serif,
      fill: cream,
      fontSize: 45,
      fontWeight: 600,
    }),
    line(138, 584, 942, 584, {
      stroke: '#d5b588',
      strokeWidth: 1,
      opacity: 0.5,
    }),
    G(
      { transform: 'translate(295 785)' },
      C(0, 0, 145, {
        fill: '#253e39',
        stroke: '#b99869',
        strokeWidth: 1.4,
      }),
      C(0, 0, 119, {
        fill: 'none',
        stroke: '#d4bc90',
        strokeWidth: 1,
        opacity: 0.6,
      }),
      ...Array.from(
        { length: 24 },
        (_, i) => {
          const a = (i * PI) / 12 - PI / 2;
          return line(
            Math.cos(a) * 126,
            Math.sin(a) * 126,
            Math.cos(a) *
              (i % 6 === 0 ? 140 : 134),
            Math.sin(a) *
              (i % 6 === 0 ? 140 : 134),
            {
              key: i,
              stroke: '#e8d0a4',
              strokeWidth:
                i % 6 === 0 ? 2 : 1,
            },
          );
        },
      ),
      P(
        `M0 -112 A112 112 0 ${ring > 0.5 ? 1 : 0} 1 ${Math.cos(-PI / 2 + 2 * PI * ring) * 112} ${Math.sin(-PI / 2 + 2 * PI * ring) * 112}`,
        'none',
        {
          stroke: '#dda36c',
          strokeWidth: 9,
          strokeLinecap: 'round',
        },
      ),
      P('M0 -44 L0 7 L41 30', 'none', {
        stroke: '#f0d9b2',
        strokeWidth: 5,
        strokeLinecap: 'round',
        transform: `rotate(${clockAngle})`,
      }),
      C(0, 0, 7, { fill: '#f0d9b2' }),
      T(0, 199, 'JAM BIOLOGIS', {
        ...font,
        fill: cream,
        fontSize: 18,
        textAnchor: 'middle',
        letterSpacing: 2,
        fontWeight: 800,
      }),
    ),
    G(
      { transform: 'translate(505 620)' },
      T(0, 19, 'TEKANAN TIDUR', {
        ...font,
        fill: '#c5d5c5',
        fontSize: 17,
        letterSpacing: 2,
        fontWeight: 800,
      }),
      P('M0 260 H360 M0 70 V260', 'none', {
        stroke: '#d4c4a6',
        strokeWidth: 1.5,
        opacity: 0.7,
      }),
      P(
        'M0 220 C70 205 85 174 150 162 S255 95 355 78',
        'none',
        {
          stroke: '#b9c8ac',
          strokeWidth: 5,
          strokeLinecap: 'round',
          strokeDasharray: '500 500',
          strokeDashoffset:
            500 * (1 - reveal),
        },
      ),
      G(
        {
          opacity: 0.35,
          stroke: '#c6c9b8',
          strokeWidth: 1,
        },
        line(0, 205, 360, 205),
        line(0, 150, 360, 150),
        line(0, 95, 360, 95),
      ),
      T(0, 302, 'LEBIH LAMA TERJAGA →', {
        ...font,
        fill: '#c5d5c5',
        fontSize: 16,
        letterSpacing: 1.5,
      }),
      T(
        0,
        347,
        'Ilustrasi umum, bukan diagnosis',
        {
          ...font,
          fill: '#b9c4b6',
          fontSize: 17,
        },
      ),
    ),
    T(140, 1080, 'DUA PROSES BERBEDA', {
      ...font,
      fill: gold,
      fontSize: 16,
      fontWeight: 800,
      letterSpacing: 2,
    }),
  );
}

function WaterVessel({ x, y, frame }) {
  const tilt = Math.sin(frame / 45) * 3;
  const water = frame > 60;
  return G(
    { transform: `translate(${x} ${y})` },
    s('ellipse', {
      cx: 0,
      cy: 180,
      rx: 180,
      ry: 22,
      fill: '#172c2a',
      opacity: 0.26,
    }),
    G(
      { transform: `rotate(${tilt} 0 70)` },
      P(
        'M-115 -18 Q-155 -90 -76 -105 Q-33 -107 -40 -71 Q-50 -49 -62 -39',
        'none',
        {
          stroke: '#c49868',
          strokeWidth: 12,
        },
      ),
      P(
        'M-55 -89 L58 -89 L52 -62 Q103 -35 105 44 Q106 144 20 167 L-58 157 Q-113 128 -105 42 Q-100 -27 -55 -58Z',
        '#a97e57',
        {
          stroke: '#efd0a1',
          strokeWidth: 3,
        },
      ),
      P(
        'M-50 -88 Q0 -101 55 -88 L55 -70 Q0 -59 -50 -70Z',
        '#d5af78',
      ),
      P(
        'M-78 -5 Q0 -28 83 -7 M-92 21 Q0 1 95 21 M-90 111 Q0 131 89 108',
        'none',
        {
          stroke: '#ecc79a',
          strokeWidth: 3,
          opacity: 0.55,
        },
      ),
      P(
        'M90 0 Q154 -32 198 -4 Q164 0 137 41 L99 47Z',
        '#b98d62',
        {
          stroke: '#e4c298',
          strokeWidth: 3,
        },
      ),
      P('M-60 33 Q-45 104 -21 135', 'none', {
        stroke: '#f0c996',
        strokeWidth: 4,
        opacity: 0.35,
      }),
    ),
    water
      ? G(
          {
            opacity: entrance(frame, 60, 20),
          },
          P(
            'M198 0 Q230 65 222 148',
            'none',
            {
              stroke: '#b9d8c9',
              strokeWidth: 7,
              strokeLinecap: 'round',
              opacity: 0.8,
            },
          ),
          C(
            225,
            161 + Math.sin(frame / 6) * 8,
            5,
            {
              fill: '#dcead5',
            },
          ),
          s('ellipse', {
            cx: 220,
            cy: 180,
            rx:
              62 + Math.sin(frame / 12) * 4,
            ry: 12,
            fill: 'none',
            stroke: '#c0d9c6',
            strokeWidth: 2,
            opacity: 0.6,
          }),
        )
      : null,
  );
}

function RosetteSeal({ x, y, frame }) {
  return G(
    { transform: `translate(${x} ${y})` },
    C(0, 0, 99, {
      fill: '#aa684b',
      stroke: '#e9ca93',
      strokeWidth: 3,
    }),
    C(0, 0, 82, {
      fill: 'none',
      stroke: '#f1d4a4',
      strokeWidth: 1,
      opacity: 0.75,
    }),
    h(Ornament, {
      x: 0,
      y: 0,
      size: 68,
      frame,
      opacity: 0.75,
    }),
    C(0, 0, 23, { fill: '#deb77e' }),
    C(0, 0, 13, { fill: '#8b5946' }),
  );
}

function TitlePanel({
  frame,
  title,
  kicker,
  body,
  seal = false,
}) {
  const t = entrance(frame, 3, 32);
  return G(
    {
      transform: `translate(0 ${(1 - t) * 24})`,
      opacity: t,
    },
    P(
      'M110 466 L940 466 L962 486 L962 992 L940 1012 L110 1012 L88 992 L88 486Z',
      'url(#paper)',
      { stroke: '#e4c395', strokeWidth: 3 },
    ),
    R(92, 470, 866, 538, {
      fill: 'url(#fibres)',
      opacity: 0.7,
    }),
    P(
      'M123 487 H927 L941 501 V977 L927 991 H123 L109 977 V501Z',
      'none',
      {
        stroke: '#8f7653',
        strokeWidth: 1.4,
        opacity: 0.75,
      },
    ),
    line(140, 608, 910, 608, {
      stroke: '#a58964',
      strokeWidth: 1,
    }),
    T(140, 552, kicker, {
      ...font,
      fill: '#9c684c',
      fontSize: 19,
      fontWeight: 800,
      letterSpacing: 4,
    }),
    T(140, 696, title, {
      ...serif,
      fill: '#273b36',
      fontSize: 64,
      fontWeight: 600,
    }),
    T(140, 760, body, {
      ...font,
      fill: '#554e40',
      fontSize: 24,
      fontWeight: 600,
    }),
    P('M140 824 H695', 'none', {
      stroke: '#ad9472',
      strokeWidth: 1,
    }),
    G(
      { opacity: 0.6 },
      T(140, 883, 'CATATAN KISAH', {
        ...font,
        fill: '#816c53',
        fontSize: 15,
        letterSpacing: 2.4,
        fontWeight: 800,
      }),
      T(140, 918, 'HR. MUSLIM 680', {
        ...font,
        fill: '#816c53',
        fontSize: 17,
        letterSpacing: 2,
        fontWeight: 800,
      }),
    ),
    seal
      ? h(RosetteSeal, {
          x: 828,
          y: 856,
          frame,
        })
      : h(Ornament, {
          x: 831,
          y: 853,
          size: 67,
          frame,
          opacity: 0.6,
        }),
  );
}

function WakeSun({ frame }) {
  const progress = entrance(frame, 0, 140);
  return G(
    null,
    C(786, 820 - progress * 210, 290, {
      fill: 'url(#sunGlow)',
      opacity: 0.65,
    }),
    C(786, 820 - progress * 210, 73, {
      fill: '#f6db9d',
      opacity: 0.95,
    }),
    G(
      { stroke: '#f0cf9c', opacity: 0.4 },
      ...Array.from(
        { length: 12 },
        (_, i) => {
          const a = (2 * PI * i) / 12;
          const x = 786,
            y = 820 - progress * 210;
          return line(
            x + Math.cos(a) * 91,
            y + Math.sin(a) * 91,
            x + Math.cos(a) * 120,
            y + Math.sin(a) * 120,
            { key: i, strokeWidth: 2 },
          );
        },
      ),
    ),
    h(Rug, { x: 290, y: 1230, scale: 1 }),
    h(ClothFigure, {
      x: 310,
      y: 1080,
      frame,
      scale: 1.08,
      mode: frame < 95 ? 'sit' : 'stand',
      color: 'rust',
    }),
    h(ClothFigure, {
      x: 720,
      y: 1125,
      frame,
      scale: 0.86,
      mode: frame < 115 ? 'sit' : 'stand',
    }),
    h(LuminousMark, {
      x: 500,
      y: 1050,
      frame,
      scale: 0.78,
    }),
    h(PlaceLabel, {
      x: 125,
      y: 660,
      title: 'CAHAYA PAGI',
      sub: 'Rombongan terbangun setelah matahari terbit',
    }),
  );
}

function Opening({ frame }) {
  const slide = entrance(frame, 0, 42);
  return G(
    null,
    G(
      { opacity: 0.35 },
      h(Ornament, {
        x: 820,
        y: 575,
        size: 160,
        frame,
        opacity: 0.55,
      }),
    ),
    h(PlaceLabel, {
      x: 122,
      y: 610,
      title: 'SEBUAH PERTANYAAN',
      sub: 'Bagaimana jika Subuh terlewat?',
    }),
    P('M122 672 H390', 'none', {
      stroke: gold,
      strokeWidth: 2,
      opacity: 0.6,
    }),
    G(
      {
        transform: `translate(${(1 - slide) * 45} 0)`,
        opacity: slide,
      },
      h(Camel, {
        x: 704,
        y: 1156,
        scale: 1.12,
        frame,
        moving: true,
      }),
      h(ClothFigure, {
        x: 312,
        y: 1073,
        scale: 1.02,
        frame,
        mode: 'walk',
        color: 'rust',
      }),
      h(ClothFigure, {
        x: 862,
        y: 1110,
        scale: 0.77,
        frame,
        mode: 'walk',
      }),
      h(LuminousMark, {
        x: 487,
        y: 1028,
        frame,
        scale: 0.9,
      }),
    ),
    T(120, 1306, 'MALAM → PAGI', {
      ...font,
      fill: '#e8d9bc',
      fontSize: 15,
      letterSpacing: 3,
      opacity: 0.72,
    }),
  );
}

function Traveling({ frame }) {
  const travel = (frame * 0.32) % 90;
  return G(
    null,
    P(
      'M-100 1226 Q230 1172 540 1223 T1180 1195',
      'none',
      {
        stroke: '#ebcb9c',
        strokeWidth: 2,
        opacity: 0.35,
      },
    ),
    h(Camel, {
      x: 320 + travel,
      y: 1110,
      scale: 0.9,
      frame,
      moving: true,
    }),
    h(ClothFigure, {
      x: 154 + travel,
      y: 1080,
      scale: 0.8,
      frame,
      mode: 'walk',
      color: 'rust',
    }),
    h(Camel, {
      x: 732 + travel * 0.65,
      y: 1190,
      scale: 1.2,
      frame: frame + 32,
      moving: true,
    }),
    h(ClothFigure, {
      x: 540 + travel * 0.65,
      y: 1110,
      scale: 1.05,
      frame,
      mode: 'walk',
    }),
    h(LuminousMark, {
      x: 514 + travel * 0.65,
      y: 1015,
      frame,
      scale: 0.7,
    }),
    h(PlaceLabel, {
      x: 125,
      y: 647,
      title: 'BERPINDAH TEMPAT',
      sub: 'Rombongan menuntun tunggangan',
    }),
    P('M125 710 H455', 'none', {
      stroke: gold,
      strokeWidth: 2,
      opacity: 0.6,
    }),
    P(
      'M123 770 H335 M310 751 L335 770 L310 789',
      'none',
      {
        stroke: '#ecce98',
        strokeWidth: 2,
        opacity: 0.65,
      },
    ),
  );
}

function Worship({ frame }) {
  return G(
    null,
    G(
      {
        opacity:
          1 - entrance(frame, 132, 30),
      },
      h(PlaceLabel, {
        x: 130,
        y: 635,
        title: 'BERSIAP UNTUK SHALAT',
        sub: 'Wudhu, ikamah, lalu berjamaah',
      }),
      h(WaterVessel, {
        x: 535,
        y: 900,
        frame,
      }),
      h(Ornament, {
        x: 820,
        y: 695,
        size: 74,
        frame,
        opacity: 0.45,
      }),
    ),
    G(
      { opacity: entrance(frame, 168, 30) },
      P(
        'M100 1120 Q500 1040 980 1120',
        'none',
        {
          stroke: '#ddc5a0',
          opacity: 0.38,
          strokeWidth: 2,
        },
      ),
      ...Array.from({ length: 5 }, (_, i) =>
        h(ClothFigure, {
          key: i,
          x: 220 + i * 155,
          y: 1085 + (i % 2) * 13,
          scale: 0.76,
          frame: frame + i * 4,
          mode: 'stand',
          color: i % 2 ? 'rust' : 'green',
        }),
      ),
      h(LuminousMark, {
        x: 540,
        y: 1015,
        frame,
        scale: 0.65,
      }),
    ),
  );
}

function Response({ frame }) {
  const t = entrance(frame, 330, 40);
  return G(
    null,
    G(
      { opacity: 0.28 },
      h(Ornament, {
        x: 785,
        y: 635,
        size: 164,
        frame,
        opacity: 0.6,
      }),
    ),
    P('M105 720 Q225 689 351 724', 'none', {
      stroke: '#d6b88e',
      strokeWidth: 2,
      opacity: 0.45,
    }),
    h(ClothFigure, {
      x: 315,
      y: 1035,
      scale: 1.13,
      frame,
      mode: 'stand',
      color: 'rust',
    }),
    h(ClothFigure, {
      x: 760,
      y: 1060,
      scale: 1.0,
      frame,
      mode: 'stand',
    }),
    h(LuminousMark, {
      x: 535,
      y: 985,
      frame,
      scale: 0.82,
    }),
    G(
      {
        opacity: t,
        transform: `translate(0 ${(1 - t) * 18})`,
      },
      P(
        'M215 539 Q215 510 245 510 H573 Q605 510 605 542 V614 Q605 642 575 642 H397 L361 670 L370 642 H245 Q215 642 215 614Z',
        '#e4d4b5',
        {
          fillOpacity: 0.94,
          stroke: '#c49b6a',
          strokeWidth: 2,
        },
      ),
      T(250, 568, 'BERGERAK MAJU', {
        ...font,
        fill: '#3a4b40',
        fontSize: 20,
        fontWeight: 800,
        letterSpacing: 2.3,
      }),
      T(
        250,
        607,
        'Tidak berlama-lama menyalahkan',
        {
          ...font,
          fill: '#625a48',
          fontSize: 18,
        },
      ),
    ),
    h(PlaceLabel, {
      x: 122,
      y: 1310,
      title: 'KETENANGAN',
      sub: 'Menghadapi kesalahan dengan tindakan',
    }),
  );
}

function Art({ scene, frame }) {
  const dawn = scene.index >= 5;
  const mode = scene.index;
  const artwork =
    mode === 1
      ? h(Opening, { frame })
      : mode === 2
        ? h(OldMap, { frame })
        : mode === 3
          ? h(NightCamp, { frame })
          : mode === 4
            ? G(
                null,
                G(
                  {
                    opacity:
                      1 -
                      entrance(
                        frame,
                        66,
                        20,
                      ),
                  },
                  h(NightCamp, {
                    frame,
                    dawn: true,
                  }),
                ),
                G(
                  {
                    opacity: entrance(
                      frame,
                      66,
                      25,
                    ),
                  },
                  h(SleepDiagram, {
                    frame: Math.max(
                      0,
                      frame - 66,
                    ),
                  }),
                ),
              )
            : mode === 5
              ? h(WakeSun, { frame })
              : mode === 6
                ? h(Response, { frame })
                : mode === 7
                  ? h(Traveling, { frame })
                  : mode === 8
                    ? h(Worship, { frame })
                    : h(TitlePanel, {
                        frame,
                        kicker:
                          'PELAJARAN FIKIH',
                        title:
                          'Segera tunaikan',
                        body: 'Ketika terbangun atau teringat.',
                        seal: true,
                      });
  const intro = entrance(frame, 0, 18);
  return s(
    'svg',
    {
      viewBox: '0 0 1080 1920',
      width: '100%',
      height: '100%',
      style: {
        position: 'absolute',
        inset: 0,
      },
    },
    h(Defs, { dawn }),
    R(0, 0, 1080, 1920, { fill: '#102527' }),
    G(
      { clipPath: 'url(#artClip)' },
      h(Terrain, {
        frame,
        dawn,
        variant: mode,
      }),
      G(
        {
          opacity: intro,
          transform: `translate(0 ${(1 - intro) * 16})`,
        },
        artwork,
      ),
    ),
    R(44, 286, 992, 1120, {
      fill: 'none',
      stroke: '#d3b186',
      strokeWidth: 1.5,
      opacity: 0.65,
    }),
    G(
      {
        stroke: '#e3c899',
        strokeWidth: 1,
        opacity: 0.45,
      },
      line(27, 286, 57, 286),
      line(44, 270, 44, 300),
      line(1022, 286, 1052, 286),
      line(1036, 270, 1036, 300),
      line(27, 1406, 57, 1406),
      line(44, 1392, 44, 1422),
      line(1022, 1406, 1052, 1406),
      line(1036, 1392, 1036, 1422),
    ),
    R(0, 0, 1080, 1920, {
      fill: 'url(#speckle)',
      opacity: 0.16,
    }),
  );
}

const sectionNames = [
  'PERTANYAAN PAGI',
  'PULANG DARI KHAIBAR',
  'MENANTI FAJAR',
  'SAAT KANTUK DATANG',
  'MATAHARI TERBIT',
  'RESPONS YANG TENANG',
  'MELANGKAH MAJU',
  'KEMBALI BERIBADAH',
  'SEGERA KEMBALI',
];

function Caption({ scene, frame }) {
  const time = frame / 30;
  const cues = captionCues(scene);
  const cue = cues.find(
    (c) => time >= c.start && time < c.end,
  );
  if (!cue) return null;
  return h(
    'div',
    {
      style: {
        position: 'absolute',
        left: 100,
        right: 100,
        top: 1504,
        height: 194,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        fontFamily: 'Manrope, sans-serif',
        fontSize: 49,
        lineHeight: 1.32,
        fontWeight: 800,
        color: '#f9f1e2',
        textShadow:
          '0 3px 12px rgba(0,0,0,.35)',
      },
    },
    h(
      'div',
      null,
      cue.words.map((word, i) =>
        h(
          'span',
          {
            key: i,
            style: {
              color:
                time >= word.start &&
                time < word.end
                  ? '#efc483'
                  : '#f9f1e2',
            },
          },
          word.text + ' ',
        ),
      ),
    ),
  );
}

function FrameChrome({
  scene,
  globalFrame,
}) {
  return h(
    React.Fragment,
    null,
    h(
      'div',
      {
        style: {
          position: 'absolute',
          top: 62,
          left: 57,
          color: '#dabb8a',
          fontFamily: 'Manrope, sans-serif',
          fontWeight: 800,
          fontSize: 17,
          letterSpacing: 3,
        },
      },
      'KISAH  /  HIKMAH',
    ),
    h(
      'div',
      {
        style: {
          position: 'absolute',
          top: 60,
          right: 57,
          color: '#f6eddb',
          fontFamily: 'Manrope, sans-serif',
          fontWeight: 800,
          fontSize: 24,
          letterSpacing: -0.4,
          textShadow: '0 2px 8px #142322',
        },
      },
      'Anakteladan28',
    ),
    h('div', {
      style: {
        position: 'absolute',
        top: 126,
        left: 58,
        right: 58,
        height: 1,
        background: 'rgba(228,204,166,.36)',
      },
    }),
    h(
      'div',
      {
        style: {
          position: 'absolute',
          top: 167,
          left: 58,
          color: '#c6a779',
          fontFamily: 'Manrope, sans-serif',
          fontWeight: 800,
          fontSize: 19,
          letterSpacing: 3,
        },
      },
      `${String(scene.index).padStart(2, '0')} / 09`,
    ),
    h(
      'div',
      {
        style: {
          position: 'absolute',
          top: 156,
          left: 204,
          right: 58,
          color: cream,
          fontFamily:
            'EB Garamond, Georgia, serif',
          fontWeight: 600,
          fontSize: 43,
          letterSpacing: 1,
        },
      },
      sectionNames[scene.index - 1],
    ),
    h('div', {
      style: {
        position: 'absolute',
        top: 1452,
        left: 66,
        right: 66,
        height: 1,
        background: 'rgba(231,207,171,.34)',
      },
    }),
    h(
      'div',
      {
        style: {
          position: 'absolute',
          bottom: 103,
          left: 65,
          color: '#cdbb9a',
          fontFamily: 'Manrope, sans-serif',
          fontSize: 16,
          letterSpacing: 2.5,
          fontWeight: 600,
        },
      },
      'HR. MUSLIM 680',
    ),
    h(
      'div',
      {
        style: {
          position: 'absolute',
          bottom: 103,
          right: 65,
          color: '#b7c4b8',
          fontFamily: 'Manrope, sans-serif',
          fontSize: 15,
          letterSpacing: 2,
        },
      },
      'CATATAN KISAH',
    ),
    h(
      'div',
      {
        style: {
          position: 'absolute',
          bottom: 54,
          left: 45,
          right: 45,
          height: 4,
          background:
            'rgba(232,215,186,.21)',
        },
      },
      h('div', {
        style: {
          height: '100%',
          width: `${(100 * (globalFrame + 1)) / totalFrames}%`,
          background: '#e4bd82',
        },
      }),
    ),
  );
}

function Shot({
  scene,
  frame,
  globalFrame,
}) {
  return h(
    AbsoluteFill,
    {
      style: { backgroundColor: '#102527' },
    },
    h(Art, { scene, frame }),
    h(FrameChrome, { scene, globalFrame }),
    h(Caption, { scene, frame }),
  );
}

export function Episode() {
  const globalFrame = useCurrentFrame();
  let start = 0;
  let selected = scenes[scenes.length - 1];
  for (const scene of scenes) {
    if (
      globalFrame <
      start + sceneFrames(scene)
    ) {
      selected = scene;
      break;
    }
    start += sceneFrames(scene);
  }
  let audioStart = 0;
  const audio = scenes.map((scene) => {
    const from = audioStart;
    const duration = sceneFrames(scene);
    audioStart += duration;
    return h(
      Sequence,
      {
        key: scene.index,
        from,
        durationInFrames: duration,
      },
      h(Audio, {
        src: staticFile(
          `audio/y${scene.index}.mp3`,
        ),
      }),
    );
  });
  return h(
    AbsoluteFill,
    null,
    h(Shot, {
      scene: selected,
      frame: globalFrame - start,
      globalFrame,
    }),
    ...audio,
  );
}

import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { SANS } from '../../fonts';
import { curve, type Pt } from './ink';
import { seeded, clamp01, smooth } from '../motion';
import { T } from '../plate';

/* ------------------------------------------------------------------------- */
/* Dermatoglyphics, solved — not faked                                        */
/*                                                                            */
/* The ridges are streamlines of a warped elliptical whorl field with a small  */
/* spiral core, integrated across the volar pad and clipped by the pad matte.  */
/* Ridges genuinely end and genuinely fork, so the two minutiae the narration  */
/* points at are found in the geometry instead of being drawn on top of it.    */
/* ------------------------------------------------------------------------- */

export type Ridge = {
  pts: Pt[];
  w: number;
  /** 'ridge' | 'fork' — a fork is the branch that peeled off its parent */
  kind: 'ridge' | 'fork';
  /** distance from the pad centre, normalised, used for depth shading */
  r: number;
};

export type Minutia = { x: number; y: number; kind: 'bifurcation' | 'ending'; angle: number };

type Bucket = { d: string; w: number };
type Solve = {
  ridges: Ridge[];
  minutiae: Minutia[];
  pad: { a: number; b: number };
  groove: Bucket[];
  crest: Bucket[];
};

const CACHE = new Map<string, Solve>();

const makeField = (seed: number, a: number, b: number) => {
  const rnd = seeded(seed);
  const coreX = (rnd() - 0.5) * a * 0.18;
  const coreY = (rnd() - 0.5) * b * 0.22;
  const spin = 0.72 + rnd() * 0.5;
  const tilt = (rnd() - 0.5) * 0.4;
  const lobe = 0.1 + rnd() * 0.1;
  const phase = rnd() * 6.28;

  /** orientation of the ridge at a point (radians) */
  const dir = (x: number, y: number) => {
    const dx = (x - coreX) / a;
    const dy = (y - coreY) / b;
    const r = Math.hypot(dx, dy);
    const th = Math.atan2(dy, dx);
    // the core twists into a small spiral, the outer field settles into loops
    const twist = spin * Math.exp(-(r * r) / 0.16);
    const wave = lobe * Math.sin(3 * th + phase + r * 2.2) * clamp01(1.6 - r);
    return th + Math.PI / 2 + twist + wave + tilt;
  };

  const inside = (x: number, y: number) => {
    const th = Math.atan2((y - coreY) / b, (x - coreX) / a);
    const wob = 1 + 0.035 * Math.sin(3 * th + phase) + 0.02 * Math.sin(7 * th - phase);
    const nx = (x - coreX) / (a * wob);
    const ny = (y - coreY) / (b * wob);
    return nx * nx + ny * ny <= 1;
  };

  const walk = (start: Pt, sign: number, maxSteps: number): Pt[] => {
    const out: Pt[] = [start];
    let [x, y] = start;
    const step = 4.4;
    for (let i = 0; i < maxSteps; i += 1) {
      const t1 = dir(x, y);
      const mx = x + Math.cos(t1) * step * 0.5 * sign;
      const my = y + Math.sin(t1) * step * 0.5 * sign;
      const t2 = dir(mx, my);
      const nx = x + Math.cos(t2) * step * sign;
      const ny = y + Math.sin(t2) * step * sign;
      if (!inside(nx, ny)) break;
      out.push([nx, ny]);
      x = nx;
      y = ny;
    }
    return out;
  };

  return { dir, inside, walk, coreX, coreY };
};

const solve = (seed: number, a: number, b: number, spacing: number): Solve => {
  const key = `${seed}:${a}:${b}:${spacing}`;
  const cached = CACHE.get(key);
  if (cached) return cached;

  const { dir, inside, walk, coreX, coreY } = makeField(seed, a, b);
  const rnd = seeded(seed * 31 + 7);
  const ridges: Ridge[] = [];
  const minutiae: Minutia[] = [];

  const rMax = Math.min(a, b) * 0.995;
  for (let r = spacing * 0.9; r < rMax; r += spacing) {
    const circumference = 2 * Math.PI * r;
    const count = Math.max(6, Math.round(circumference / spacing));
    const offset = rnd() * Math.PI * 2;
    for (let k = 0; k < count; k += 1) {
      const ang = offset + (k / count) * Math.PI * 2;
      const sx = coreX + Math.cos(ang) * r;
      const sy = coreY + Math.sin(ang) * r * (b / a);
      if (!inside(sx, sy)) continue;
      const fwd = walk([sx, sy], 1, 230);
      const back = walk([sx, sy], -1, 230);
      let pts = back.slice(1).reverse().concat(fwd);
      if (pts.length < 8) continue;

      // ridge endings: a share of ridges stop early, the way real skin does
      const endingRoll = rnd();
      if (endingRoll < 0.17 && pts.length > 26) {
        const cut = Math.floor(pts.length * (0.55 + rnd() * 0.3));
        const trimmed = pts.slice(0, cut);
        const end = trimmed[trimmed.length - 1];
        const prev = trimmed[trimmed.length - 3] ?? trimmed[0];
        minutiae.push({
          x: end[0],
          y: end[1],
          kind: 'ending',
          angle: Math.atan2(end[1] - prev[1], end[0] - prev[0]),
        });
        pts = trimmed;
      }
      ridges.push({ pts, w: 1.35 + rnd() * 0.55, kind: 'ridge', r: r / rMax });

      // bifurcations: a branch peels off and diverges along the same field
      if (rnd() < 0.13 && pts.length > 40) {
        const at = Math.floor(pts.length * (0.3 + rnd() * 0.4));
        const [bx, by] = pts[at];
        const t = dir(bx, by);
        const nx = Math.cos(t + Math.PI / 2);
        const ny = Math.sin(t + Math.PI / 2);
        const side = rnd() < 0.5 ? 1 : -1;
        const branchStart: Pt = [bx + nx * 5.2 * side, by + ny * 5.2 * side];
        const branch = walk(branchStart, 1, 150);
        if (branch.length > 12) {
          minutiae.push({ x: bx, y: by, kind: 'bifurcation', angle: t });
          ridges.push({ pts: branch, w: 1.25 + rnd() * 0.4, kind: 'fork', r: r / rMax });
        }
      }
    }
  }

  // bake strokes: two width buckets, one path each — 4 draw calls total
  const thick = ridges.filter((r) => r.w >= 1.62);
  const thin = ridges.filter((r) => r.w < 1.62);
  const lifted = (list: Ridge[], dx: number, dy: number) =>
    list.map((r) => curve(r.pts.map(([x, y]): Pt => [x + dx, y + dy]))).join(' ');
  const result: Solve = {
    ridges,
    minutiae,
    pad: { a, b },
    groove: [
      { d: lifted(thick, 0, 0), w: 2.1 },
      { d: lifted(thin, 0, 0), w: 1.5 },
    ],
    crest: [
      { d: lifted(thick, -0.7, -1.05), w: 0.82 },
      { d: lifted(thin, -0.7, -1.05), w: 0.6 },
    ],
  };
  CACHE.set(key, result);
  return result;
};

/** A computed minutia of the requested kind, capped to the inner pad. */
export const pickMinutia = (solveResult: Solve, kind: 'bifurcation' | 'ending'): Minutia => {
  const { a, b } = solveResult.pad;
  const pool = solveResult.minutiae.filter((m) => {
    if (m.kind !== kind) return false;
    const nx = m.x / a;
    const ny = m.y / b;
    return nx * nx + ny * ny < 0.55;
  });
  const list = pool.length ? pool : solveResult.minutiae.filter((m) => m.kind === kind);
  return list[0] ?? { x: 0, y: 0, kind, angle: 0 };
};

const RidgeSet: React.FC<{ solveResult: Solve; tintA?: string; tintB?: string; opacity?: number }> = ({
  solveResult,
  tintA = '#2E1B12',
  tintB = '#E0B48A',
  opacity = 1,
}) => (
  <g opacity={opacity} fill="none" strokeLinecap="round">
    {solveResult.groove.map((b, i) => (
      <path key={`g${i}`} d={b.d} stroke={tintA} strokeWidth={b.w} opacity={0.62} />
    ))}
    {solveResult.crest.map((b, i) => (
      <path key={`c${i}`} d={b.d} stroke={tintB} strokeWidth={b.w} opacity={0.36} />
    ))}
  </g>
);

/* ------------------------------------------------------------------------- */
/* The volar fingertip                                                        */
/* ------------------------------------------------------------------------- */

const SILHOUETTE = (a: number, b: number) => {
  // palm-side index finger: rounded distal pad, gentle waist, then the shaft
  const top = -b;
  const sh = b * 1.06;
  const wTop = a * 0.96;
  const wWaist = a * 1.04;
  const wBase = a * 1.1;
  return `M ${-wTop * 0.62} ${top + b * 0.42}
    C ${-wTop * 0.9} ${top + b * 0.12}, ${-wTop * 0.98} ${top + b * 0.02}, ${-wTop * 0.62} ${top - 2}
    C ${-wTop * 0.2} ${top - b * 0.05}, ${wTop * 0.24} ${top - b * 0.045}, ${wTop * 0.6} ${top + 1}
    C ${wTop * 0.97} ${top + b * 0.04}, ${wTop * 1.0} ${top + b * 0.16}, ${wTop * 0.9} ${top + b * 0.4}
    C ${wWaist * 0.99} ${top + b * 0.85}, ${wWaist * 0.98} ${sh * 0.9}, ${wWaist} ${sh}
    C ${wBase} ${sh + b * 0.7}, ${wBase * 0.98} ${sh + b * 1.5}, ${wBase} ${sh + b * 2.4}
    L ${wBase * 0.96} ${sh + b * 3.4}
    L ${-wBase * 0.96} ${sh + b * 3.4}
    L ${-wBase} ${sh + b * 2.4}
    C ${-wBase * 0.98} ${sh + b * 1.5}, ${-wBase} ${sh + b * 0.7}, ${-wWaist} ${sh}
    C ${-wWaist * 0.99} ${sh * 0.9}, ${-wWaist * 0.98} ${top + b * 0.85}, ${-wTop * 0.9} ${top + b * 0.4}
    Z`;
};

export const VolarFinger: React.FC<{
  seed?: number;
  a?: number;
  b?: number;
  spacing?: number;
  reveal?: number;
  frame?: number;
  children?: React.ReactNode;
  uid?: string;
  showSkinRidges?: boolean;
}> = ({ seed = 12, a = 148, b = 196, spacing = 8.4, reveal = 1, frame = 0, children, uid = 'vf' }) => {
  const solved = useMemo(() => solve(seed, a, b, spacing), [seed, a, b, spacing]);
  const padPath = `M ${-a} 0 C ${-a} ${-b * 0.62}, ${-a * 0.6} ${-b}, 0 ${-b} C ${a * 0.6} ${-b}, ${a} ${-b * 0.62}, ${a} 0 C ${a} ${b * 0.6}, ${a * 0.62} ${b}, 0 ${b} C ${-a * 0.62} ${b}, ${-a} ${b * 0.6}, ${-a} 0 Z`;
  const scan = clamp01(reveal);
  return (
    <g>
      <defs>
        <linearGradient id={`skin${uid}`} x1="6%" y1="0%" x2="92%" y2="100%">
          <stop offset="0%" stopColor="#D8AE87" />
          <stop offset="22%" stopColor="#C99D7A" />
          <stop offset="52%" stopColor="#966D52" />
          <stop offset="82%" stopColor="#5A3E2E" />
          <stop offset="100%" stopColor="#38261D" />
        </linearGradient>
        <radialGradient id={`sub${uid}`} cx="34%" cy="26%" r="62%">
          <stop offset="0%" stopColor="#E9BE97" stopOpacity={0.34} />
          <stop offset="55%" stopColor="#B07E5C" stopOpacity={0.1} />
          <stop offset="100%" stopColor="#2A1A13" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`rim${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8FB6D6" stopOpacity={0.34} />
          <stop offset="16%" stopColor="#8FB6D6" stopOpacity={0.06} />
          <stop offset="84%" stopColor="#0B1420" stopOpacity={0} />
          <stop offset="100%" stopColor="#0B1420" stopOpacity={0.5} />
        </linearGradient>
        <clipPath id={`pad${uid}`}>
          <path d={padPath} />
        </clipPath>
        <clipPath id={`body${uid}`}>
          <path d={SILHOUETTE(a, b)} />
        </clipPath>
        <radialGradient id={`ao${uid}`} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#000000" stopOpacity={0} />
          <stop offset="72%" stopColor="#000000" stopOpacity={0.05} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0.42} />
        </radialGradient>
      </defs>

      {/* body */}
      <path d={SILHOUETTE(a, b)} fill={`url(#skin${uid})`} />
      <path d={SILHOUETTE(a, b)} fill={`url(#sub${uid})`} />
      <path d={SILHOUETTE(a, b)} fill={`url(#rim${uid})`} />
      <g clipPath={`url(#body${uid})`}>
        <path d={SILHOUETTE(a, b)} fill={`url(#ao${uid})`} />
      </g>

      {/* ridges inside the pad only */}
      <g clipPath={`url(#pad${uid})`}>
        <rect x={-a} y={-b} width={a * 2} height={b * 2} fill="#B98C68" opacity={0.35} />
        <RidgeSet solveResult={solved} opacity={0.55 + 0.45 * scan} />
        {/* the scan sweep that resolves the print out of the skin */}
        {scan < 1 ? (
          <rect
            x={-a}
            y={-b + 2 * b * scan}
            width={a * 2}
            height={2 * b * (1 - scan) + 6}
            fill="#8C6349"
            opacity={0.55}
          />
        ) : null}
        <rect x={-a} y={-b} width={a * 2} height={b * 2} fill={`url(#ao${uid})`} opacity={0.7} />
      </g>

      {/* flexion creases: thin dual-shaded concave valleys, not fat bands */}
      {[
        { y: b * 0.5, w: a * 1.02, bow: -b * 0.1, o: 0.5 },
        { y: b * 0.84, w: a * 1.05, bow: -b * 0.06, o: 0.34 },
      ].map((c, i) => (
        <g key={i} opacity={c.o}>
          <path
            d={curve(
              [
                [-c.w * 0.94, c.y + b * 0.02],
                [-c.w * 0.4, c.y + c.bow],
                [0, c.y + c.bow * 1.25],
                [c.w * 0.42, c.y + c.bow * 0.95],
                [c.w * 0.94, c.y + b * 0.03],
              ],
              false,
            )}
            fill="none"
            stroke="#2A1912"
            strokeWidth={2.1}
            opacity={0.55}
          />
          <path
            d={curve(
              [
                [-c.w * 0.94, c.y + b * 0.02 + 3],
                [-c.w * 0.4, c.y + c.bow + 3],
                [0, c.y + c.bow * 1.25 + 3],
                [c.w * 0.42, c.y + c.bow * 0.95 + 3],
                [c.w * 0.94, c.y + b * 0.03 + 3],
              ],
              false,
            )}
            fill="none"
            stroke="#E3BC97"
            strokeWidth={1}
            opacity={0.3}
          />
        </g>
      ))}

      {/* knuckle shadow toward the shaft */}
      <path
        d={curve(
          [
            [-a * 1.02, b * 1.1],
            [-a * 0.4, b * 1.2],
            [a * 0.4, b * 1.2],
            [a * 1.02, b * 1.1],
          ],
          false,
        )}
        fill="none"
        stroke="#20130D"
        strokeWidth={26}
        opacity={0.22}
        filter="url(#soft)"
      />

      {children}
      <g opacity={0.16}>
        <circle cx={-a * 0.3} cy={-b * 0.2} r={a * 0.5} fill="#F2C79E" filter="url(#soft)" />
      </g>
      <text
        x={0}
        y={b * 3.2}
        textAnchor="middle"
        fill={T.slate}
        fontFamily={SANS}
        fontSize={0}
        opacity={0}
      >
        {frame}
      </text>
    </g>
  );
};

/* ------------------------------------------------------------------------- */
/* Miniature print for the comparison card                                    */
/* ------------------------------------------------------------------------- */

export const MiniPrint: React.FC<{
  seed: number;
  size?: number;
  tone?: string;
  marks?: { x: number; y: number; kind: 'bifurcation' | 'ending' }[];
  at?: number;
}> = ({ seed, size = 118, tone = T.amberHot, marks = [], at = 0 }) => {
  const frame = useCurrentFrame();
  const p = smooth(clamp01((frame - at) / 22));
  const a = size * 0.46;
  const b = size * 0.56;
  const solved = useMemo(() => solve(seed, a, b, 5.4), [seed, a, b]);
  if (p <= 0.001) return null;
  const clip = `mp${seed}`;
  return (
    <g opacity={p} transform={`translate(0 ${(1 - p) * 8})`}>
      <defs>
        <clipPath id={clip}>
          <ellipse cx={0} cy={0} rx={a} ry={b} />
        </clipPath>
      </defs>
      <ellipse cx={0} cy={0} rx={a} ry={b} fill="#1A1512" />
      <g clipPath={`url(#${clip})`}>
        <RidgeSet solveResult={solved} tintA="#3E2A1E" tintB={tone} opacity={0.9} />
        {marks.map((m, i) => {
          const x = (m.x / a) * 1;
          const y = (m.y / b) * 1;
          return (
            <g key={i}>
              <circle
                cx={m.x}
                cy={m.y}
                r={5 + (1 - p) * 3}
                fill="none"
                stroke={m.kind === 'bifurcation' ? T.amberHot : T.coral}
                strokeWidth={1.4}
                opacity={0.9}
              />
              <line
                x1={m.x - 9}
                y1={m.y}
                x2={m.x + 9}
                y2={m.y}
                stroke={m.kind === 'bifurcation' ? T.amberHot : T.coral}
                strokeWidth={0.8}
                opacity={0.5 * (1 - Math.abs(x + y) * 0)}
              />
            </g>
          );
        })}
      </g>
      <ellipse cx={0} cy={0} rx={a} ry={b} fill="none" stroke="rgba(236,239,242,0.22)" strokeWidth={1} />
    </g>
  );
};

export const solveFor = solve;

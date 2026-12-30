import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { SANS } from '../../fonts';
import { curve, type Pt } from './ink';
import { seeded, clamp01, smooth } from '../motion';
import { T } from '../plate';

/* ------------------------------------------------------------------------- */
/* Dermatoglyphics, solved — not faked                                        */
/*                                                                            */
/* Ridges are streamlines of a warped elliptical whorl field: a twisted core   */
/* inside a slowly sheared loop field. They are clipped by the pad matte, they */
/* end, and they fork, so the two minutiae the narration points at are read    */
/* out of the geometry instead of being painted over it.                       */
/* ------------------------------------------------------------------------- */

export type Ridge = { pts: Pt[]; w: number; kind: 'ridge' | 'fork' };
export type Minutia = { x: number; y: number; kind: 'bifurcation' | 'ending'; angle: number };
type Bucket = { d: string; w: number };

export type Solve = {
  ridges: Ridge[];
  minutiae: Minutia[];
  pad: { a: number; b: number };
  groove: Bucket[];
  crest: Bucket[];
};

const CACHE = new Map<string, Solve>();

const makeField = (seed: number, a: number, b: number) => {
  const rnd = seeded(seed);
  const coreX = (rnd() - 0.5) * a * 0.16;
  const coreY = (rnd() - 0.5) * b * 0.2;
  const spin = 0.9 + rnd() * 0.5;
  const tilt = (rnd() - 0.5) * 0.34;
  const lobe = 0.1 + rnd() * 0.09;
  const shear = 0.18 + rnd() * 0.14;
  const phase = rnd() * 6.28;

  const dir = (x: number, y: number) => {
    const dx = (x - coreX) / a;
    const dy = (y - coreY) / b;
    const r = Math.hypot(dx, dy);
    const th = Math.atan2(dy, dx);
    const twist = spin * Math.exp(-(r * r) / 0.13);
    const wave = lobe * Math.sin(3 * th + phase + r * 2.6) * clamp01(1.7 - r);
    const drift = shear * Math.sin(dy * 3.1 + phase) * clamp01(r * 1.4);
    return th + Math.PI / 2 + twist + wave + drift + tilt;
  };

  const inside = (x: number, y: number) => {
    const th = Math.atan2((y - coreY) / b, (x - coreX) / a);
    const wob = 1 + 0.03 * Math.sin(3 * th + phase) + 0.018 * Math.sin(7 * th - phase);
    const nx = (x - coreX) / (a * wob);
    const ny = (y - coreY) / (b * wob);
    return nx * nx + ny * ny <= 1;
  };

  const walk = (start: Pt, sign: number, maxSteps: number): Pt[] => {
    const out: Pt[] = [start];
    let [x, y] = start;
    const step = 4.2;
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

  const { dir, walk, coreX, coreY } = makeField(seed, a, b);
  const rnd = seeded(seed * 31 + 7);
  const ridges: Ridge[] = [];
  const minutiae: Minutia[] = [];

  // seed on nested ellipses so the print fills the whole pad, not a disc
  const levels = Math.max(9, Math.round(Math.min(a, b) / spacing));
  for (let li = 1; li <= levels; li += 1) {
    const f = li / (levels + 0.55);
    const ea = a * f * 0.99;
    const eb = b * f * 0.99;
    const per = Math.PI * (3 * (ea + eb) - Math.sqrt((3 * ea + eb) * (ea + 3 * eb)));
    const count = Math.max(5, Math.round(per / spacing));
    const offset = rnd() * Math.PI * 2;
    for (let k = 0; k < count; k += 1) {
      const ang = offset + (k / count) * Math.PI * 2;
      const sx = coreX + Math.cos(ang) * ea;
      const sy = coreY + Math.sin(ang) * eb;
      const fwd = walk([sx, sy], 1, 220);
      const back = walk([sx, sy], -1, 220);
      let pts = back.slice(1).reverse().concat(fwd);
      if (pts.length < 7) continue;

      if (rnd() < 0.15 && pts.length > 24) {
        const cut = Math.floor(pts.length * (0.58 + rnd() * 0.28));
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
      ridges.push({ pts, w: 1.4 + rnd() * 0.5, kind: 'ridge' });

      if (rnd() < 0.12 && pts.length > 38) {
        const at = Math.floor(pts.length * (0.28 + rnd() * 0.42));
        const [bx, by] = pts[at];
        const t = dir(bx, by);
        const side = rnd() < 0.5 ? 1 : -1;
        const branchStart: Pt = [
          bx + Math.cos(t + Math.PI / 2) * 5.4 * side,
          by + Math.sin(t + Math.PI / 2) * 5.4 * side,
        ];
        const branch = walk(branchStart, 1, 130);
        if (branch.length > 10) {
          minutiae.push({ x: bx, y: by, kind: 'bifurcation', angle: t });
          ridges.push({ pts: branch, w: 1.25 + rnd() * 0.35, kind: 'fork' });
        }
      }
    }
  }

  const thick = ridges.filter((r) => r.w >= 1.6);
  const thin = ridges.filter((r) => r.w < 1.6);
  const bake = (list: Ridge[], dx: number, dy: number) =>
    list.map((r) => curve(r.pts.map(([x, y]): Pt => [x + dx, y + dy]))).join(' ');

  const result: Solve = {
    ridges,
    minutiae,
    pad: { a, b },
    groove: [
      { d: bake(thick, 0, 0), w: 2.2 },
      { d: bake(thin, 0, 0), w: 1.55 },
    ],
    crest: [
      { d: bake(thick, -0.6, -1.0), w: 0.9 },
      { d: bake(thin, -0.6, -1.0), w: 0.62 },
    ],
  };
  CACHE.set(key, result);
  return result;
};

/** A computed minutia of the requested kind, kept inside the pad. */
export const pickMinutia = (solveResult: Solve, kind: 'bifurcation' | 'ending'): Minutia => {
  const { a, b } = solveResult.pad;
  const pool = solveResult.minutiae.filter((m) => {
    if (m.kind !== kind) return false;
    const nx = m.x / a;
    const ny = m.y / b;
    return nx * nx + ny * ny < 0.62 && ny < 0.55;
  });
  const list = pool.length ? pool : solveResult.minutiae.filter((m) => m.kind === kind);
  return list[Math.floor(list.length * 0.34)] ?? { x: 0, y: 0, kind, angle: 0 };
};

export const RidgeSet: React.FC<{
  solveResult: Solve;
  tintA?: string;
  tintB?: string;
  opacity?: number;
  scale?: number;
}> = ({ solveResult, tintA = '#20130C', tintB = '#E7BE97', opacity = 1, scale = 1 }) => (
  <g opacity={opacity} fill="none" strokeLinecap="round">
    {solveResult.groove.map((b, i) => (
      <path key={`g${i}`} d={b.d} stroke={tintA} strokeWidth={b.w / scale} opacity={0.78} />
    ))}
    {solveResult.crest.map((b, i) => (
      <path key={`c${i}`} d={b.d} stroke={tintB} strokeWidth={b.w / scale} opacity={0.34} />
    ))}
  </g>
);

/* ------------------------------------------------------------------------- */
/* The volar fingertip                                                        */
/* ------------------------------------------------------------------------- */

const HALF = (y: number, a: number, b: number) => {
  // half width of the finger shaft at a given padded y
  const k = y / b;
  if (k < -0.9) return a * 0.86;
  if (k < 0) return a * (0.9 + 0.12 * smooth(clamp01((k + 0.9) / 0.9)));
  if (k < 1.1) return a * (1.02 - 0.06 * smooth(clamp01(k / 1.1)));
  return a * (0.96 + 0.1 * clamp01((k - 1.1) / 2.6));
};

const silhouette = (a: number, b: number, bottom: number): string => {
  const ys = [-b - b * 0.02, -b * 0.86, -b * 0.6, -b * 0.3, 0, b * 0.35, b * 0.7, b * 1.05, b * 1.6, b * 2.4, bottom];
  const left: Pt[] = ys.map((y) => [-HALF(y, a, b), y]);
  const right: Pt[] = ys.map((y) => [HALF(y, a, b), y]);
  const outline = [
    [0, -b * 1.04] as Pt,
    ...left,
    [0, bottom + 40] as Pt,
    ...right.slice().reverse(),
  ];
  return curve(outline, true);
};

export const VolarFinger: React.FC<{
  seed?: number;
  a?: number;
  b?: number;
  spacing?: number;
  reveal?: number;
  uid?: string;
  bottom?: number;
}> = ({ seed = 12, a = 132, b = 174, spacing = 8.2, reveal = 1, uid = 'vf', bottom = 1500 }) => {
  const solved = useMemo(() => solve(seed, a, b, spacing), [seed, a, b, spacing]);
  const scan = clamp01(reveal);
  const body = silhouette(a, b, bottom);
  const padPath = `M ${-a} 0 C ${-a} ${-b * 0.66}, ${-a * 0.62} ${-b * 0.99}, 0 ${-b * 0.99} C ${a * 0.62} ${-b * 0.99}, ${a} ${-b * 0.66}, ${a} 0 C ${a} ${b * 0.66}, ${a * 0.62} ${b * 0.99}, 0 ${b * 0.99} C ${-a * 0.62} ${b * 0.99}, ${-a} ${b * 0.66}, ${-a} 0 Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`skin${uid}`} x1="4%" y1="0%" x2="96%" y2="72%">
          <stop offset="0%" stopColor="#C79A76" />
          <stop offset="18%" stopColor="#B8896A" />
          <stop offset="46%" stopColor="#94694F" />
          <stop offset="74%" stopColor="#5F4232" />
          <stop offset="100%" stopColor="#33231B" />
        </linearGradient>
        <radialGradient id={`key${uid}`} cx="26%" cy="18%" r="64%">
          <stop offset="0%" stopColor="#E8BE96" stopOpacity={0.34} />
          <stop offset="52%" stopColor="#B4805E" stopOpacity={0.08} />
          <stop offset="100%" stopColor="#1E120C" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`rim${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9CC0DC" stopOpacity={0.26} />
          <stop offset="9%" stopColor="#9CC0DC" stopOpacity={0.03} />
          <stop offset="88%" stopColor="#060B12" stopOpacity={0} />
          <stop offset="100%" stopColor="#060B12" stopOpacity={0.52} />
        </linearGradient>
        <linearGradient id={`fade${uid}`} x1="0%" y1="60%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="62%" stopColor="#FFFFFF" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
        <mask id={`mask${uid}`}>
          <rect x={-a * 2} y={-b * 2} width={a * 4} height={bottom + b * 2} fill={`url(#fade${uid})`} />
        </mask>
        <clipPath id={`pad${uid}`}>
          <path d={padPath} />
        </clipPath>
        <radialGradient id={`padShade${uid}`} cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#E9C49C" stopOpacity={0.16} />
          <stop offset="60%" stopColor="#8A6047" stopOpacity={0.06} />
          <stop offset="100%" stopColor="#1A100A" stopOpacity={0.5} />
        </radialGradient>
      </defs>

      <g mask={`url(#mask${uid})`}>
        <path d={body} fill={`url(#skin${uid})`} />
        <path d={body} fill={`url(#key${uid})`} />
        <path d={body} fill={`url(#rim${uid})`} />

        {/* the pad itself: same skin, its own quiet modelling */}
        <g clipPath={`url(#pad${uid})`}>
          <ellipse cx={0} cy={0} rx={a} ry={b} fill="#A5765A" opacity={0.45} />
          <RidgeSet solveResult={solved} opacity={0.34 + 0.66 * scan} />
          {scan < 1 ? (
            <rect x={-a} y={-b + 2 * b * scan} width={a * 2} height={2 * b * (1 - scan)} fill="#94684E" opacity={0.6} />
          ) : null}
          <ellipse cx={0} cy={0} rx={a} ry={b} fill={`url(#padShade${uid})`} />
        </g>

        {/* flexion creases: thin dual-shaded valleys, not fat bands */}
        {[
          { y: b * 1.06, w: a * 0.99, bow: -b * 0.075, o: 0.42 },
          { y: b * 1.42, w: a * 1.02, bow: -b * 0.05, o: 0.28 },
        ].map((c, i) => (
          <g key={i} opacity={c.o}>
            <path
              d={curve(
                [
                  [-c.w, c.y + b * 0.03],
                  [-c.w * 0.42, c.y + c.bow],
                  [0, c.y + c.bow * 1.3],
                  [c.w * 0.44, c.y + c.bow],
                  [c.w, c.y + b * 0.035],
                ],
                false,
              )}
              fill="none"
              stroke="#2A1912"
              strokeWidth={2}
              opacity={0.6}
            />
            <path
              d={curve(
                [
                  [-c.w, c.y + b * 0.03 + 3.2],
                  [-c.w * 0.42, c.y + c.bow + 3.2],
                  [0, c.y + c.bow * 1.3 + 3.2],
                  [c.w * 0.44, c.y + c.bow + 3.2],
                  [c.w, c.y + b * 0.035 + 3.2],
                ],
                false,
              )}
              fill="none"
              stroke="#E3BC97"
              strokeWidth={1}
              opacity={0.26}
            />
          </g>
        ))}
      </g>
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
  marks?: Minutia[];
  at?: number;
}> = ({ seed, size = 112, tone = '#93A7BC', marks = [], at = 0 }) => {
  const frame = useCurrentFrame();
  const p = smooth(clamp01((frame - at) / 22));
  const a = size * 0.44;
  const b = size * 0.54;
  const solved = useMemo(() => solve(seed, a, b, 5.2), [seed, a, b]);
  if (p <= 0.001) return null;
  const clip = `mp${seed}`;
  return (
    <g opacity={p} transform={`translate(0 ${(1 - p) * 8})`}>
      <defs>
        <clipPath id={clip}>
          <ellipse cx={0} cy={0} rx={a} ry={b} />
        </clipPath>
      </defs>
      <ellipse cx={0} cy={0} rx={a} ry={b} fill="#171310" />
      <g clipPath={`url(#${clip})`}>
        <RidgeSet solveResult={solved} tintA="#3A2A1F" tintB="#B9C6D2" opacity={0.9} />
        {marks.map((m, i) => (
          <g key={i}>
            <circle
              cx={m.x}
              cy={m.y}
              r={4.6}
              fill="none"
              stroke={m.kind === 'bifurcation' ? T.amberHot : T.coral}
              strokeWidth={1.3}
            />
            <circle cx={m.x} cy={m.y} r={1.5} fill={m.kind === 'bifurcation' ? T.amberHot : T.coral} />
          </g>
        ))}
      </g>
      <ellipse cx={0} cy={0} rx={a} ry={b} fill="none" stroke="rgba(236,239,242,0.2)" strokeWidth={1} />
    </g>
  );
};

export const solveFor = solve;

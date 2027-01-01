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

/* --- the ridge field ------------------------------------------------------
 * A fingerprint is, geometrically, a family of roughly equidistant curves, so
 * the ridges here are iso-contours of the distance to a core arc. Contours of a
 * distance field are parallel by construction — which is exactly what a loop or
 * a whorl looks like. A hook at the middle of the arc supplies the spiral core,
 * and a smooth ripple keeps the arcs from reading as compass circles.
 * ------------------------------------------------------------------------ */

type Contour = Pt[];

const CORE = (a: number, b: number, seed: number): Pt[] => {
  const rnd = seeded(seed);
  const cx = (rnd() - 0.5) * a * 0.12;
  const cy = -(0.04 + rnd() * 0.08) * b;
  const ra = a * (0.46 + rnd() * 0.12);
  const rb = b * (0.3 + rnd() * 0.1);
  const tilt = (rnd() - 0.5) * 0.44;
  const pts: Pt[] = [];
  const add = (x: number, y: number) => {
    pts.push([cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
  };
  // the core arc, slightly open toward the base of the finger
  for (let i = 0; i <= 30; i += 1) {
    const th = Math.PI * (1.04 + (i / 30) * 0.92);
    add(Math.cos(th) * ra, Math.sin(th) * rb);
  }
  // the hook that turns a loop into a whorl
  const hookR = Math.min(a, b) * 0.16;
  for (let i = 0; i <= 18; i += 1) {
    const t = i / 18;
    const ang = Math.PI * 1.5 + t * Math.PI * 1.15;
    add(Math.cos(ang) * hookR * (1 - 0.45 * t), Math.sin(ang) * hookR * (1 - 0.45 * t) + hookR * 0.2);
  }
  return pts;
};

const ridgeField = (core: Pt[], a: number, b: number, seed: number) => {
  const rnd = seeded(seed + 91);
  const k1 = 0.038 + rnd() * 0.02;
  const k2 = 0.031 + rnd() * 0.018;
  const p1 = rnd() * 6.28;
  const p2 = rnd() * 6.28;
  const amp = 1.5 + rnd() * 1.2;
  return (x: number, y: number) => {
    let best = 1e9;
    for (let i = 0; i < core.length; i += 1) {
      const dx = x - core[i][0];
      const dy = (y - core[i][1]) * 0.94;
      const d = dx * dx + dy * dy;
      if (d < best) best = d;
    }
    return Math.sqrt(best) - Math.sin(x * k1 + p1) * Math.sin(y * k2 + p2) * amp;
  };
};

/** marching squares over the field, segments joined into polylines */
const contours = (f: (x: number, y: number) => number, a: number, b: number, spacing: number): Contour[] => {
  const step = 4;
  const x0 = -a * 1.04;
  const y0 = -b * 1.04;
  const nx = Math.ceil((a * 2.08) / step);
  const ny = Math.ceil((b * 2.08) / step);
  const grid: number[][] = [];
  for (let j = 0; j <= ny; j += 1) {
    const row: number[] = [];
    for (let i = 0; i <= nx; i += 1) row.push(f(x0 + i * step, y0 + j * step));
    grid.push(row);
  }
  const out: Contour[] = [];
  const levels: number[] = [];
  for (let v = spacing * 1.15; v < Math.min(a, b) * 2.05; v += spacing) levels.push(v);

  for (const lv of levels) {
    const segs: [Pt, Pt][] = [];
    for (let j = 0; j < ny; j += 1) {
      for (let i = 0; i < nx; i += 1) {
        const v00 = grid[j][i];
        const v10 = grid[j][i + 1];
        const v11 = grid[j + 1][i + 1];
        const v01 = grid[j + 1][i];
        const idx = (v00 > lv ? 1 : 0) | (v10 > lv ? 2 : 0) | (v11 > lv ? 4 : 0) | (v01 > lv ? 8 : 0);
        if (idx === 0 || idx === 15) continue;
        const X0 = x0 + i * step;
        const Y0 = y0 + j * step;
        const lerp = (va: number, vb: number, t0: Pt, t1: Pt): Pt => {
          const t = (lv - va) / (vb - va || 1e-6);
          return [t0[0] + (t1[0] - t0[0]) * t, t0[1] + (t1[1] - t0[1]) * t];
        };
        const eT = () => lerp(v00, v10, [X0, Y0], [X0 + step, Y0]);
        const eR = () => lerp(v10, v11, [X0 + step, Y0], [X0 + step, Y0 + step]);
        const eB = () => lerp(v01, v11, [X0, Y0 + step], [X0 + step, Y0 + step]);
        const eL = () => lerp(v00, v01, [X0, Y0], [X0, Y0 + step]);
        switch (idx) {
          case 1:
          case 14:
            segs.push([eL(), eT()]);
            break;
          case 2:
          case 13:
            segs.push([eT(), eR()]);
            break;
          case 3:
          case 12:
            segs.push([eL(), eR()]);
            break;
          case 4:
          case 11:
            segs.push([eR(), eB()]);
            break;
          case 6:
          case 9:
            segs.push([eT(), eB()]);
            break;
          case 7:
          case 8:
            segs.push([eL(), eB()]);
            break;
          case 5:
            segs.push([eL(), eT()], [eR(), eB()]);
            break;
          case 10:
            segs.push([eT(), eR()], [eL(), eB()]);
            break;
          default:
            break;
        }
      }
    }
    if (!segs.length) continue;

    const key = (p: Pt) => `${Math.round(p[0] * 2)}:${Math.round(p[1] * 2)}`;
    const bag = new Map<string, [Pt, Pt][]>();
    for (const s of segs) {
      for (const p of s) {
        const k = key(p);
        const list = bag.get(k);
        if (list) list.push(s);
        else bag.set(k, [s]);
      }
    }
    const used = new Set<[Pt, Pt]>();
    for (const s of segs) {
      if (used.has(s)) continue;
      used.add(s);
      const line: Pt[] = [s[0], s[1]];
      for (const dir of [1, -1]) {
        for (;;) {
          const tip = dir === 1 ? line[line.length - 1] : line[0];
          const cands = bag.get(key(tip)) ?? [];
          const next = cands.find((c) => !used.has(c));
          if (!next) break;
          used.add(next);
          const other = key(next[0]) === key(tip) ? next[1] : next[0];
          if (dir === 1) line.push(other);
          else line.unshift(other);
        }
      }
      if (line.length >= 3) out.push(line);
    }
  }
  return out;
};

const solve = (seed: number, a: number, b: number, spacing: number): Solve => {
  const key = `${seed}:${a}:${b}:${spacing}`;
  const cached = CACHE.get(key);
  if (cached) return cached;

  const core = CORE(a, b, seed);
  const field = ridgeField(core, a, b, seed);
  const raw = contours(field, a, b, spacing);
  const rnd = seeded(seed * 31 + 7);
  const ridges: Ridge[] = [];
  const minutiae: Minutia[] = [];

  const insidePad = (p: Pt) => (p[0] * p[0]) / (a * a * 0.99) + (p[1] * p[1]) / (b * b * 0.99) <= 1;

  for (const line of raw) {
    // split the contour wherever it leaves the pad matte
    const runs: Pt[][] = [];
    let run: Pt[] = [];
    for (const p of line) {
      if (insidePad(p)) run.push(p);
      else {
        if (run.length > 2) runs.push(run);
        run = [];
      }
    }
    if (run.length > 2) runs.push(run);

    for (const piece of runs) {
      let pts = piece;
      // genuine ridge endings: a share of contours stop short of the pad edge
      if (rnd() < 0.17 && pts.length > 24) {
        const cut = Math.floor(pts.length * (0.58 + rnd() * 0.26));
        pts = rnd() < 0.5 ? pts.slice(0, cut) : pts.slice(pts.length - cut);
        const end = pts[pts.length - 1];
        const prev = pts[pts.length - 3] ?? pts[0];
        minutiae.push({
          x: end[0],
          y: end[1],
          kind: 'ending',
          angle: Math.atan2(end[1] - prev[1], end[0] - prev[0]),
        });
      }
      if (pts.length < 3) continue;
      ridges.push({ pts, w: 1.42 + rnd() * 0.46, kind: 'ridge' });

      // genuine bifurcations: a strand peels off its neighbour and diverges
      if (rnd() < 0.13 && pts.length > 34) {
        const at = Math.floor(pts.length * (0.26 + rnd() * 0.44));
        const tail = pts.slice(at, Math.min(pts.length, at + 14));
        if (tail.length > 6) {
          const ax = tail[1][0] - tail[0][0];
          const ay = tail[1][1] - tail[0][1];
          const len = Math.hypot(ax, ay) || 1;
          const nx = -ay / len;
          const ny = ax / len;
          const side = rnd() < 0.5 ? 1 : -1;
          const offset = spacing * (0.82 + rnd() * 0.2);
          const branch: Pt[] = tail.map((p, i) => {
            const f = 0.35 + 0.65 * (i / (tail.length - 1));
            return [p[0] + nx * offset * f * side, p[1] + ny * offset * f * side];
          });
          minutiae.push({ x: tail[0][0], y: tail[0][1], kind: 'bifurcation', angle: Math.atan2(ay, ax) });
          ridges.push({ pts: branch, w: 1.3 + rnd() * 0.34, kind: 'fork' });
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
  // half width of the finger at a given padded y — a domed tip, a pad that is
  // the widest part of the segment, a slight waist at the joint, then the shaft
  const k = y / b;
  if (k <= -1) return a * 0.06;
  if (k < -0.78) return a * (0.06 + 0.64 * smooth(clamp01((k + 1) / 0.22)));
  if (k < -0.34) return a * (0.7 + 0.3 * smooth(clamp01((k + 0.78) / 0.44)));
  if (k < 0) return a * (1 - 0.02 * smooth(clamp01((k + 0.34) / 0.34)));
  if (k < 1.15) return a * (0.98 - 0.08 * smooth(clamp01(k / 1.15)));
  return a * (0.9 + 0.14 * clamp01((k - 1.15) / 2.2));
};

const silhouette = (a: number, b: number, bottom: number): string => {
  const ys = [-b * 0.995, -b * 0.86, -b * 0.62, -b * 0.34, 0, b * 0.4, b * 0.8, b * 1.15, b * 1.8, b * 2.6, bottom];
  const left: Pt[] = ys.map((y) => [-HALF(y, a, b), y]);
  const right: Pt[] = ys.map((y) => [HALF(y, a, b), y]);
  const outline = [
    [0, -b * 1.03] as Pt,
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
        <radialGradient id={`edge${uid}`} cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="74%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="92%" stopColor="#FFFFFF" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
        <mask id={`padMask${uid}`}>
          <ellipse cx={0} cy={0} rx={a} ry={b} fill={`url(#edge${uid})`} />
        </mask>
        <linearGradient id={`padLight${uid}`} x1="8%" y1="0%" x2="94%" y2="100%">
          <stop offset="0%" stopColor="#F7D3AC" stopOpacity={0.16} />
          <stop offset="34%" stopColor="#C79A76" stopOpacity={0.02} />
          <stop offset="72%" stopColor="#3A2418" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#1C110A" stopOpacity={0.34} />
        </linearGradient>
        <radialGradient id={`padInner${uid}`} cx="40%" cy="32%" r="66%">
          <stop offset="0%" stopColor="#F0C89F" stopOpacity={0.1} />
          <stop offset="58%" stopColor="#8A6047" stopOpacity={0} />
          <stop offset="86%" stopColor="#160D08" stopOpacity={0.26} />
          <stop offset="100%" stopColor="#160D08" stopOpacity={0.42} />
        </radialGradient>
      </defs>

      <g mask={`url(#mask${uid})`}>
        <path d={body} fill={`url(#skin${uid})`} />
        <path d={body} fill={`url(#key${uid})`} />
        <path d={body} fill={`url(#rim${uid})`} />

        {/* the pad itself: same skin, its own quiet modelling */}
        <g clipPath={`url(#pad${uid})`}>
          <ellipse cx={0} cy={0} rx={a} ry={b} fill="#8E6349" opacity={0.18} />
          <g mask={`url(#padMask${uid})`}>
            <RidgeSet solveResult={solved} opacity={0.34 + 0.66 * scan} />
          </g>
          {scan < 1 ? (
            <rect x={-a} y={-b + 2 * b * scan} width={a * 2} height={2 * b * (1 - scan)} fill="#94684E" opacity={0.6} />
          ) : null}
          <ellipse cx={0} cy={0} rx={a} ry={b} fill={`url(#padInner${uid})`} />
          <ellipse cx={0} cy={0} rx={a} ry={b} fill={`url(#padLight${uid})`} />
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

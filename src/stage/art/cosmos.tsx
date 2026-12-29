import React, { useId, useMemo } from 'react';
import { blob, curve, Pt, ribbon, streamline } from './ink';
import { shade } from './human';
import { seeded } from '../motion';

/* ------------------------------------------------------------------------- */
/* Star                                                                       */
/* ------------------------------------------------------------------------- */

/**
 * A star in cutaway: concentric fusion shells with the iron core exposed.
 *
 * Each shell is a full disc offset a little further toward the light, so the
 * silhouette opens like a geological cutaway rather than a pie chart slice.
 */
export const StarCutaway: React.FC<{
  cx: number;
  cy: number;
  r: number;
  frame: number;
  cool?: number;
  reveal?: number;
}> = ({ cx, cy, r, frame, cool = 1, reveal = 1 }) => {
  const uid = useId().replace(/[:]/g, '');
  const shells = [
    { k: 1, tint: ['#7FB6E8', '#2C5F9E', '#12335F'], label: 'H' },
    { k: 0.79, tint: ['#F2D6A8', '#D89B58', '#8C5A2E'], label: 'He' },
    { k: 0.6, tint: ['#FFC891', '#E88048', '#9E4423'], label: 'C' },
    { k: 0.43, tint: ['#FFE1B0', '#F09A4C', '#A9522A'], label: 'O' },
    { k: 0.3, tint: ['#FFF0D2', '#FFC073', '#C4703A'], label: 'Si' },
    { k: 0.2, tint: ['#FFFFFF', '#FFE6B8', '#FF9C4A'], label: 'Fe' },
  ];
  const lumps = useMemo(() => Array.from({ length: 3 }, (_, i) => seeded(i + 21)), []);
  return (
    <g>
      <defs>
        {shells.map((s, i) => (
          <radialGradient key={i} id={`sh${uid}${i}`} cx="62%" cy="38%" r="72%">
            <stop offset="0%" stopColor={shade(s.tint[0], cool * 0.1)} />
            <stop offset="46%" stopColor={s.tint[1]} />
            <stop offset="100%" stopColor={s.tint[2]} />
          </radialGradient>
        ))}
        <radialGradient id={`cor${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor="#BFD9FF" stopOpacity={0.5 * cool} />
          <stop offset="80%" stopColor="#7FA6EA" stopOpacity={0.16 * cool} />
          <stop offset="100%" stopColor="#5C7FC4" stopOpacity={0} />
        </radialGradient>
        <filter id={`conv${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={4} seed={9}>
            <animate attributeName="seed" values="9;13;8;15;9" dur="18s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale={16} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>

      {/* corona */}
      <circle cx={cx} cy={cy} r={r * 1.5} fill={`url(#cor${uid})`} />
      {/* wispy prominences, not noodle lines: tapered ribbons leaving the limb */}
      <g opacity={0.5}>
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2 + Math.sin(frame / 90 + i) * 0.1;
          const start: Pt = [cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.98];
          const out: Pt = [cx + Math.cos(a) * r * 1.22, cy + Math.sin(a) * r * 1.22];
          const mid: Pt = [
            cx + Math.cos(a + 0.16) * r * 1.1,
            cy + Math.sin(a + 0.16) * r * 1.1,
          ];
          return <path key={i} d={ribbon([start, mid, out], [r * 0.035, r * 0.02, r * 0.004])} fill="#A9C8F2" opacity={0.5} filter="url(#soft)" />;
        })}
      </g>

      {shells.map((s, i) => {
        const t = i / shells.length;
        const vis = Math.min(1, Math.max(0, (reveal - t * 0.55) / 0.45));
        if (vis <= 0) return null;
        const off = r * 0.1 * i;
        const rr = r * s.k;
        return (
          <g key={i} opacity={vis}>
            <path
              d={blob(cx + off * 0.5, cy + off * 0.4, rr, rr * 0.97, i + 5, 0.016, 30)}
              fill={`url(#sh${uid}${i})`}
              filter={`url(#conv${uid})`}
            />
            {/* shell edge: a thin hot rim where the layer meets the one above */}
            <path
              d={blob(cx + off * 0.5, cy + off * 0.4, rr, rr * 0.97, i + 5, 0.016, 30)}
              fill="none"
              stroke={shade(s.tint[0], 0.2)}
              strokeWidth={2.2}
              opacity={0.4}
            />
          </g>
        );
      })}
      {/* core granulation */}
      <g opacity={0.7}>
        {lumps.map((rnd, i) => {
          const cells = Array.from({ length: 26 }, () => [rnd(), rnd(), rnd()] as [number, number, number]);
          return cells.map(([a, b, c], k) => (
            <path
              key={`${i}-${k}`}
              d={blob(cx + (a - 0.5) * r * 0.34, cy + (b - 0.5) * r * 0.34, r * 0.02 * (1 + c), r * 0.03 * (1 + c), k + i * 7, 0.3, 8)}
              fill={c > 0.5 ? '#FFF6DC' : '#FFC078'}
              opacity={0.5 + 0.4 * Math.sin(frame / 26 + k)}
            />
          ));
        })}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------------- */
/* Supernova                                                                  */
/* ------------------------------------------------------------------------- */

/** The explosion: shockwave shells, radial filaments, expanding debris. */
export const Supernova: React.FC<{ cx: number; cy: number; r: number; t: number }> = ({ cx, cy, r, t }) => {
  const uid = useId().replace(/[:]/g, '');
  const filaments = useMemo(() => {
    const rnd = seeded(31);
    const out: { d: string; w: number; hot: boolean }[] = [];
    for (let i = 0; i < 74; i += 1) {
      const a = rnd() * Math.PI * 2;
      const len = r * (0.32 + rnd() * 0.7);
      const spine: Pt[] = [];
      let x = cx + Math.cos(a) * r * 0.06;
      let y = cy + Math.sin(a) * r * 0.06;
      let ang = a;
      for (let k = 0; k < 8; k += 1) {
        spine.push([x, y]);
        ang += (rnd() - 0.5) * 0.34;
        x += Math.cos(ang) * (len / 8);
        y += Math.sin(ang) * (len / 8);
      }
      out.push({
        d: ribbon(spine, spine.map((_, k) => r * (0.011 + 0.006 * Math.sin(k)))),
        w: 1,
        hot: len > r * 0.62,
      });
    }
    return out;
  }, [cx, cy, r]);
  return (
    <g>
      <defs>
        <radialGradient id={`core${uid}`}>
          <stop offset="0%" stopColor="#FFFDF4" stopOpacity={1} />
          <stop offset="22%" stopColor="#FFE0A8" stopOpacity={0.95} />
          <stop offset="55%" stopColor="#F09A5A" stopOpacity={0.4} />
          <stop offset="100%" stopColor="#8A3B2A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`shell${uid}`}>
          <stop offset="0%" stopColor="#FFD9AE" stopOpacity={0} />
          <stop offset="72%" stopColor="#FFB98A" stopOpacity={0.16} />
          <stop offset="92%" stopColor="#9FD4E8" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#7FB6D6" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r * 1.15} fill={`url(#core${uid})`} opacity={0.95} />
      <circle cx={cx} cy={cy} r={r * 0.36} fill="#FFFDF2" opacity={0.9} filter="url(#bloomTight)" />
      <g filter="url(#paintFine)" opacity={0.95}>
        {filaments.map((f, i) => (
          <path key={i} d={f.d} fill={f.hot ? '#FFD9AE' : i % 3 === 0 ? '#8E3B2A' : '#C4663A'} opacity={0.28 + 0.5 * Math.abs(Math.sin(i * 1.7 + t * 2))} />
        ))}
      </g>
      {[0.5, 0.78, 1.02].map((k, i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r * k * (0.6 + 0.4 * Math.min(1, t * 1.4))}
          fill="none"
          stroke={i === 2 ? '#B6E4F2' : '#FFC79A'}
          strokeWidth={i === 2 ? 2 : 12}
          opacity={(0.34 - i * 0.08) * Math.max(0, 1 - t * 0.7)}
          filter={i === 2 ? undefined : 'url(#soft)'}
        />
      ))}
    </g>
  );
};

/** A meteor: parabolic ablating trail with a hot head, tapering to nothing. */
export const Meteor: React.FC<{
  from: Pt;
  to: Pt;
  bow: number;
  width: number;
  heat?: string;
  opacity?: number;
}> = ({ from, to, bow, width, heat = '#FFD7A6', opacity = 1 }) => {
  const uid = useId().replace(/[:]/g, '');
  const n = 16;
  const spine: Pt[] = [];
  const widths: number[] = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    spine.push([
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * bow,
    ]);
    widths.push(width * Math.pow(t, 0.85));
  }
  return (
    <g opacity={opacity}>
      <defs>
        <linearGradient id={`mt${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8A3A22" stopOpacity={0} />
          <stop offset="55%" stopColor="#E2703A" stopOpacity={0.6} />
          <stop offset="100%" stopColor={heat} stopOpacity={1} />
        </linearGradient>
        <radialGradient id={`mh${uid}`}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="45%" stopColor={heat} stopOpacity={0.6} />
          <stop offset="100%" stopColor={heat} stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d={ribbon(spine, widths, 0.9)} fill={`url(#mt${uid})`} filter="url(#bloomTight)" />
      <circle cx={to[0]} cy={to[1]} r={width * 5} fill={`url(#mh${uid})`} />
      <circle cx={to[0]} cy={to[1]} r={width * 0.9} fill="#FFF9EE" />
    </g>
  );
};

/* ------------------------------------------------------------------------- */
/* Expanding universe                                                         */
/* ------------------------------------------------------------------------- */

/** Log-spiral galaxy made of dots, arms offset by a golden angle. */
export const Galaxy: React.FC<{ x: number; y: number; r: number; rot?: number; tint?: [string, string]; seed?: number }> = ({
  x,
  y,
  r,
  rot = 0,
  tint = ['#DCE9FF', '#FFC79A'],
  seed = 2,
}) => {
  const uid = useId().replace(/[:]/g, '');
  const stars = useMemo(() => {
    const rnd = seeded(seed);
    const out: { cx: number; cy: number; s: number; arm: number }[] = [];
    for (let i = 0; i < 190; i += 1) {
      const arm = i % 2;
      const t = Math.pow(rnd(), 0.7) * 2.6;
      const a = t * 1.9 + arm * Math.PI + (rnd() - 0.5) * 0.35;
      const rr = r * 0.1 + r * 0.4 * t * 0.42;
      out.push({
        cx: Math.cos(a) * rr + (rnd() - 0.5) * r * 0.08,
        cy: Math.sin(a) * rr * 0.42 + (rnd() - 0.5) * r * 0.06,
        s: r * (0.006 + rnd() * 0.016),
        arm,
      });
    }
    return out;
  }, [r, seed]);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <defs>
        <radialGradient id={`gc${uid}`}>
          <stop offset="0%" stopColor={tint[0]} stopOpacity={0.55} />
          <stop offset="45%" stopColor={tint[0]} stopOpacity={0.12} />
          <stop offset="100%" stopColor={tint[1]} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse rx={r * 0.72} ry={r * 0.36} fill={`url(#gc${uid})`} filter="url(#soft)" />
      {stars.map((s, i) => (
        <circle key={i} cx={s.cx} cy={s.cy} r={s.s} fill={s.arm ? tint[1] : tint[0]} opacity={0.5 + (i % 5) * 0.09} />
      ))}
      <ellipse rx={r * 0.07} ry={r * 0.04} fill="#FFF6E2" opacity={0.9} />
    </g>
  );
};

/**
 * Curved spacetime: a projected lattice that expands with time. Points live in a
 * plane; the projection gives the perspective and the camera tilt gives the
 * curvature, so the grid sweeps outward instead of ballooning evenly.
 */
export const ExpandingGrid: React.FC<{
  cx: number;
  cy: number;
  frame: number;
  cols?: number;
  rows?: number;
  spacing?: number;
  scale?: number;
  tint?: string;
  opacity?: number;
}> = ({ cx, cy, frame, cols = 11, rows = 11, spacing = 1, scale = 260, tint = '#8FB8E8', opacity = 0.5 }) => {
  const pts = useMemo(() => {
    const g: Pt[][] = [];
    const grow = 0.35 + frame / 900;
    for (let r = 0; r < rows; r += 1) {
      const row: Pt[] = [];
      for (let c = 0; c < cols; c += 1) {
        const u = (c - (cols - 1) / 2) * spacing * grow;
        const v = (r - (rows - 1) / 2) * spacing * grow;
        const z = 1.6 + v * 0.34 + Math.abs(u) * 0.06;
        const persp = 1 / z;
        row.push([cx + u * scale * persp, cy + v * scale * persp * 0.72 + Math.sin(v * 0.7 + frame / 60) * 6]);
      }
      g.push(row);
    }
    return g;
  }, [cx, cy, frame, cols, rows, spacing, scale]);
  return (
    <g opacity={opacity} stroke={tint} fill="none" strokeWidth={1.1} filter="url(#paintFine)">
      {pts.map((row, r) => (
        <path key={`r${r}`} d={curve(row)} opacity={0.7} />
      ))}
      {Array.from({ length: cols }, (_, c) => (
        <path key={`c${c}`} d={curve(pts.map((row) => row[c]))} opacity={0.55} />
      ))}
    </g>
  );
};

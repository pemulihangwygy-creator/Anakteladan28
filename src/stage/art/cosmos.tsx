import React, { useId, useMemo } from 'react';
import { blob, curve, Pt, ribbon, streamline } from './ink';
import { shade } from './human';
import { seeded } from '../motion';

/* ------------------------------------------------------------------------- */
/* Star                                                                       */
/* ------------------------------------------------------------------------- */

/**
 * A star in cutaway.
 *
 * The sphere is cut along the vertical and the horizontal radius, so the upper
 * left quadrant opens into a section: nested fusion shells, each with its own
 * banding and a hot cut edge, around an iron core. Nothing here is filtered —
 * the shells carry their light in gradients, which keeps the frame cheap enough
 * to render at 60 fps.
 */
const pol = (cx: number, cy: number, rad: number, ang: number): Pt => [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad];

const annulus = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string => {
  const o0 = pol(cx, cy, r1, a0);
  const o1 = pol(cx, cy, r1, a1);
  const i0 = pol(cx, cy, r0, a0);
  const i1 = pol(cx, cy, r0, a1);
  if (r0 <= 0.5) {
    return `M ${o0[0].toFixed(2)} ${o0[1].toFixed(2)} A ${r1} ${r1} 0 0 1 ${o1[0].toFixed(2)} ${o1[1].toFixed(2)} L ${cx} ${cy} Z`;
  }
  return (
    `M ${o0[0].toFixed(2)} ${o0[1].toFixed(2)} A ${r1} ${r1} 0 0 1 ${o1[0].toFixed(2)} ${o1[1].toFixed(2)} ` +
    `L ${i1[0].toFixed(2)} ${i1[1].toFixed(2)} A ${r0} ${r0} 0 0 0 ${i0[0].toFixed(2)} ${i0[1].toFixed(2)} Z`
  );
};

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
    { k: 1, name: 'H', band: ['#BFD7F2', '#6E9ED6', '#2F5788'], edge: '#DCEBFF' },
    { k: 0.8, name: 'He', band: ['#F6E2BE', '#D9A868', '#8E5C2E'], edge: '#FFEFCD' },
    { k: 0.61, name: 'C', band: ['#FFD7A4', '#E98547', '#9B4423'], edge: '#FFD9A8' },
    { k: 0.44, name: 'O', band: ['#FFE6BC', '#F2A055', '#A65428'], edge: '#FFE3B4' },
    { k: 0.3, name: 'Si', band: ['#FFF2D8', '#FFC57A', '#C2733C'], edge: '#FFF0CE' },
    { k: 0.19, name: 'Fe', band: ['#FFFFFF', '#FFE8BE', '#FF9E4E'], edge: '#FFFFFF' },
  ];
  const grain = useMemo(() => {
    const rnd = seeded(17);
    return Array.from({ length: 420 }, () => ({
      a: rnd() * Math.PI * 2,
      d: Math.sqrt(rnd()) * 0.97,
      s: 1.2 + rnd() * 3.6,
      o: 0.08 + rnd() * 0.2,
      hot: rnd() > 0.42,
    }));
  }, []);
  const cells = useMemo(() => {
    const rnd = seeded(29);
    return Array.from({ length: 70 }, () => ({
      a: rnd() * Math.PI * 2,
      d: 0.36 + rnd() * 0.58,
      len: 0.06 + rnd() * 0.1,
      w: 0.008 + rnd() * 0.01,
      o: 0.06 + rnd() * 0.12,
    }));
  }, []);
  const A0 = Math.PI;
  const A1 = Math.PI * 1.5;
  return (
    <g>
      <defs>
        <radialGradient id={`sf${uid}`} cx="42%" cy="34%" r="72%">
          <stop offset="0%" stopColor="#FFF6DE" />
          <stop offset="24%" stopColor="#FFD79A" />
          <stop offset="52%" stopColor="#F09A54" />
          <stop offset="78%" stopColor="#B4562C" />
          <stop offset="100%" stopColor="#5E2414" />
        </radialGradient>
        <radialGradient id={`limb${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="72%" stopColor="#3A1206" stopOpacity={0} />
          <stop offset="93%" stopColor="#2A0C04" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#1A0702" stopOpacity={0.8} />
        </radialGradient>
        <radialGradient id={`cor${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="62%" stopColor="#BFD9FF" stopOpacity={0.34 * cool} />
          <stop offset="82%" stopColor="#7FA6EA" stopOpacity={0.12 * cool} />
          <stop offset="100%" stopColor="#5C7FC4" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`cut${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFD9A0" stopOpacity={0} />
          <stop offset="45%" stopColor="#FFE8C4" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#FFF6E0" stopOpacity={0.9} />
        </linearGradient>
        <clipPath id={`sph${uid}`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
        {shells.map((sh, i) => (
          <linearGradient key={i} id={`bd${uid}${i}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={sh.band[2]} />
            <stop offset="46%" stopColor={sh.band[1]} />
            <stop offset="100%" stopColor={sh.band[0]} />
          </linearGradient>
        ))}
      </defs>

      {/* corona and prominences */}
      <circle cx={cx} cy={cy} r={r * 1.5} fill={`url(#cor${uid})`} />
      <g>
        {Array.from({ length: 11 }, (_, i) => {
          const a = (i / 11) * Math.PI * 2 + Math.sin(frame / 130 + i) * 0.06;
          const reach = r * (1.14 + 0.08 * Math.sin(i * 2.1 + frame / 90));
          const start = pol(cx, cy, r * 0.99, a);
          const mid = pol(cx, cy, r * 1.06, a + 0.09);
          const out = pol(cx, cy, reach, a + 0.02);
          const d =
            `M ${start[0].toFixed(2)} ${start[1].toFixed(2)} ` +
            `Q ${mid[0].toFixed(2)} ${mid[1].toFixed(2)} ${out[0].toFixed(2)} ${out[1].toFixed(2)}`;
          return (
            <g key={i}>
              <path d={d} stroke="#FFB07A" strokeWidth={r * 0.016} strokeLinecap="round" fill="none" opacity={0.1} />
              <path d={d} stroke="#FFD3AC" strokeWidth={r * 0.004} strokeLinecap="round" fill="none" opacity={0.34} />
            </g>
          );
        })}
      </g>

      {/* photosphere */}
      <circle cx={cx} cy={cy} r={r} fill={`url(#sf${uid})`} />
      <g clipPath={`url(#sph${uid})`}>
        <circle cx={cx} cy={cy} r={r} fill={`url(#limb${uid})`} />
        {grain.map((g, i) => {
          const p = pol(cx, cy, r * g.d, g.a);
          return (
            <circle
              key={i}
              cx={p[0]}
              cy={p[1]}
              r={g.s * (r / 430)}
              fill={g.hot ? '#FFF4D8' : '#8E3A1E'}
              opacity={g.o * (g.hot ? 1 : 0.8)}
            />
          );
        })}
        {cells.map((c, i) => {
          const a = c.a + Math.sin(frame / 140 + i) * 0.02;
          const p0 = pol(cx, cy, r * c.d, a);
          const p1 = pol(cx, cy, r * (c.d + c.len), a + 0.05);
          return (
            <path
              key={i}
              d={ribbon([p0, pol(cx, cy, r * (c.d + c.len * 0.5), a + 0.03), p1], [c.w * r, c.w * r * 0.7, c.w * r * 0.4])}
              fill="#FFE1B0"
              opacity={c.o}
            />
          );
        })}
      </g>

      <circle cx={cx} cy={cy} r={r - 1.5} fill="none" stroke="#FFE2B4" strokeWidth={2.6} opacity={0.45} />

      {/* the section: nested shells in the upper-left quadrant */}
      {shells.map((sh, i) => {
        const t = i / shells.length;
        const vis = Math.min(1, Math.max(0, (reveal - t * 0.6) / 0.4));
        if (vis <= 0) return null;
        const r1 = r * sh.k;
        const r0 = i + 1 < shells.length ? r * shells[i + 1].k : 0;
        return (
          <g key={i} opacity={vis}>
            <path d={annulus(cx, cy, r0, r1, A0, A1)} fill={`url(#bd${uid}${i})`} />
            {/* banding inside the section */}
            {[0.32, 0.58, 0.8].map((b, k) => {
              const rr = r0 + (r1 - r0) * b;
              const p0 = pol(cx, cy, rr, A0);
              const p1 = pol(cx, cy, rr, A1);
              return (
                <path
                  key={k}
                  d={`M ${p0[0].toFixed(2)} ${p0[1].toFixed(2)} A ${rr.toFixed(2)} ${rr.toFixed(2)} 0 0 1 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`}
                  stroke={k % 2 ? shade(sh.band[2], -0.25) : shade(sh.band[0], 0.1)}
                  strokeWidth={1.6}
                  fill="none"
                  opacity={0.22}
                />
              );
            })}
            {/* cut edges: the section face catches the light */}
            <path d={`M ${cx - r1} ${cy} L ${cx} ${cy} L ${cx} ${cy - r1}`} stroke={`url(#cut${uid})`} strokeWidth={2.4} fill="none" opacity={0.75} />
            <path
              d={annulus(cx, cy, r1 - 2, r1, A0, A1)}
              fill={sh.edge}
              opacity={0.5}
            />
          </g>
        );
      })}

      {/* the iron core: cold, dense metal inside the burning shells */}
      <g opacity={Math.max(0, Math.min(1, (reveal - 0.55) / 0.4))}>
        <defs>
          <radialGradient id={`iron${uid}`} cx="34%" cy="28%" r="78%">
            <stop offset="0%" stopColor="#9A968C" />
            <stop offset="42%" stopColor="#5E5C58" />
            <stop offset="78%" stopColor="#33343A" />
            <stop offset="100%" stopColor="#1C1D22" />
          </radialGradient>
          <clipPath id={`ironc${uid}`}>
            <circle cx={cx} cy={cy} r={r * 0.2} />
          </clipPath>
        </defs>
        <circle cx={cx} cy={cy} r={r * 0.235} fill="#FFC98A" opacity={0.16} />
        <circle cx={cx} cy={cy} r={r * 0.2} fill={`url(#iron${uid})`} />
        <g clipPath={`url(#ironc${uid})`}>
          {[0.2, 0.55, 0.86].map((k, i) => {
            const a = -0.9 + i * 1.1;
            const p0: Pt = [cx - r * 0.2 + r * 0.4 * k, cy - r * 0.22];
            const p1: Pt = [cx - r * 0.2 + r * 0.4 * (k + 0.16), cy + r * 0.24];
            return (
              <path
                key={i}
                d={`M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} Q ${(cx + Math.cos(a) * r * 0.06).toFixed(1)} ${cy.toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`}
                stroke="#B9B4A8"
                strokeWidth={1.6}
                fill="none"
                opacity={0.35}
              />
            );
          })}
          <ellipse cx={cx - r * 0.06} cy={cy - r * 0.075} rx={r * 0.05} ry={r * 0.032} fill="#DAD6CC" opacity={0.5} />
        </g>
        <circle cx={cx} cy={cy} r={r * 0.2} fill="none" stroke="#FFD9A0" strokeWidth={2.2} opacity={0.55} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------------- */
/* Supernova                                                                  */
/* ------------------------------------------------------------------------- */

/** The explosion: an ejecta shell, radial filaments, shock fronts, falling heat. */
export const Supernova: React.FC<{ cx: number; cy: number; r: number; t: number }> = ({ cx, cy, r, t }) => {
  const uid = useId().replace(/[:]/g, '');
  const filaments = useMemo(() => {
    const rnd = seeded(31);
    const out: { d: string; tone: string; phase: number; hot: boolean }[] = [];
    for (let i = 0; i < 78; i += 1) {
      const a = rnd() * Math.PI * 2;
      const len = r * (0.3 + rnd() * 0.72);
      const spine: Pt[] = [];
      let x = cx + Math.cos(a) * r * 0.05;
      let y = cy + Math.sin(a) * r * 0.05;
      let ang = a;
      for (let k = 0; k < 9; k += 1) {
        spine.push([x, y]);
        ang += (rnd() - 0.5) * 0.3;
        x += Math.cos(ang) * (len / 9);
        y += Math.sin(ang) * (len / 9);
      }
      out.push({
        d: ribbon(spine, spine.map((_, k) => r * (0.012 + 0.008 * Math.sin(k * 1.3) - k * 0.0006))),
        tone: len > r * 0.66 ? '#FFDDB2' : i % 3 === 0 ? '#8E3B2A' : '#C4663A',
        phase: rnd() * 6.28,
        hot: len > r * 0.6,
      });
    }
    return out;
  }, [cx, cy, r]);
  const stre = useMemo(() => {
    const rnd = seeded(47);
    return Array.from({ length: 64 }, () => ({
      a: rnd() * Math.PI * 2,
      from: 0.18 + rnd() * 0.2,
      to: 0.7 + rnd() * 0.5,
      w: 0.004 + rnd() * 0.008,
      tone: rnd() > 0.5 ? '#FFD2A0' : '#9FD0E6',
    }));
  }, []);
  return (
    <g>
      <defs>
        <radialGradient id={`core${uid}`}>
          <stop offset="0%" stopColor="#FFFDF4" stopOpacity={1} />
          <stop offset="20%" stopColor="#FFE6B4" stopOpacity={0.96} />
          <stop offset="48%" stopColor="#F09A5A" stopOpacity={0.44} />
          <stop offset="100%" stopColor="#8A3B2A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`eject${uid}`}>
          <stop offset="52%" stopColor="#FFB98A" stopOpacity={0} />
          <stop offset="74%" stopColor="#FFC79A" stopOpacity={0.18} />
          <stop offset="88%" stopColor="#9FD4E8" stopOpacity={0.26} />
          <stop offset="100%" stopColor="#7FB6D6" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`flash${uid}`}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="34%" stopColor="#FFE9C6" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#FFC98A" stopOpacity={0} />
        </radialGradient>
      </defs>

      <circle cx={cx} cy={cy} r={r * 1.12} fill={`url(#core${uid})`} opacity={0.95} />
      <circle cx={cx} cy={cy} r={r * 0.42} fill={`url(#flash${uid})`} />
      {/* ejecta shell */}
      <circle cx={cx} cy={cy} r={r * (0.42 + 0.72 * Math.min(1, t * 1.15))} fill={`url(#eject${uid})`} opacity={Math.max(0, 0.9 - t * 0.4)} />
      {/* filaments */}
      <g opacity={0.95}>
        {filaments.map((f, i) => (
          <path key={i} d={f.d} fill={f.tone} opacity={(0.2 + 0.55 * Math.abs(Math.sin(i * 1.7 + t * 2.2))) * (1 - 0.35 * t)} />
        ))}
      </g>
      {/* debris streaks */}
      <g opacity={0.75}>
        {stre.map((s, i) => {
          const grow = Math.min(1, Math.max(0, t * 1.4 - (i % 5) * 0.06));
          if (grow <= 0) return null;
          const p0 = pol(cx, cy, s.from * r, s.a);
          const p1 = pol(cx, cy, s.to * grow * r, s.a + 0.008);
          const d = `M ${p0[0].toFixed(2)} ${p0[1].toFixed(2)} L ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`;
          return (
            <path
              key={i}
              d={d}
              stroke={s.tone}
              strokeWidth={s.w * r}
              strokeLinecap="round"
              fill="none"
              opacity={0.34 * (1 - grow * 0.5)}
            />
          );
        })}
      </g>
      {/* shock fronts */}
      {[0.52, 0.78, 1.04].map((k, i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r * k * (0.58 + 0.42 * Math.min(1, t * 1.4))}
          fill="none"
          stroke={i === 2 ? '#CFEAF6' : '#FFC79A'}
          strokeWidth={i === 2 ? 1.6 : 6 - i * 1.6}
          opacity={(0.4 - i * 0.09) * Math.max(0, 1 - t * 0.7)}
        />
      ))}
      {/* the glare across the core */}
      <g opacity={0.55 * Math.max(0, 1 - t)}>
        <path d={ribbon([[cx - r * 0.9, cy], [cx, cy - r * 0.02], [cx + r * 0.9, cy]], [2, 10, 2])} fill="#FFF6E2" />
        <path d={ribbon([[cx, cy - r * 0.9], [cx + r * 0.01, cy], [cx, cy + r * 0.9]], [2, 10, 2])} fill="#FFF6E2" />
      </g>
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

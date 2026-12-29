import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { clamp01, cloth, fbm, mix, noise } from './motion';

/* ------------------------------------------------------------------------- */
/* Small helpers                                                              */
/* ------------------------------------------------------------------------- */

const seeded = (seed: number) => {
  let s = seed * 7919 + 104729;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Smooth polyline -> bezier path through midpoints. */
const smoothPath = (pts: Array<[number, number]>, close: string) => {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    d += ` Q ${x1} ${y1} ${(x1 + x2) / 2} ${(y1 + y2) / 2}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return `${d} ${close}`;
};

/* ------------------------------------------------------------------------- */
/* Sky and celestial bodies                                                   */
/* ------------------------------------------------------------------------- */

export const Sky: React.FC<{
  stops: Array<[number, string]>;
  angle?: number;
  glow?: { x: number; y: number; r: number; color: string; opacity?: number };
  children?: React.ReactNode;
}> = ({ stops, angle = 180, glow, children }) => (
  <>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `linear-gradient(${angle}deg, ${stops.map(([p, c]) => `${c} ${p}%`).join(', ')})`,
      }}
    />
    {glow ? (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at ${glow.x}px ${glow.y}px, ${glow.color} 0%, transparent ${glow.r}px)`,
          opacity: glow.opacity ?? 0.75,
          mixBlendMode: 'screen',
        }}
      />
    ) : null}
    {children}
  </>
);

export const Moon: React.FC<{ x: number; y: number; r: number; tint?: string; glare?: number }> = ({
  x,
  y,
  r,
  tint = '#F3E6C8',
  glare = 1,
}) => (
  <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
    <circle cx={x} cy={y} r={r * 6} fill={tint} opacity={0.05 * glare} />
    <circle cx={x} cy={y} r={r * 2.6} fill={tint} opacity={0.07 * glare} />
    <circle cx={x} cy={y} r={r} fill={tint} opacity={0.92} />
    <circle cx={x - r * 0.28} cy={y - r * 0.22} r={r * 0.16} fill="#D9C9A6" opacity={0.55} />
    <circle cx={x + r * 0.3} cy={y + r * 0.18} r={r * 0.11} fill="#D9C9A6" opacity={0.45} />
    <circle cx={x + r * 0.1} cy={y + r * 0.42} r={r * 0.08} fill="#D9C9A6" opacity={0.4} />
  </svg>
);

export const Sun: React.FC<{ x: number; y: number; r: number; tint?: string; rays?: boolean }> = ({
  x,
  y,
  r,
  tint = '#FFD9A0',
  rays = true,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.9 + 0.1 * Math.sin((frame / 110) * Math.PI * 2);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
      <circle cx={x} cy={y} r={r * 8} fill={tint} opacity={0.07 * pulse} />
      <circle cx={x} cy={y} r={r * 3.4} fill={tint} opacity={0.12 * pulse} />
      <circle cx={x} cy={y} r={r} fill="#FFF3D6" opacity={0.95} />
      {rays
        ? range(12).map((i) => {
            const a = (i / 12) * Math.PI * 2 + frame / 240;
            const r1 = r * 1.5;
            const r2 = r * (2.6 + 0.5 * Math.sin(frame / 60 + i));
            return (
              <line
                key={i}
                x1={x + Math.cos(a) * r1}
                y1={y + Math.sin(a) * r1}
                x2={x + Math.cos(a) * r2}
                y2={y + Math.sin(a) * r2}
                stroke={tint}
                strokeWidth={2.4}
                opacity={0.18}
                strokeLinecap="round"
              />
            );
          })
        : null}
    </svg>
  );
};

export const Stars: React.FC<{
  count?: number;
  seed?: number;
  opacity?: number;
  expansion?: number;
  twinkle?: number;
  from?: number;
  to?: number;
}> = ({ count = 120, seed = 2, opacity = 1, expansion = 0, twinkle = 1, from = 0, to = 1200 }) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const stars = range(count).map(() => ({
    a: rnd() * Math.PI * 2,
    d: 0.15 + rnd() * 1,
    r: 0.6 + rnd() * 1.9,
    ph: rnd() * 6.28,
    warm: rnd(),
  }));
  const t = frame / 60;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }} opacity={opacity}>
      {stars.map((s, i) => {
        const push = 1 + expansion * (t * 0.05 * s.d);
        const x = 540 + Math.cos(s.a) * s.d * 620 * push;
        const y = mix(from, to, (Math.sin(s.a) + 1) / 2) * push * (expansion ? 1 : 1) + (expansion ? 0 : 0);
        const yy = expansion ? 380 + (y - 380) * push : y;
        const o = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 * twinkle + s.ph));
        return (
          <circle
            key={i}
            cx={x}
            cy={yy}
            r={s.r * (expansion ? 1 + t * 0.01 * s.d : 1)}
            fill={s.warm > 0.75 ? '#FFE9C6' : '#E8F1FF'}
            opacity={o * 0.9}
          />
        );
      })}
    </svg>
  );
};

export const Birds: React.FC<{ count?: number; seed?: number; y?: number; spread?: number; scale?: number; speed?: number }> = ({
  count = 6,
  seed = 8,
  y = 520,
  spread = 640,
  scale = 1,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const birds = range(count).map((i) => ({
    x0: 200 + rnd() * spread,
    y0: y + (rnd() - 0.5) * 120,
    ph: rnd() * 6.28,
    sp: 0.6 + rnd() * 0.5,
    s: 0.7 + rnd() * 0.6,
    i,
  }));
  const t = frame / 60;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {birds.map((b) => {
        const x = 120 + ((b.x0 + t * 34 * b.sp * speed) % 980);
        const y2 = b.y0 + Math.sin(t * 0.6 + b.ph) * 12;
        const flap = Math.sin(t * 7 + b.ph) * 5;
        const s = b.s * scale;
        return (
          <path
            key={b.i}
            d={`M ${x - 12 * s} ${y2} Q ${x - 5 * s} ${y2 - 6 * s - flap} ${x} ${y2 - 1 * s} Q ${x + 5 * s} ${y2 - 6 * s - flap} ${x + 12 * s} ${y2}`}
            fill="none"
            stroke="#2A2F35"
            strokeWidth={2.1 * s}
            strokeLinecap="round"
            opacity={0.5}
          />
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Terrain                                                                    */
/* ------------------------------------------------------------------------- */

export type RidgeOpts = {
  seed?: number;
  y?: number;
  amp?: number;
  color?: string;
  opacity?: number;
  peaks?: number;
  jagged?: number;
  strata?: boolean;
  snow?: number;
  sill?: number;
  x0?: number;
  x1?: number;
  drift?: number;
};

/**
 * Procedural mountain silhouette. Jaggedness, peak count and sill depth are
 * seeded, so every layer of a range reads as different rock.
 */
export const Ridge: React.FC<RidgeOpts> = ({
  seed = 1,
  y = 900,
  amp = 260,
  color = '#2C3A44',
  opacity = 1,
  peaks = 3,
  jagged = 0.5,
  strata = false,
  snow = 0,
  sill = 1920,
  x0 = -120,
  x1 = 1200,
  drift = 0,
}) => {
  const uid = useId().replace(/[:]/g, '');
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const steps = 46;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i += 1) {
    const p = i / steps;
    const x = mix(x0, x1, p);
    const wave =
      Math.sin(p * Math.PI * peaks * 2 + seed) * 0.5 +
      Math.sin(p * Math.PI * peaks * 5.3 + seed * 2.2) * 0.26 +
      Math.sin(p * Math.PI * peaks * 11.1 + seed * 4.4) * 0.12 * jagged;
    const rock = (rnd() - 0.5) * jagged * 90;
    pts.push([x, y - amp * (0.55 + wave * 0.45) - rock]);
  }
  const move = drift ? Math.sin((frame / 200) * Math.PI * 2 + seed) * drift : 0;
  const d = smoothPath(pts, `L ${x1} ${sill} L ${x0} ${sill} Z`);
  const top = pts.map(([x, py]) => `${x},${py}`).join(' ');
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, transform: `translateX(${move}px)` }} opacity={opacity}>
      <defs>
        <clipPath id={`clip-${uid}`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={color} />
      {strata ? (
        <g clipPath={`url(#clip-${uid})`}>
          {range(16).map((i) => (
            <path
              key={i}
              d={`M ${x0} ${y - amp * 0.2 + i * 26} Q 540 ${y - amp * 0.2 + i * 26 + 12} ${x1} ${y - amp * 0.2 + i * 24}`}
              stroke="#FFFFFF"
              strokeOpacity={0.05 + (i % 3) * 0.014}
              strokeWidth={2 + (i % 4)}
              fill="none"
            />
          ))}
        </g>
      ) : null}
      {snow > 0 ? (
        <g clipPath={`url(#clip-${uid})`} opacity={snow}>
          <polygon points={top} fill="#EDF3F6" />
          {pts.map(([x, py], i) =>
            i % 3 === 0 ? (
              <path
                key={i}
                d={`M ${x} ${py} L ${x - 16} ${py + 74} L ${x + 20} ${py + 58} Z`}
                fill="#DCE7EC"
                opacity={0.8}
              />
            ) : null,
          )}
          <rect x={x0} y={y - amp * 0.95} width={x1 - x0} height={amp * 0.55} fill="url(#none)" />
        </g>
      ) : null}
    </svg>
  );
};

/** Rolling desert dunes with wind-carved ripples. */
export const Dunes: React.FC<{
  y?: number;
  amp?: number;
  color?: string;
  seed?: number;
  opacity?: number;
  sill?: number;
  ripples?: boolean;
}> = ({ y = 1300, amp = 120, color = '#241B14', seed = 4, opacity = 1, sill = 1920, ripples = true }) => {
  const uid = useId().replace(/[:]/g, '');
  const frame = useCurrentFrame();
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= 26; i += 1) {
    const p = i / 26;
    const x = mix(-140, 1220, p);
    const h =
      Math.sin(p * Math.PI * 2.4 + seed) * 0.55 + Math.sin(p * Math.PI * 5.7 + seed * 1.9) * 0.3 + Math.sin(p * 13 + seed) * 0.08;
    pts.push([x, y - amp * (0.5 + h * 0.5)]);
  }
  const d = smoothPath(pts, `L 1220 ${sill} L -140 ${sill} Z`);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }} opacity={opacity}>
      <defs>
        <clipPath id={`dune-${uid}`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={color} />
      {ripples ? (
        <g clipPath={`url(#dune-${uid})`}>
          {range(18).map((i) => {
            const yy = y + 20 + i * 26;
            const push = Math.sin((frame / 260) * Math.PI * 2 + i * 0.4) * 6;
            return (
              <path
                key={i}
                d={`M -60 ${yy} Q 300 ${yy - 16 + push} 620 ${yy + 4} T 1180 ${yy - 8}`}
                stroke="#FFFFFF"
                strokeOpacity={0.045 + (i % 4) * 0.008}
                strokeWidth={2.2}
                fill="none"
              />
            );
          })}
        </g>
      ) : null}
    </svg>
  );
};

/** Layered rock strata band, used for crust and cliff faces. */
export const Strata: React.FC<{
  top: number;
  height: number;
  color?: string;
  tint?: string;
  seed?: number;
  lines?: number;
}> = ({ top, height, color = '#33261C', tint = '#FFFFFF', seed = 3, lines = 22 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top, height, overflow: 'hidden', background: color }}>
      <svg width={1080} height={height} style={{ position: 'absolute', inset: 0 }}>
        {range(lines).map((i) => {
          const yy = (i / lines) * height + Math.sin(i * 1.7 + seed) * 8;
          const wob = Math.sin((frame / 300) * Math.PI * 2 + i * 0.7) * 4;
          return (
            <path
              key={i}
              d={`M -40 ${yy} Q 320 ${yy + 14 + wob} 700 ${yy - 6} T 1120 ${yy + 8}`}
              stroke={tint}
              strokeOpacity={0.05 + ((i * 7) % 5) * 0.012}
              strokeWidth={3 + ((i * 5) % 7)}
              fill="none"
            />
          );
        })}
        {range(9).map((i) => (
          <ellipse
            key={`p-${i}`}
            cx={120 + i * 118}
            cy={(i % 3) * (height / 3) + 60}
            rx={90 + (i % 4) * 40}
            ry={26 + (i % 3) * 16}
            fill="#000"
            opacity={0.05}
          />
        ))}
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------------- */
/* Water                                                                      */
/* ------------------------------------------------------------------------- */

export const WaterBody: React.FC<{
  top: number;
  height: number;
  from: string;
  to: string;
  opacity?: number;
}> = ({ top, height, from, to, opacity = 1 }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top,
      height,
      background: `linear-gradient(to bottom, ${from} 0%, ${to} 100%)`,
      opacity,
    }}
  />
);

/** The halocline: a shimmering, slowly breathing boundary between two seas. */
export const Halocline: React.FC<{ x: number; top: number; height: number; tint?: string; strength?: number }> = ({
  x,
  top,
  height,
  tint = '#CFEAF2',
  strength = 1,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
      <defs>
        <linearGradient id="halo-fade" x1="0" y1={top} x2="0" y2={top + height} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#000" />
          <stop offset="16%" stopColor="#fff" />
          <stop offset="84%" stopColor="#fff" />
          <stop offset="100%" stopColor="#000" />
        </linearGradient>
        <mask id="halo-mask">
          <rect x={0} y={top} width={1080} height={height} fill="url(#halo-fade)" />
        </mask>
      </defs>
      <g mask="url(#halo-mask)">
      {range(9).map((i) => {
        const k = i / 9;
        const wob = Math.sin(t * 0.55 + i * 0.9) * 16;
        const path = range(14)
          .map((j) => {
            const yy = top + (j / 14) * height;
            const xx = x + wob + Math.sin(t * 0.8 + j * 0.6 + i) * (10 + j * 1.4) + k * 6;
            return `${j === 0 ? 'M' : 'L'} ${xx} ${yy}`;
          })
          .join(' ');
        return (
          <path
            key={i}
            d={path}
            stroke={tint}
            strokeWidth={2 + (i % 3)}
            strokeOpacity={(0.1 + 0.13 * Math.sin(t * 0.9 + i)) * strength}
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
      </g>
    </svg>
  );
};

export const FishSchool: React.FC<{
  count?: number;
  seed?: number;
  y: number;
  x?: number;
  size?: number;
  direction?: 1 | -1;
  speed?: number;
  tint?: string;
  turn?: number;
}> = ({ count = 16, seed = 11, y, x = 540, size = 16, direction = 1, speed = 1, tint = '#12303A', turn = 0 }) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const fish = range(count).map(() => ({
    ox: (rnd() - 0.5) * 320,
    oy: (rnd() - 0.5) * 150,
    ph: rnd() * 6.28,
    s: 0.6 + rnd() * 0.7,
    lag: rnd() * 0.5,
  }));
  const t = frame / 60;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {fish.map((f, i) => {
        const sway = Math.sin(t * 0.9 * speed + f.ph) * 26;
        const px = x + f.ox * direction + sway * direction - direction * t * 26 * speed;
        const py = y + f.oy + Math.sin(t * 1.3 * speed + f.ph * 1.4) * 12;
        const flip = direction * Math.cos(turn + f.lag) >= 0 ? 1 : -1;
        const s = size * f.s * 0.08;
        return (
          <g key={i} transform={`translate(${px} ${py}) scale(${flip * s} ${s})`} opacity={0.86}>
            {/* body: fuller belly, tapered snout, gentle spine curve */}
            <path
              d="M 24 -1 Q 12 -12 -4 -13 Q -20 -13 -26 -4 Q -28 2 -24 6 Q -14 13 -2 12 Q 14 11 24 -1 Z"
              fill={tint}
            />
            {/* lit crown edge so the silhouette is not a blob */}
            <path d="M 24 -1 Q 12 -12 -4 -13 Q -20 -13 -26 -4" stroke="#CFEAF2" strokeOpacity={0.22} strokeWidth={1.6} fill="none" />
            {/* forked tail */}
            <path d="M -25 1 L -42 -11 Q -35 1 -42 13 Z" fill={tint} opacity={0.94} />
            {/* dorsal + pectoral fins */}
            <path d="M -2 -12 Q 2 -22 12 -13 Z" fill={tint} opacity={0.9} />
            <path d="M 6 4 Q 10 13 0 11 Q 2 7 6 4 Z" fill={tint} opacity={0.85} />
            <circle cx={16} cy={-3} r={1.9} fill="#EAF6FA" opacity={0.62} />
            <path d="M 8 -8 Q 14 -6 20 -7" stroke="#EAF6FA" strokeOpacity={0.16} strokeWidth={1.2} fill="none" />
          </g>
        );
      })}
    </svg>
  );
};

export const Kelp: React.FC<{ x: number; base: number; height: number; seed?: number; tint?: string; blades?: number }> = ({
  x,
  base,
  height,
  seed = 2,
  tint = '#173B2E',
  blades = 5,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  return (
    <svg width={240} height={height + 60} style={{ position: 'absolute', left: x - 120, top: base - height, overflow: 'visible' }}>
      {range(blades).map((i) => {
        const sway = Math.sin(t * 0.7 + i * 1.1 + seed) * (16 + i * 5);
        const h = height * (0.6 + (i % 3) * 0.18);
        const off = (i - blades / 2) * 12;
        return (
          <path
            key={i}
            d={`M 120 ${height} Q ${120 + off + sway * 0.4} ${height - h * 0.5} ${120 + off + sway} ${height - h}`}
            stroke={tint}
            strokeWidth={5 - (i % 3)}
            fill="none"
            strokeLinecap="round"
            opacity={0.8}
          />
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Vegetation                                                                 */
/* ------------------------------------------------------------------------- */

export const Pines: React.FC<{ count?: number; seed?: number; y: number; scale?: number; color?: string; spread?: number }> = ({
  count = 9,
  seed = 6,
  y,
  scale = 1,
  color = '#101A18',
  spread = 1080,
}) => {
  const rnd = seeded(seed);
  const trees = range(count).map(() => ({ x: rnd() * spread - 40, h: (70 + rnd() * 90) * scale, s: 0.75 + rnd() * 0.5 }));
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {trees.map((tr, i) => {
        const h = tr.h * tr.s;
        return (
          <g key={i} transform={`translate(${tr.x} ${y})`}>
            <path d={`M -${h * 0.28} 0 L 0 ${-h} L ${h * 0.28} 0 Z`} fill={color} />
            <path d={`M -${h * 0.22} ${-h * 0.34} L 0 ${-h * 0.92} L ${h * 0.22} ${-h * 0.34} Z`} fill={color} opacity={0.92} />
            <rect x={-2} y={-h * 0.1} width={4} height={h * 0.12} fill={color} />
          </g>
        );
      })}
    </svg>
  );
};

export const GrassTufts: React.FC<{ count?: number; seed?: number; y: number; color?: string; scale?: number; sway?: number }> = ({
  count = 26,
  seed = 4,
  y,
  color = '#0E1A16',
  scale = 1,
  sway = 1,
}) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const blades = range(count).map(() => ({
    x: rnd() * 1120 - 20,
    h: (26 + rnd() * 46) * scale,
    ph: rnd() * 6.28,
    lean: (rnd() - 0.5) * 20,
  }));
  const t = frame / 60;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {blades.map((b, i) => {
        const s = Math.sin(t * 1.4 + b.ph) * 5 * sway;
        return (
          <path
            key={i}
            d={`M ${b.x} ${y} Q ${b.x + b.lean * 0.4 + s} ${y - b.h * 0.6} ${b.x + b.lean + s * 1.6} ${y - b.h}`}
            stroke={color}
            strokeWidth={2.6}
            fill="none"
            strokeLinecap="round"
            opacity={0.9}
          />
        );
      })}
    </svg>
  );
};

export const Leaf: React.FC<{ x: number; y: number; size?: number; rot?: number; tint?: string; droop?: number }> = ({
  x,
  y,
  size = 120,
  rot = 0,
  tint = '#1B3126',
  droop = 0,
}) => (
  <svg width={size * 2} height={size * 2} style={{ position: 'absolute', left: x - size, top: y - size, overflow: 'visible' }}>
    <g transform={`translate(${size} ${size}) rotate(${rot})`}>
      <path
        d={`M 0 0 Q ${size * 0.42} ${size * (0.16 + droop)} ${size * 0.62} ${size * 0.42} Q ${size * 0.28} ${size * 0.5} 0 0 Z`}
        fill={tint}
      />
      <path d={`M 0 0 Q ${size * 0.3} ${size * 0.22} ${size * 0.6} ${size * 0.4}`} stroke="#3E5C46" strokeWidth={1.6} fill="none" opacity={0.6} />
    </g>
  </svg>
);

/* ------------------------------------------------------------------------- */
/* Clouds                                                                     */
/* ------------------------------------------------------------------------- */

export const CloudBank: React.FC<{
  y: number;
  seed?: number;
  tint?: string;
  scale?: number;
  opacity?: number;
  speed?: number;
  count?: number;
}> = ({ y, seed = 2, tint = '#C9D2D6', scale = 1, opacity = 0.85, speed = 1, count = 7 }) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const cloud = range(count).map(() => ({
    x: rnd() * 1200,
    y: y + (rnd() - 0.5) * 90 * scale,
    r: (60 + rnd() * 90) * scale,
    o: 0.5 + rnd() * 0.5,
  }));
  const t = frame / 60;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }} opacity={opacity}>
      {cloud.map((c, i) => {
        const x = ((c.x + t * 12 * speed * (0.6 + (i % 3) * 0.3)) % 1380) - 150;
        return (
          <g key={i} opacity={c.o}>
            <ellipse cx={x} cy={c.y} rx={c.r * 1.9} ry={c.r * 0.72} fill={tint} opacity={0.5} style={{ filter: 'blur(12px)' }} />
            <ellipse cx={x + c.r * 0.5} cy={c.y - c.r * 0.32} rx={c.r * 1.1} ry={c.r * 0.52} fill={tint} opacity={0.45} style={{ filter: 'blur(10px)' }} />
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Figures                                                                    */
/* ------------------------------------------------------------------------- */

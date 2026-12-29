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
          <g key={i} transform={`translate(${px} ${py}) scale(${flip * s} ${s})`} opacity={0.82}>
            <path d="M -26 0 Q -6 -13 18 0 Q -6 13 -26 0 Z" fill={tint} />
            <path d="M -26 0 L -40 -9 L -34 0 L -40 9 Z" fill={tint} opacity={0.9} />
            <circle cx={10} cy={-1.5} r={1.8} fill="#EAF6FA" opacity={0.5} />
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

/** Seated audience — silhouette rows with breathing and head turns. */
export const CrowdRows: React.FC<{
  rows?: number;
  seed?: number;
  top?: number;
  gap?: number;
  color?: string;
  scale?: number;
  lightFrom?: number;
}> = ({ rows = 4, seed = 3, top = 980, gap = 118, color = '#0B0E12', scale = 1, lightFrom = 0 }) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const rowData = range(rows).map((r) => {
    const per = 9 + r * 2;
    const people = range(per).map(() => ({
      ox: (rnd() - 0.5) * 40,
      ph: rnd() * 6.28,
      h: 0.9 + rnd() * 0.25,
      head: (rnd() - 0.5) * 0.5,
    }));
    return { r, per, people, y: top + r * gap, s: scale * (0.72 + r * 0.1) };
  });
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {rowData.map((row) => (
        <g key={row.r}>
          {row.people.map((p, i) => {
            const x = ((i + 0.5) / row.per) * 1180 - 50 + p.ox;
            const breathe = Math.sin((frame / 74) * Math.PI * 2 + p.ph) * 1.6;
            const h = 150 * row.s * p.h;
            const turn = Math.sin((frame / 190) * Math.PI * 2 + p.ph) * 3 * p.head;
            return (
              <g key={i} transform={`translate(${x} ${row.y + breathe})`}>
                <ellipse cx={0} cy={-h * 0.44} rx={h * 0.2} ry={h * 0.23} fill={color} transform={`rotate(${turn})`} />
                <path
                  d={`M ${-h * 0.32} ${h * 0.34} Q ${-h * 0.3} ${-h * 0.16} 0 ${-h * 0.2} Q ${h * 0.3} ${-h * 0.16} ${h * 0.32} ${h * 0.34} Z`}
                  fill={color}
                />
                {lightFrom ? (
                  <path
                    d={`M ${-h * 0.33} ${h * 0.3} Q ${-h * 0.3} ${-h * 0.14} 0 ${-h * 0.18}`}
                    stroke="#FFD9A0"
                    strokeOpacity={0.16}
                    strokeWidth={3}
                    fill="none"
                  />
                ) : null}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
};

/** Standing figure with cloth secondary motion and a raised arm. */
export const Figure: React.FC<{
  x: number;
  base: number;
  height?: number;
  color?: string;
  robe?: string;
  armPose?: number;
  glow?: string;
  facing?: 1 | -1;
  lean?: number;
}> = ({ x, base, height = 420, color = '#0A0D11', robe = '#111A22', armPose = 0, glow = '#FFD2A0', facing = 1, lean = 0 }) => {
  const frame = useCurrentFrame();
  const h = height;
  const breathe = Math.sin((frame / 80) * Math.PI * 2) * 1.4;
  const sway = Math.sin((frame / 120) * Math.PI * 2) * 1.1;
  const armLift = clamp01(armPose);
  const armAngle = -18 - armLift * 68 + Math.sin(frame / 70) * 2.2;
  const headTilt = Math.sin((frame / 150) * Math.PI * 2) * 2.4;
  return (
    <svg width={h * 1.6} height={h * 1.5} style={{ position: 'absolute', left: x - h * 0.8, top: base - h * 1.2, overflow: 'visible' }}>
      <g transform={`translate(${h * 0.8} ${h * 1.2}) scale(${facing} 1) rotate(${lean} 0 0)`}>
        {/* robe */}
        <path
          d={`M ${-h * 0.17} 0 Q ${-h * 0.13} ${-h * 0.42} ${-h * 0.06} ${-h * 0.62} Q 0 ${-h * 0.68} ${h * 0.06} ${-h * 0.62} Q ${h * 0.13} ${-h * 0.42} ${h * 0.18} ${0} Q ${h * 0.05} ${h * 0.03} ${-h * 0.12} ${0} Z`}
          fill={robe}
        />
        <path
          d={`M ${-h * 0.17} 0 Q ${-h * 0.13} ${-h * 0.42} ${-h * 0.06} ${-h * 0.62}`}
          stroke={glow}
          strokeOpacity={0.5}
          strokeWidth={3}
          fill="none"
        />
        {/* raised arm */}
        <g transform={`translate(${h * 0.07} ${-h * 0.58}) rotate(${armAngle})`}>
          <path d={`M 0 0 Q ${h * 0.06} ${-h * 0.14} ${h * 0.02} ${-h * 0.28}`} stroke={robe} strokeWidth={h * 0.05} fill="none" strokeLinecap="round" />
          <circle cx={h * 0.02} cy={-h * 0.3} r={h * 0.028} fill={robe} />
        </g>
        {/* head */}
        <g transform={`translate(0 ${-h * 0.7 + breathe * 0.4}) rotate(${headTilt})`}>
          <ellipse cx={0} cy={0} rx={h * 0.052} ry={h * 0.062} fill={color} />
          <path d={`M ${-h * 0.05} ${h * 0.005} Q ${h * 0.05} ${-h * 0.01} ${h * 0.052} ${-h * 0.03}`} stroke={glow} strokeOpacity={0.55} strokeWidth={2.2} fill="none" />
        </g>
        {/* cloth follow-through */}
        <path
          d={`M ${-h * 0.12} ${-h * 0.05} Q ${-h * 0.2 + sway} ${h * 0.12} ${-h * 0.16 + sway * 1.8} ${h * 0.02}`}
          stroke={robe}
          strokeWidth={h * 0.03}
          fill="none"
          opacity={0.9}
        />
      </g>
    </svg>
  );
};

/** A small silhouette with a lantern — used for scale in wide shots. */
export const LanternFigure: React.FC<{ x: number; base: number; height?: number; glow?: number }> = ({
  x,
  base,
  height = 190,
  glow = 1,
}) => {
  const frame = useCurrentFrame();
  const h = height;
  const flicker = 0.82 + 0.18 * Math.sin(frame / 9) * 0.6 + 0.1 * noise(frame / 14, 3);
  return (
    <svg width={h * 3} height={h * 2} style={{ position: 'absolute', left: x - h * 1.5, top: base - h * 1.6, overflow: 'visible' }}>
      <g transform={`translate(${h * 1.5} ${h * 1.6})`}>
        <ellipse cx={0} cy={-h * 0.02} rx={h * 0.34} ry={h * 0.06} fill="#000" opacity={0.35} />
        <circle cx={h * 0.34} cy={-h * 0.42} r={h * 0.5 * glow * flicker} fill="#FFC078" opacity={0.22} />
        <circle cx={h * 0.34} cy={-h * 0.42} r={h * 0.22 * glow * flicker} fill="#FFD9A0" opacity={0.3} />
        <path d={`M 0 0 Q ${-h * 0.02} ${-h * 0.3} ${h * 0.02} ${-h * 0.52} Q ${h * 0.09} ${-h * 0.6} ${h * 0.1} ${-h * 0.52} Q ${h * 0.09} ${-h * 0.2} ${h * 0.14} 0 Z`} fill="#080A0C" />
        <circle cx={h * 0.055} cy={-h * 0.66} r={h * 0.075} fill="#080A0C" />
        <line x1={h * 0.06} y1={-h * 0.5} x2={h * 0.3} y2={-h * 0.42} stroke="#080A0C" strokeWidth={h * 0.02} />
        <rect x={h * 0.28} y={-h * 0.44} width={h * 0.12} height={h * 0.16} rx={h * 0.02} fill="#F6C583" opacity={flicker} />
      </g>
    </svg>
  );
};

/** Hand with a raised index finger, drawn for the macro shot. */
export const HandMacro: React.FC<{ ridged?: number }> = ({ ridged = 1 }) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/[:]/g, '');
  const t = frame / 60;
  const breath = Math.sin(t * 0.9) * 6;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id={`skin-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8A5F45" />
          <stop offset="42%" stopColor="#6E4732" />
          <stop offset="78%" stopColor="#472A1E" />
          <stop offset="100%" stopColor="#2A1811" />
        </linearGradient>
        <radialGradient id={`sheen-${uid}`} cx="0.34" cy="0.28" r="0.6">
          <stop offset="0%" stopColor="#FFD9B0" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FFD9B0" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`finger-${uid}`}>
          <path d={`M 250 1920 L 250 980 Q 250 700 ${520 + breath} 700 Q 800 700 ${840} 980 L 840 1920 Z`} />
        </clipPath>
      </defs>
      <g transform={`translate(0 ${breath * 0.35})`}>
        <path
          d={`M 210 1920 L 236 1000 Q 250 726 ${520 + breath} 726 Q 792 726 ${806} 1000 L 838 1920 Z`}
          fill={`url(#skin-${uid})`}
        />
        <ellipse cx={420} cy={760} rx={230} ry={120} fill={`url(#sheen-${uid})`} opacity={0.55} />
        {/* fingerprint ridges, sharing one wobble field */}
        <g clipPath={`url(#finger-${uid})`} opacity={0.62 * ridged}>
          {range(46).map((i) => {
            const r = 40 + i * 15;
            const wobble = (k: number) => Math.sin(t * 0.6 + i * 0.34 + k * 0.7) * (2.6 + r * 0.008);
            const pts = range(38).map((j) => {
              const a = (j / 38) * Math.PI * 1.75 + Math.PI * 0.12;
              const rr = r * (1 + 0.06 * Math.sin(j * 0.9 + i));
              const x = 524 + Math.cos(a) * rr * 1.06 + wobble(j) + breath;
              const y = 1160 + Math.sin(a) * rr * 0.86 * 1.24 + wobble(j + 3);
              return `${j === 0 ? 'M' : 'L'} ${x} ${y}`;
            });
            return (
              <path
                key={i}
                d={pts.join(' ')}
                stroke="#1C100A"
                strokeWidth={3.4}
                strokeOpacity={0.5}
                fill="none"
                strokeLinecap="round"
              />
            );
          })}
        </g>
        {/* nail + rim light */}
        <path d="M 470 742 Q 520 716 574 742 Q 560 800 520 806 Q 482 800 470 742 Z" fill="#E7C6AC" opacity={0.5} />
        <path d="M 806 1000 Q 838 1200 838 1920" stroke="#FFD9A0" strokeOpacity={0.5} strokeWidth={7} fill="none" />
        <path d="M 236 1000 L 210 1920" stroke="#FFE8CC" strokeOpacity={0.16} strokeWidth={5} fill="none" />
      </g>
    </svg>
  );
};

import React from 'react';
import { useCurrentFrame } from 'remotion';
import { clamp01, fbm, mix } from './motion';

/* ------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* ------------------------------------------------------------------------- */

const seeded = (seed: number) => {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ------------------------------------------------------------------------- */
/* Dust — always-on ambient so no shot is dead                                */
/* ------------------------------------------------------------------------- */

export const Dust: React.FC<{
  count?: number;
  seed?: number;
  width?: number;
  height?: number;
  size?: number;
  tint?: string;
  speed?: number;
  top?: number;
  opacity?: number;
}> = ({ count = 46, seed = 3, width = 1080, height = 1200, size = 2.4, tint = '#F6E3C4', speed = 1, top = 0, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const dots = range(count).map((i) => {
    const x = rnd() * width;
    const y = rnd() * height;
    const r = 0.6 + rnd() * size;
    const drift = 8 + rnd() * 26;
    const phase = rnd() * Math.PI * 2;
    const flick = 0.35 + rnd() * 0.65;
    return { x, y, r, drift, phase, flick, i };
  });
  return (
    <svg width={width} height={height} style={{ position: 'absolute', top, left: 0, overflow: 'visible' }} opacity={opacity}>
      {dots.map((d) => {
        const t = frame / 60;
        const x = d.x + Math.sin(t * 0.35 * speed + d.phase) * d.drift;
        const y = d.y - ((t * 9 * speed + d.phase * 40) % (height + 80)) + Math.cos(t * 0.5 + d.phase) * 6;
        const o = 0.18 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.6 * speed + d.phase * 2));
        return (
          <circle
            key={d.i}
            cx={x}
            cy={((y % (height + 80)) + height + 80) % (height + 80) - 40}
            r={d.r}
            fill={tint}
            opacity={o * d.flick * 0.8}
          />
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Volumetric light                                                           */
/* ------------------------------------------------------------------------- */

export const Shaft: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  angle?: number;
  color?: string;
  strength?: number;
  seed?: number;
}> = ({ x, y, width, height, angle = 14, color = '#FFD9A0', strength = 0.16, seed = 1 }) => {
  const frame = useCurrentFrame();
  const breathe = 0.82 + 0.18 * Math.sin((frame / 96) * Math.PI * 2 + seed) + 0.05 * fbm(frame / 40, seed);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        transform: `rotate(${angle}deg)`,
        transformOrigin: '50% 0%',
        opacity: clamp01(strength * breathe),
        background: `linear-gradient(to bottom, ${color} 0%, ${color}88 38%, ${color}00 100%)`,
        filter: 'blur(26px)',
        mixBlendMode: 'screen',
        pointerEvents: 'none',
      }}
    />
  );
};

/* ------------------------------------------------------------------------- */
/* Embers, fireflies, sparks                                                  */
/* ------------------------------------------------------------------------- */

export const Embers: React.FC<{
  count?: number;
  seed?: number;
  origin?: [number, number];
  spread?: number;
  rise?: number;
  tint?: string;
  size?: number;
  speed?: number;
}> = ({ count = 26, seed = 5, origin = [540, 1400], spread = 320, rise = 900, tint = '#FFB35C', size = 3, speed = 1 }) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const parts = range(count).map(() => ({
    x0: (rnd() - 0.5) * spread,
    life: 0.55 + rnd() * 0.45,
    off: rnd(),
    r: 0.7 + rnd() * size,
    sway: 24 + rnd() * 70,
    ph: rnd() * Math.PI * 2,
  }));
  const t = frame / 60;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible', mixBlendMode: 'screen' }}>
      {parts.map((p, i) => {
        const k = ((t * 0.22 * speed + p.off) % 1 + 1) % 1;
        const y = origin[1] - k * rise * p.life;
        const x = origin[0] + p.x0 + Math.sin(t * 1.1 + p.ph) * p.sway * k;
        const o = (1 - k) * (0.35 + 0.65 * Math.abs(Math.sin(t * 3 + p.ph))) * 0.9;
        return (
          <g key={i} opacity={o}>
            <circle cx={x} cy={y} r={p.r * 4.2} fill={tint} opacity={0.16} />
            <circle cx={x} cy={y} r={p.r} fill={tint} opacity={0.9} />
          </g>
        );
      })}
    </svg>
  );
};

export const Fireflies: React.FC<{ count?: number; seed?: number; area?: [number, number, number, number] }> = ({
  count = 22,
  seed = 9,
  area = [80, 700, 920, 700],
}) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const flies = range(count).map(() => ({
    bx: area[0] + rnd() * area[2],
    by: area[1] + rnd() * area[3],
    ax: 20 + rnd() * 60,
    ay: 14 + rnd() * 44,
    ph: rnd() * Math.PI * 2,
    sp: 0.3 + rnd() * 0.5,
  }));
  const t = frame / 60;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
      {flies.map((f, i) => {
        const x = f.bx + Math.sin(t * f.sp + f.ph) * f.ax;
        const y = f.by + Math.cos(t * f.sp * 0.8 + f.ph * 1.7) * f.ay;
        const glow = 0.25 + 0.75 * Math.max(0, Math.sin(t * 1.4 + f.ph));
        return (
          <g key={i} opacity={glow}>
            <circle cx={x} cy={y} r={11} fill="#D8FFB0" opacity={0.12} />
            <circle cx={x} cy={y} r={2.6} fill="#EAFFC9" opacity={0.95} />
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Weather                                                                    */
/* ------------------------------------------------------------------------- */

export const Rain: React.FC<{
  count?: number;
  seed?: number;
  tilt?: number;
  tint?: string;
  speed?: number;
  area?: [number, number, number, number];
  intensity?: number;
}> = ({ count = 90, seed = 21, tilt = 12, tint = '#CFE3EA', speed = 1, area = [0, 0, 1180, 1400], intensity = 1 }) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const drops = range(count).map(() => ({
    x: area[0] + rnd() * area[2],
    y: rnd() * area[3],
    len: 26 + rnd() * 54,
    sp: 0.8 + rnd() * 0.7,
    o: 0.2 + rnd() * 0.5,
    w: 1 + rnd() * 1.3,
  }));
  const t = frame / 60;
  return (
    <svg width={1180} height={1500} style={{ position: 'absolute', left: -50, top: area[1], overflow: 'visible' }} opacity={intensity}>
      {drops.map((d, i) => {
        const fall = (t * 900 * d.sp * speed + d.y) % area[3];
        const x = d.x + fall * (tilt / 90);
        const y = fall;
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x - d.len * (tilt / 90)}
            y2={y - d.len}
            stroke={tint}
            strokeWidth={d.w}
            opacity={d.o * 0.7}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

export const Bubbles: React.FC<{ count?: number; seed?: number; area?: [number, number, number, number]; tint?: string }> = ({
  count = 26,
  seed = 33,
  area = [60, 700, 900, 1100],
  tint = '#DFF6FF',
}) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const b = range(count).map(() => ({
    x: area[0] + rnd() * area[2],
    y: area[1] + rnd() * area[3],
    r: 2 + rnd() * 8,
    sp: 0.5 + rnd() * 1.1,
    ph: rnd() * 6.28,
  }));
  const t = frame / 60;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {b.map((d, i) => {
        const y = area[1] + ((d.y - t * 90 * d.sp) % area[3] + area[3]) % area[3];
        const x = d.x + Math.sin(t * 1.2 * d.sp + d.ph) * 12;
        return (
          <g key={i} opacity={0.5}>
            <circle cx={x} cy={y} r={d.r} fill="none" stroke={tint} strokeWidth={1.1} opacity={0.65} />
            <circle cx={x - d.r * 0.3} cy={y - d.r * 0.3} r={d.r * 0.28} fill={tint} opacity={0.5} />
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Smoke and mist                                                             */
/* ------------------------------------------------------------------------- */

export const Smoke: React.FC<{
  x: number;
  y: number;
  height?: number;
  seed?: number;
  tint?: string;
  width?: number;
  opacity?: number;
}> = ({ x, y, height = 620, seed = 4, tint = '#C9C4BC', width = 220, opacity = 0.3 }) => {
  const frame = useCurrentFrame();
  const layers = range(6).map((i) => i);
  const t = frame / 60;
  return (
    <svg width={width * 2.4} height={height} style={{ position: 'absolute', left: x - width, top: y - height, overflow: 'visible' }}>
      {layers.map((i) => {
        const k = i / layers.length;
        const wob = Math.sin(t * 0.7 + i * 1.3 + seed) * (12 + i * 7);
        const rise = (t * 26 + i * 40) % height;
        const cy = height - rise - k * 40;
        const r = width * (0.18 + k * 0.12) * (0.8 + 0.2 * Math.sin(t * 0.9 + i));
        return (
          <circle
            key={i}
            cx={width + wob}
            cy={cy}
            r={r}
            fill={tint}
            opacity={opacity * (0.35 - k * 0.05)}
            style={{ filter: 'blur(18px)' }}
          />
        );
      })}
    </svg>
  );
};

export const Mist: React.FC<{ y?: number; height?: number; seed?: number; opacity?: number; tint?: string }> = ({
  y = 980,
  height = 380,
  seed = 12,
  opacity = 0.5,
  tint = '#D7E0E4',
}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  return (
    <div
      style={{
        position: 'absolute',
        left: -160,
        right: -160,
        top: y,
        height,
        opacity,
        background: `radial-gradient(60% 100% at 30% 60%, ${tint}66 0%, ${tint}00 70%),
                     radial-gradient(50% 100% at 74% 52%, ${tint}55 0%, ${tint}00 72%)`,
        transform: `translateX(${Math.sin(t * 0.14 + seed) * 46}px)`,
        filter: 'blur(14px)',
        pointerEvents: 'none',
      }}
    />
  );
};

/* ------------------------------------------------------------------------- */
/* Water surface shimmer                                                      */
/* ------------------------------------------------------------------------- */

export const SeaShimmer: React.FC<{
  top: number;
  height: number;
  tint?: string;
  rows?: number;
  seed?: number;
  opacity?: number;
}> = ({ top, height, tint = '#BFE6F2', rows = 16, seed = 6, opacity = 0.5 }) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const lines = range(rows).map((i) => ({
    y: top + (i / rows) * height + (rnd() - 0.5) * 6,
    x0: rnd() * 260,
    len: 210 + rnd() * 520,
    sp: 0.4 + rnd() * 0.9,
    ph: rnd() * 6.28,
    w: 1 + rnd() * 2.2,
    o: 0.12 + rnd() * 0.3,
  }));
  const t = frame / 60;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }} opacity={opacity}>
      {lines.map((l, i) => {
        const x = l.x0 + Math.sin(t * l.sp + l.ph) * 34 + mix(-40, 40, (i % 5) / 4);
        return (
          <line
            key={i}
            x1={x}
            y1={l.y}
            x2={x + l.len * (0.6 + 0.4 * Math.sin(t * l.sp * 1.3 + l.ph))}
            y2={l.y + Math.sin(t * 1.1 + l.ph) * 1.6}
            stroke={tint}
            strokeWidth={l.w}
            opacity={l.o}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

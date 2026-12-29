import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, EASE } from '../theme';
import { SANS, SERIF } from '../fonts';
import { clamp01 } from '../primitives';

/* ------------------------------------------------------------------------- */
/* Shared helpers                                                             */
/* ------------------------------------------------------------------------- */

export type Tone = 'light' | 'ink';

export const inkOf = (tone: Tone) => (tone === 'ink' ? C.paper : C.ink);
export const muteOf = (tone: Tone) => (tone === 'ink' ? 'rgba(244,236,224,0.6)' : C.inkMute);
export const lineOf = (tone: Tone) => (tone === 'ink' ? 'rgba(244,236,224,0.26)' : 'rgba(20,29,38,0.2)');

/** 0..1 progress for a window [start, start+dur] of the local frame. */
export const seg = (frame: number, start: number, dur: number, ease: (t: number) => number = EASE.out) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

/** Deterministic scatter — identical on every render, no random() drift. */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const dashProps = (length: number, p: number) => ({
  strokeDasharray: `${length}`,
  strokeDashoffset: `${length * (1 - p)}`,
});

/* ------------------------------------------------------------------------- */
/* Diagram utilities                                                          */
/* ------------------------------------------------------------------------- */

export const ArrowPath: React.FC<{
  d: string;
  progress: number;
  color?: string;
  width?: number;
  length?: number;
  head?: boolean;
  dashed?: boolean;
  opacity?: number;
}> = ({ d, progress, color = C.inkSoft, width = 2.4, length = 520, head = true, dashed = false, opacity = 1 }) => {
  const p = clamp01(progress);
  return (
    <g opacity={opacity}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dashed ? `10 10` : `${length}`}
        strokeDashoffset={dashed ? 0 : `${length * (1 - p)}`}
        opacity={dashed ? 0.5 * p : 1}
      />
      {head ? (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
          markerEnd="url(#arrow-head)"
          opacity={p > 0.82 ? (p - 0.82) / 0.18 : 0}
        />
      ) : null}
    </g>
  );
};

export const ArrowDefs: React.FC<{ color?: string }> = ({ color = C.inkSoft }) => (
  <defs>
    <marker id="arrow-head" viewBox="0 0 12 12" refX="8.5" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
      <path d="M1 1 L10 6 L1 11" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </marker>
  </defs>
);

export const DimensionLine: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  progress: number;
  color?: string;
  side?: 1 | -1;
  size?: number;
}> = ({ x1, y1, x2, y2, label, progress, color = C.gold, side = 1, size = 24 }) => {
  const p = clamp01(progress);
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  return (
    <g opacity={p}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={1.8} />
      <line x1={x1} y1={y1} x2={x1 + side * 16} y2={y1} stroke={color} strokeWidth={1.8} transform={`rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI} ${x1} ${y1})`} />
      <line x1={x2} y1={y2} x2={x2 + side * 16} y2={y2} stroke={color} strokeWidth={1.8} opacity={p > 0.95 ? 1 : 0} transform={`rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI} ${x2} ${y2})`} />
      <rect x={midX - 66} y={midY - size * 0.86} width={132} height={size * 1.6} fill={C.paper} opacity={0.9} />
      <text
        x={midX}
        y={midY + size * 0.32}
        textAnchor="middle"
        fontFamily={SANS}
        fontSize={size}
        fontWeight={700}
        letterSpacing={1.2}
        fill={color}
      >
        {label}
      </text>
    </g>
  );
};

export const Hatch: React.FC<{ id: string; color?: string; gap?: number; width?: number; angle?: number }> = ({
  id,
  color = 'rgba(20,29,38,0.35)',
  gap = 9,
  width = 1.2,
  angle = 45,
}) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={gap} height={gap} patternTransform={`rotate(${angle})`}>
    <line x1={0} y1={0} x2={0} y2={gap} stroke={color} strokeWidth={width} />
  </pattern>
);

export const WaveLine: React.FC<{
  y: number;
  width: number;
  amplitude?: number;
  wavelength?: number;
  phase?: number;
  color?: string;
  strokeWidth?: number;
  opacity?: number;
}> = ({ y, width, amplitude = 7, wavelength = 120, phase = 0, color = C.inkSoft, strokeWidth = 2, opacity = 0.5 }) => {
  const steps = Math.ceil(width / 14);
  let d = '';
  for (let i = 0; i <= steps; i += 1) {
    const x = (i / steps) * width;
    const yy = y + Math.sin(x / wavelength + phase) * amplitude + Math.sin(x / (wavelength * 0.41) + phase * 1.7) * amplitude * 0.32;
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${yy.toFixed(1)} `;
  }
  return <path d={d} fill="none" stroke={color} strokeWidth={strokeWidth} opacity={opacity} strokeLinecap="round" />;
};

export const StarField: React.FC<{
  width: number;
  height: number;
  count?: number;
  seed?: number;
  color?: string;
  maxRadius?: number;
  progress?: number;
}> = ({ width, height, count = 46, seed = 7, color = 'rgba(244,236,224,0.75)', maxRadius = 2.4, progress = 1 }) => (
  <g>
    {Array.from({ length: count }).map((_, i) => {
      const x = rnd(seed + i * 3.1) * width;
      const y = rnd(seed + i * 7.7 + 2) * height;
      const r = 0.7 + rnd(seed + i * 1.9) * maxRadius;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7));
      return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={tw * progress} />;
    })}
  </g>
);

/* ------------------------------------------------------------------------- */
/* Speaker figure — flat 2D vector, no uncanny facial detail                  */
/* ------------------------------------------------------------------------- */

export const SpeakerFigure: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  robe?: string;
  skin?: string;
  accent?: string;
  gesture?: number;
  breath?: number;
  lean?: number;
  opacity?: number;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  robe = C.teal,
  skin = '#C08E63',
  accent = C.gold,
  gesture = 0,
  breath = 0,
  lean = 0,
  opacity = 1,
}) => {
  const armSwing = -14 + gesture * 40;
  const chest = 1 + breath * 0.012;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${lean})`} opacity={opacity}>
      {/* robe / body */}
      <path
        d="M100 96 C 74 100 60 116 55 146 L 40 262 C 37 280 46 290 62 290 L 138 290 C 154 290 163 280 160 262 L 145 146 C 140 116 126 100 100 96 Z"
        fill={robe}
        transform={`translate(0 ${(1 - chest) * 40}) scale(1 ${chest})`}
        style={{ transformOrigin: '100px 290px' }}
      />
      {/* sash */}
      <path d="M78 104 C 92 116 108 116 122 104 L 118 128 C 106 136 94 136 82 128 Z" fill={accent} opacity={0.9} />
      {/* left arm (viewer left) resting */}
      <path d="M62 132 C 48 156 44 190 48 220 L 66 218 C 64 190 66 160 76 140 Z" fill={robe} opacity={0.92} />
      {/* right arm gesturing */}
      <g transform={`rotate(${armSwing} 128 138)`}>
        <path d="M126 130 C 146 140 158 172 160 204 L 142 208 C 138 178 130 156 120 144 Z" fill={robe} opacity={0.96} />
        <circle cx={152} cy={210} r={11} fill={skin} />
      </g>
      {/* neck + head */}
      <path d="M92 82 L108 82 L110 100 L90 100 Z" fill={skin} opacity={0.95} />
      <ellipse cx={100} cy={62} rx={25} ry={28} fill={skin} />
      {/* beard */}
      <path d="M76 64 C 78 92 88 100 100 100 C 112 100 122 92 124 64 C 118 82 108 88 100 88 C 92 88 82 82 76 64 Z" fill="#4A3B33" opacity={0.55} />
      {/* cap / peci */}
      <path d="M73 46 C 78 22 122 22 127 46 C 118 40 82 40 73 46 Z" fill={accent} />
      <path d="M73 46 C 82 40 118 40 127 46 L 127 52 C 116 47 84 47 73 52 Z" fill={C.ink} opacity={0.18} />
      {/* eyes as tiny ink dashes keeps it editorial, not cartoonish */}
      <line x1={87} y1={58} x2={94} y2={58} stroke={C.ink} strokeWidth={2.2} strokeLinecap="round" opacity={0.55} />
      <line x1={106} y1={58} x2={113} y2={58} stroke={C.ink} strokeWidth={2.2} strokeLinecap="round" opacity={0.55} />
    </g>
  );
};

/* ------------------------------------------------------------------------- */
/* Lecture hall — one point perspective, ink lines on paper                   */
/* ------------------------------------------------------------------------- */

export const LectureHall: React.FC<{ tone?: Tone; width?: number; height?: number }> = ({
  tone = 'light',
  width = 1080,
  height = 760,
}) => {
  const frame = useCurrentFrame();
  const build = seg(frame, 0, 46);
  const light = seg(frame, 26, 40);
  const seats = seg(frame, 12, 46);
  const figure = seg(frame, 40, 34);
  const ink = inkOf(tone);
  const vp = { x: 540, y: 330 };

  const rows = Array.from({ length: 5 }).map((_, r) => {
    const y = 386 + r * 62;
    const seatW = 30 + r * 12;
    const gap = 12 + r * 5;
    const count = 9 + r * 2;
    const total = count * (seatW + gap);
    const startX = vp.x - total / 2;
    return { y, seatW, gap, count, startX, r };
  });

  return (
    <svg viewBox="0 0 1080 760" width={width} height={height} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <linearGradient id="hall-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone === 'ink' ? '#F6EFDF' : '#FFFFFF'} stopOpacity={0.85} />
          <stop offset="100%" stopColor={tone === 'ink' ? '#F6EFDF' : '#FFF6E2'} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="hall-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone === 'ink' ? '#0B1219' : C.paperDeep} stopOpacity={0.9} />
          <stop offset="100%" stopColor={tone === 'ink' ? '#0E1822' : C.paperShade} stopOpacity={0.5} />
        </linearGradient>
      </defs>

      {/* floor */}
      <rect x={0} y={330} width={1080} height={430} fill="url(#hall-floor)" opacity={build} />

      {/* perspective floor rays */}
      <g opacity={0.3 * build}>
        {[-1, -0.62, -0.3, 0, 0.3, 0.62, 1].map((k, i) => (
          <line key={i} x1={vp.x} y1={vp.y} x2={vp.x + k * 900} y2={760} stroke={ink} strokeWidth={1.1} opacity={0.6} />
        ))}
      </g>

      {/* stage platform */}
      <path
        d={`M ${vp.x - 300} 470 L ${vp.x + 300} 470 L ${vp.x + 430} 520 L ${vp.x - 430} 520 Z`}
        fill={tone === 'ink' ? '#16222C' : C.paperDeep}
        stroke={ink}
        strokeOpacity={0.28}
        strokeWidth={1.4}
        opacity={build}
      />

      {/* back wall */}
      <rect x={vp.x - 250} y={150} width={500} height={322} fill="none" stroke={ink} strokeOpacity={0.24} strokeWidth={1.5} opacity={build} />
      <rect x={vp.x - 250} y={150} width={500} height={322} fill={tone === 'ink' ? '#0C141C' : '#EFE4CE'} opacity={0.5 * build} />
      {/* wall emblem */}
      <g opacity={0.4 * build} transform={`translate(${vp.x} 236)`}>
        <circle r={40} fill="none" stroke={ink} strokeWidth={1.4} />
        <path d="M0 -28 L8 -8 L28 0 L8 8 L0 28 L-8 8 L-28 0 L-8 -8 Z" fill="none" stroke={ink} strokeWidth={1.4} />
      </g>
      <line x1={vp.x - 250} y1={330} x2={vp.x + 250} y2={330} stroke={ink} strokeOpacity={0.2} strokeWidth={1.2} opacity={build} />

      {/* spotlight beam */}
      <path d={`M ${vp.x - 90} 0 L ${vp.x + 60} 0 L ${vp.x + 300} 520 L ${vp.x - 330} 520 Z`} fill="url(#hall-beam)" opacity={0.34 * light} />
      <ellipse cx={vp.x - 20} cy={520} rx={300} ry={26} fill="#FFF6DF" opacity={0.28 * light} />

      {/* podium */}
      <g opacity={build}>
        <path d={`M ${vp.x - 232} 520 L ${vp.x - 118} 520 L ${vp.x - 128} 636 L ${vp.x - 226} 636 Z`} fill={tone === 'ink' ? '#1B2A35' : C.paperDeep} stroke={ink} strokeOpacity={0.32} strokeWidth={1.6} />
        <rect x={vp.x - 246} y={506} width={128} height={16} fill={tone === 'ink' ? '#22323D' : C.paperShade} stroke={ink} strokeOpacity={0.32} strokeWidth={1.4} />
        {/* mic */}
        <line x1={vp.x - 168} y1={506} x2={vp.x - 172} y2={472} stroke={ink} strokeOpacity={0.5} strokeWidth={2} />
        <circle cx={vp.x - 172} cy={468} r={5} fill={ink} opacity={0.6} />
        {/* notes on podium */}
        <rect x={vp.x - 216} y={512} width={54} height={6} fill={ink} opacity={0.22} />
      </g>

      {/* audience seats */}
      <g opacity={seats}>
        {rows.map((row) => (
          <g key={row.r}>
            {Array.from({ length: row.count }).map((_, i) => {
              const x = row.startX + i * (row.seatW + row.gap);
              const rp = clamp01((seats - row.r * 0.12) * 1.6);
              const headR = 7 + row.r * 2.4;
              return (
                <g key={i} opacity={rp}>
                  <rect
                    x={x}
                    y={row.y}
                    width={row.seatW}
                    height={16 + row.r * 4}
                    rx={5}
                    fill={tone === 'ink' ? '#1A2731' : C.paperShade}
                    stroke={ink}
                    strokeOpacity={0.24}
                    strokeWidth={1.2}
                  />
                  <circle cx={x + row.seatW / 2} cy={row.y - headR * 0.8} r={headR} fill={ink} opacity={0.4} />
                </g>
              );
            })}
          </g>
        ))}
      </g>

      {/* speaker on stage */}
      <g opacity={clamp01((frame - 34) / 22)}>
        <SpeakerFigure x={vp.x + 20} y={392} scale={0.62} gesture={clamp01((frame - 46) / 40)} breath={Math.sin(frame / 34)} />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Channel seal                                                              */
/* ------------------------------------------------------------------------- */

export const SealMark: React.FC<{ size?: number; progress?: number; tone?: Tone; spin?: number }> = ({
  size = 240,
  progress = 1,
  tone = 'light',
  spin = 0,
}) => {
  const ink = inkOf(tone);
  const p = clamp01(progress);
  const r = size / 2;
  const ticks = 24;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <g transform={`rotate(${spin} ${r} ${r})`}>
        <circle cx={r} cy={r} r={r * 0.94} fill="none" stroke={ink} strokeOpacity={0.32} strokeWidth={1.6} {...dashProps(6.2 * r, p)} />
        {Array.from({ length: ticks }).map((_, i) => {
          const a = (i / ticks) * Math.PI * 2;
          const long = i % 6 === 0;
          const r1 = r * (long ? 0.8 : 0.86);
          const r2 = r * 0.92;
          const op = clamp01(p * 1.4 - i / ticks / 1.4);
          return (
            <line
              key={i}
              x1={r + Math.cos(a) * r1}
              y1={r + Math.sin(a) * r1}
              x2={r + Math.cos(a) * r2}
              y2={r + Math.sin(a) * r2}
              stroke={ink}
              strokeOpacity={0.45 * op}
              strokeWidth={long ? 2.4 : 1.4}
            />
          );
        })}
        <circle cx={r} cy={r} r={r * 0.66} fill="none" stroke={C.gold} strokeOpacity={0.75} strokeWidth={2.2} {...dashProps(4.2 * r, clamp01(p * 1.2 - 0.15))} />
      </g>
      <g opacity={clamp01(p * 1.3 - 0.3)}>
        <path
          d={`M${r} ${r - r * 0.42} L${r + r * 0.11} ${r - r * 0.1} L${r + r * 0.42} ${r} L${r + r * 0.11} ${r + r * 0.1} L${r} ${r + r * 0.42} L${r - r * 0.11} ${r + r * 0.1} L${r - r * 0.42} ${r} L${r - r * 0.11} ${r - r * 0.1} Z`}
          fill={C.gold}
          opacity={0.92}
          transform={`scale(${0.72 + 0.28 * clamp01(p * 1.6 - 0.4)}) translate(${(r * (1 - 0.72 - 0.28 * clamp01(p * 1.6 - 0.4))) / (0.72 + 0.28 * clamp01(p * 1.6 - 0.4))} ${(r * (1 - 0.72 - 0.28 * clamp01(p * 1.6 - 0.4))) / (0.72 + 0.28 * clamp01(p * 1.6 - 0.4))})`}
        />
        <circle cx={r} cy={r} r={r * 0.1} fill={tone === 'ink' ? C.ink : C.paper} />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Fingerprint — procedural ridge field revealed by a growing clip circle     */
/* ------------------------------------------------------------------------- */

/**
 * Fingerprint ridges. Every ridge shares one wobble field, so neighbours stay
 * nested instead of crossing; random dash gaps read as ridge endings.
 */
export const FingerprintDial: React.FC<{
  size?: number;
  tone?: Tone;
  accent?: string;
  ridges?: number;
  delay?: number;
}> = ({ size = 720, tone = 'light', accent = C.gold, ridges = 26, delay = 0 }) => {
  const frame = useCurrentFrame();
  const print = seg(frame, delay, 52, EASE.soft);
  const core = seg(frame, delay + 22, 30);
  const sweep = seg(frame, delay + 34, 46);
  const ink = inkOf(tone);
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.34;
  const spacing = maxR / (ridges + 2);

  const wobble = (th: number) =>
    spacing *
    0.32 *
    (Math.sin(3 * th + 0.9) * 0.62 + Math.sin(7 * th + 2.4) * 0.3 + Math.sin(11 * th + 5.1) * 0.16);

  const ridgePathFor = (idx: number) => {
    const base = spacing * (idx + 1);
    const lift = base * 0.34;
    const steps = 120;
    let d = '';
    for (let k = 0; k <= steps; k += 1) {
      const th = (k / steps) * Math.PI * 2;
      const r = base + wobble(th) * (0.5 + 0.5 * (base / maxR));
      const x = cx + Math.cos(th) * r * 0.96;
      const y = cy + Math.sin(th) * r * 1.24 - lift;
      d += `${k === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    return `${d}Z`;
  };

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id="fp-clip">
          <circle cx={cx} cy={cy} r={maxR * 1.16 * print} />
        </clipPath>
        <radialGradient id="fp-glow" cx="50%" cy="45%" r="58%">
          <stop offset="0%" stopColor={accent} stopOpacity={0.16} />
          <stop offset="100%" stopColor={accent} stopOpacity={0} />
        </radialGradient>
      </defs>

      <circle cx={cx} cy={cy} r={maxR * 1.2} fill="url(#fp-glow)" opacity={print} />

      <g clipPath="url(#fp-clip)">
        {Array.from({ length: ridges }).map((_, i) => {
          const len = 2 * Math.PI * spacing * (i + 1) * 1.1;
          const gap = 10 + rnd(i * 3.3) * 54;
          const weight = 0.34 + 0.42 * (i / ridges);
          return (
            <path
              key={i}
              d={ridgePathFor(i)}
              fill="none"
              stroke={ink}
              strokeOpacity={weight}
              strokeWidth={size * 0.0058}
              strokeLinecap="round"
              strokeDasharray={`${Math.max(20, len - gap)} ${gap}`}
              strokeDashoffset={rnd(i * 9.7) * len}
            />
          );
        })}
        {/* core whorl */}
        <g opacity={core}>
          {[0, 1, 2, 3].map((k) => (
            <ellipse
              key={k}
              cx={cx}
              cy={cy - spacing * (0.28 + k * 0.1)}
              rx={spacing * (1.2 - k * 0.24)}
              ry={spacing * (1.7 - k * 0.32)}
              fill="none"
              stroke={ink}
              strokeWidth={size * 0.0052}
              strokeOpacity={0.75}
            />
          ))}
          <circle cx={cx} cy={cy - spacing * 0.5} r={size * 0.005} fill={accent} />
        </g>
        {/* minutiae marks */}
        {Array.from({ length: 10 }).map((_, i) => {
          const a = rnd(i * 4.3) * Math.PI * 2;
          const r = maxR * (0.44 + rnd(i * 9.1) * 0.5);
          const vis = clamp01((print - 0.5) * 2.6);
          return (
            <circle
              key={i}
              cx={cx + Math.cos(a) * r * 1.03}
              cy={cy + Math.sin(a) * r * 1.16}
              r={size * 0.0068}
              fill={accent}
              opacity={vis * (0.4 + 0.5 * rnd(i))}
            />
          );
        })}
      </g>

      <circle
        cx={cx}
        cy={cy}
        r={maxR * 1.16}
        fill="none"
        stroke={ink}
        strokeOpacity={0.18}
        strokeWidth={1.4}
        {...dashProps(maxR * 7.4, print)}
      />

      {/* evidence sweep */}
      <g opacity={clamp01(sweep * 2) * (1 - clamp01((sweep - 0.88) * 8))}>
        <circle
          cx={cx + Math.cos(sweep * 4.6) * maxR * 0.5}
          cy={cy + Math.sin(sweep * 3.7) * maxR * 0.44}
          r={size * 0.115}
          fill="none"
          stroke={accent}
          strokeWidth={2.4}
          strokeOpacity={0.8}
        />
        <line
          x1={cx + Math.cos(sweep * 4.6) * maxR * 0.5 - size * 0.17}
          y1={cy + Math.sin(sweep * 3.7) * maxR * 0.44 + size * 0.16}
          x2={cx + Math.cos(sweep * 4.6) * maxR * 0.5 - size * 0.09}
          y2={cy + Math.sin(sweep * 3.7) * maxR * 0.44 + size * 0.23}
          stroke={accent}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

export const HandOutline: React.FC<{ width?: number; progress?: number; tone?: Tone; accent?: string }> = ({
  width = 520,
  progress = 1,
  tone = 'light',
  accent = C.gold,
}) => {
  const ink = inkOf(tone);
  const p = clamp01(progress);
  const path =
    'M150 300 C 128 268 120 232 122 196 L 122 150 C 122 138 134 130 144 130 C 154 130 164 138 164 150 L 164 196 L 168 176 L 168 118 C 168 106 178 98 188 98 C 198 98 208 106 208 118 L 208 178 L 212 172 L 212 126 C 212 114 222 106 232 106 C 242 106 252 114 252 126 L 252 180 L 256 186 L 256 152 C 256 140 266 132 276 132 C 286 132 296 140 296 152 L 296 236 C 296 300 268 344 226 356 C 190 366 166 348 150 300 Z';
  return (
    <svg width={width} height={width * 0.78} viewBox="0 0 420 380" style={{ overflow: 'visible' }}>
      <path d={path} fill="none" stroke={ink} strokeOpacity={0.55} strokeWidth={2.4} strokeLinejoin="round" {...dashProps(1500, p)} />
      <path d={path} fill={ink} fillOpacity={0.045 * p} />
      <g opacity={clamp01((p - 0.7) * 3.3)}>
        <circle cx={190} cy={112} r={40} fill="none" stroke={accent} strokeWidth={2.2} strokeDasharray="7 9" />
        <circle cx={190} cy={112} r={13} fill="none" stroke={accent} strokeWidth={2} />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Supernova core — where iron is forged                                      */
/* ------------------------------------------------------------------------- */

export const StarCore: React.FC<{ size?: number; tone?: Tone; delay?: number }> = ({ size = 760, tone = 'ink', delay = 0 }) => {
  const frame = useCurrentFrame();
  const ignite = seg(frame, delay, 40, EASE.soft);
  const rings = seg(frame, delay + 18, 62, EASE.out);
  const atom = seg(frame, delay + 34, 34);
  const ink = inkOf(tone);
  const s = size;
  const c = s / 2;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${s} ${s}`} style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id="star-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF4D8" stopOpacity={0.98} />
          <stop offset="42%" stopColor={C.goldLight} stopOpacity={0.72} />
          <stop offset="100%" stopColor={C.rust} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="star-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={C.gold} stopOpacity={0.3} />
          <stop offset="70%" stopColor={C.gold} stopOpacity={0.05} />
          <stop offset="100%" stopColor={C.gold} stopOpacity={0} />
        </radialGradient>
      </defs>

      <circle cx={c} cy={c} r={s * 0.46} fill="url(#star-halo)" opacity={ignite} />
      <circle cx={c} cy={c} r={s * 0.2 * (0.6 + 0.4 * ignite)} fill="url(#star-core)" />

      {/* plasma filaments */}
      <g opacity={0.85 * ignite}>
        {Array.from({ length: 7 }).map((_, i) => {
          const a = (i / 7) * Math.PI * 2 + 0.4;
          const r0 = s * 0.06;
          const r1 = s * (0.15 + 0.02 * rnd(i));
          const wob = 0.4 + rnd(i * 3.1) * 0.7;
          const x0 = c + Math.cos(a) * r0;
          const y0 = c + Math.sin(a) * r0;
          const x1 = c + Math.cos(a + wob) * r1;
          const y1 = c + Math.sin(a + wob) * r1;
          return (
            <path
              key={i}
              d={`M${x0} ${y0} C ${c + Math.cos(a + 0.7) * r1 * 0.9} ${c + Math.sin(a + 0.7) * r1 * 0.9}, ${x1} ${y1}, ${c + Math.cos(a + 0.2) * r1 * 1.15} ${c + Math.sin(a + 0.2) * r1 * 1.15}`}
              fill="none"
              stroke="#FFEFC6"
              strokeWidth={s * 0.006}
              strokeOpacity={0.5 + 0.4 * rnd(i * 2.2)}
              strokeLinecap="round"
            />
          );
        })}
      </g>

      {/* expanding shells */}
      {[0, 1, 2, 3].map((k) => {
        const rp = clamp01((rings - k * 0.14) * 1.5);
        if (rp <= 0) return null;
        return (
          <ellipse
            key={k}
            cx={c}
            cy={c}
            rx={s * (0.22 + k * 0.075) * rp}
            ry={s * (0.19 + k * 0.062) * rp}
            fill="none"
            stroke={k % 2 === 0 ? C.goldLight : '#FFEFC6'}
            strokeWidth={k === 0 ? 2.6 : 1.6}
            strokeOpacity={0.55 * (1 - k * 0.2) * (1 - rp * 0.25)}
            transform={`rotate(${-18 + k * 9} ${c} ${c})`}
          />
        );
      })}

      {/* iron nucleus + orbits */}
      <g opacity={atom}>
        <circle cx={c} cy={c} r={s * 0.028} fill={ink} />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return <circle key={i} cx={c + Math.cos(a) * s * 0.045} cy={c + Math.sin(a) * s * 0.045} r={s * 0.014} fill={C.gold} />;
        })}
        {[0, 60, 120].map((deg, i) => (
          <ellipse
            key={i}
            cx={c}
            cy={c}
            rx={s * 0.115}
            ry={s * 0.046}
            fill="none"
            stroke={ink}
            strokeOpacity={0.55}
            strokeWidth={1.3}
            transform={`rotate(${deg + frame * 0.35} ${c} ${c})`}
          />
        ))}
      </g>
    </svg>
  );
};

export const ElementCard: React.FC<{ tone?: Tone; delay?: number; width?: number }> = ({ tone = 'ink', delay = 0, width = 300 }) => {
  const frame = useCurrentFrame();
  const p = seg(frame, delay, 30);
  const q = seg(frame, delay + 12, 30);
  const ink = inkOf(tone);
  return (
    <svg width={width} height={width * 1.16} viewBox="0 0 300 348" style={{ overflow: 'visible' }}>
      <g opacity={p}>
        <rect x={1.5} y={1.5} width={297} height={345} rx={6} fill={tone === 'ink' ? 'rgba(244,236,224,0.04)' : 'rgba(255,253,246,0.6)'} stroke={ink} strokeOpacity={0.34} strokeWidth={2} />
        <text x={26} y={54} fontFamily={SANS} fontSize={26} fontWeight={700} fill={C.gold}>
          26
        </text>
        <text x={274} y={54} textAnchor="end" fontFamily={SANS} fontSize={20} fontWeight={600} fill={muteOf(tone)}>
          55,845
        </text>
        <text x={150} y={190} textAnchor="middle" fontFamily={SERIF} fontSize={126} fontWeight={700} fill={ink}>
          Fe
        </text>
        <text x={150} y={238} textAnchor="middle" fontFamily={SANS} fontSize={22} fontWeight={600} letterSpacing={3} fill={muteOf(tone)}>
          BESI
        </text>
      </g>
      <g opacity={q}>
        <line x1={26} y1={268} x2={274} y2={268} stroke={ink} strokeOpacity={0.24} strokeWidth={1.4} />
        <text x={150} y={306} textAnchor="middle" fontFamily={SANS} fontSize={21} fontWeight={700} letterSpacing={1.4} fill={C.gold}>
          dari inti bintang
        </text>
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Earth cross section                                                        */
/* ------------------------------------------------------------------------- */

export const EarthSection: React.FC<{ width?: number; tone?: Tone; delay?: number; showLabels?: boolean }> = ({
  width = 900,
  tone = 'ink',
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const p = seg(frame, delay, 46, EASE.soft);
  const ink = inkOf(tone);
  const cx = 450;
  const cy = 460;
  const layers = [
    { r: 380, fill: tone === 'ink' ? 'rgba(244,236,224,0.05)' : 'rgba(20,29,38,0.05)', label: 'kerak' },
    { r: 350, fill: tone === 'ink' ? 'rgba(244,236,224,0.07)' : 'rgba(20,29,38,0.08)', label: 'mantel' },
    { r: 230, fill: tone === 'ink' ? 'rgba(214,179,106,0.12)' : 'rgba(214,179,106,0.22)', label: 'mantel bawah' },
    { r: 130, fill: tone === 'ink' ? 'rgba(159,67,43,0.28)' : 'rgba(159,67,43,0.2)', label: 'inti luar' },
    { r: 74, fill: tone === 'ink' ? 'rgba(255,244,216,0.32)' : 'rgba(172,128,42,0.32)', label: 'inti dalam' },
  ];
  return (
    <svg width={width} height={width * 0.56} viewBox="0 0 900 504" style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id="earth-clip">
          <path d={`M${cx - 380} ${cy} A 380 380 0 0 1 ${cx + 380} ${cy} Z`} />
        </clipPath>
      </defs>
      {layers.map((l, i) => (
        <path
          key={i}
          d={`M${cx - l.r} ${cy} A ${l.r} ${l.r} 0 0 1 ${cx + l.r} ${cy} Z`}
          fill={l.fill}
          opacity={clamp01(p * 1.4 - i * 0.08)}
        />
      ))}
      <g opacity={p}>
        {layers.map((l, i) => (
          <path
            key={i}
            d={`M${cx - l.r} ${cy} A ${l.r} ${l.r} 0 0 1 ${cx + l.r} ${cy}`}
            fill="none"
            stroke={ink}
            strokeOpacity={0.3}
            strokeWidth={i === 0 ? 2.4 : 1.3}
            {...dashProps(Math.PI * l.r, clamp01(p * 1.3 - i * 0.06))}
          />
        ))}
        <line x1={cx - 380} y1={cy} x2={cx + 380} y2={cy} stroke={ink} strokeOpacity={0.22} strokeWidth={1.2} />
      </g>
      {/* descending meteor */}
      <g opacity={clamp01((frame - delay - 20) / 26)}>
        <line x1={cx + 250} y1={-40} x2={cx + 120} y2={cy - 300} stroke={C.gold} strokeWidth={2.6} strokeDasharray="16 10" strokeOpacity={0.8} />
        <circle cx={cx + 120} cy={cy - 300} r={7} fill={C.goldLight} />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Mountain and its root — the isostasy plate                                */
/* ------------------------------------------------------------------------- */

export const MountainPlate: React.FC<{
  tone?: Tone;
  delay?: number;
  showNumbers?: boolean;
  width?: number;
}> = ({ tone = 'light', delay = 0, showNumbers = true, width = 780 }) => {
  const frame = useCurrentFrame();
  const surface = seg(frame, delay, 40, EASE.soft);
  const root = seg(frame, delay + 14, 46, EASE.soft);
  const arrows = seg(frame, delay + 38, 32);
  const dims = seg(frame, delay + 50, 36);
  const ink = inkOf(tone);
  const mute = muteOf(tone);
  const crustY = 402;

  const mountainPath =
    'M 40 402 L 148 402 L 196 356 L 238 372 L 300 292 L 348 322 L 396 236 L 432 268 L 470 176 L 512 214 L 548 156 L 604 246 L 648 214 L 706 300 L 748 278 L 812 356 L 860 340 L 940 402';
  const rootPath =
    'M 214 402 C 250 470 272 566 304 646 C 340 736 396 806 472 826 C 550 806 600 736 634 646 C 666 566 690 470 724 402';

  return (
    <svg
      viewBox="0 60 980 780"
      width={width}
      height={width * (780 / 980)}
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id="mp-mantle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone === 'ink' ? 'rgba(214,179,106,0.16)' : 'rgba(159,67,43,0.1)'} />
          <stop offset="100%" stopColor={tone === 'ink' ? 'rgba(159,67,43,0.26)' : 'rgba(159,67,43,0.22)'} />
        </linearGradient>
        <Hatch id="mp-hatch" color={tone === 'ink' ? 'rgba(244,236,224,0.16)' : 'rgba(20,29,38,0.15)'} gap={12} width={1.1} angle={38} />
        <Hatch id="mp-hatch2" color={tone === 'ink' ? 'rgba(244,236,224,0.1)' : 'rgba(20,29,38,0.09)'} gap={16} width={1} angle={-32} />
        <clipPath id="mp-clip">
          <path d={`${mountainPath} Z`} />
        </clipPath>
      </defs>

      {/* mantle */}
      <rect x={0} y={crustY + 30} width={980} height={840 - crustY - 30} fill="url(#mp-mantle)" opacity={root} />
      <rect x={0} y={crustY + 30} width={980} height={840 - crustY - 30} fill="url(#mp-hatch2)" opacity={0.45 * root} />

      {/* crust band */}
      <rect x={0} y={crustY} width={980} height={30} fill={tone === 'ink' ? 'rgba(244,236,224,0.1)' : 'rgba(20,29,38,0.06)'} opacity={surface} />
      <rect x={0} y={crustY} width={980} height={30} fill="url(#mp-hatch)" opacity={0.5 * surface} />
      <line x1={0} y1={crustY} x2={980} y2={crustY} stroke={ink} strokeOpacity={0.5} strokeWidth={2} {...dashProps(980, surface)} />
      <line x1={0} y1={crustY + 30} x2={980} y2={crustY + 30} stroke={ink} strokeOpacity={0.24} strokeWidth={1.4} {...dashProps(980, root)} />

      {/* mountain body */}
      <path d={`${mountainPath} Z`} fill={tone === 'ink' ? 'rgba(244,236,224,0.12)' : 'rgba(255,253,246,0.55)'} opacity={surface} />
      <path d={mountainPath} fill="none" stroke={ink} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round" {...dashProps(2400, surface)} />

      {/* snow cap */}
      <path d="M 470 176 L 512 214 L 486 222 L 470 208 L 452 226 L 432 268 Z" fill={tone === 'ink' ? 'rgba(255,244,216,0.5)' : '#FFFDF6'} opacity={surface} stroke={ink} strokeOpacity={0.3} strokeWidth={1.2} />

      {/* contour hairlines */}
      <g opacity={0.28 * surface} clipPath="url(#mp-clip)">
        {[0, 1, 2, 3, 4].map((k) => (
          <path
            key={k}
            d={`M${176 + k * 12} 402 C ${300 + k * 6} ${352 - k * 34}, ${420 - k * 8} ${330 - k * 40}, ${470} ${186 + k * 40} C ${540 + k * 6} ${300 - k * 22}, ${700 - k * 10} ${350 - k * 18}, ${806 - k * 12} 402`}
            fill="none"
            stroke={ink}
            strokeWidth={1.1}
          />
        ))}
      </g>

      {/* root */}
      <path d={`${rootPath} Z`} fill={tone === 'ink' ? 'rgba(244,236,224,0.08)' : 'rgba(20,29,38,0.05)'} opacity={root} />
      <path d={`${rootPath} Z`} fill="url(#mp-hatch)" opacity={0.22 * root} />
      <path d={rootPath} fill="none" stroke={ink} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round" {...dashProps(1600, root)} />

      {/* isostasy arrows */}
      <g opacity={arrows}>
        <line x1={470} y1={150} x2={470} y2={98} stroke={C.rust} strokeWidth={3} strokeLinecap="round" />
        <path d="M458 110 L470 94 L482 110" fill="none" stroke={C.rust} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={470} y1={700} x2={470} y2={760} stroke={C.teal} strokeWidth={3} strokeLinecap="round" />
        <path d="M458 746 L470 762 L482 746" fill="none" stroke={C.teal} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={120} y1={crustY} x2={188} y2={crustY} stroke={C.rust} strokeWidth={2.4} strokeLinecap="round" />
        <path d="M174 394 L190 402 L174 410" fill="none" stroke={C.rust} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={944} y1={crustY} x2={876} y2={crustY} stroke={C.rust} strokeWidth={2.4} strokeLinecap="round" />
        <path d="M890 394 L874 402 L890 410" fill="none" stroke={C.rust} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* dimension lines */}
      {showNumbers ? (
        <g opacity={dims}>
          <g stroke={C.gold} strokeWidth={1.6} strokeOpacity={0.85}>
            <line x1={58} y1={crustY} x2={58} y2={176} />
            <line x1={46} y1={crustY} x2={70} y2={crustY} />
            <line x1={46} y1={176} x2={70} y2={176} />
            <line x1={104} y1={crustY} x2={104} y2={826} />
            <line x1={92} y1={826} x2={116} y2={826} />
            <line x1={92} y1={crustY} x2={116} y2={crustY} />
          </g>
          <text x={82} y={300} fontFamily={SANS} fontSize={26} fontWeight={700} fill={C.gold} textAnchor="middle">
            h
          </text>
          <text x={128} y={640} fontFamily={SANS} fontSize={26} fontWeight={700} fill={C.gold} textAnchor="middle">
            10h
          </text>
        </g>
      ) : null}

      {/* internal labels */}
      <g opacity={clamp01(surface * 1.2)}>
        <text x={196} y={782} fontFamily={SANS} fontSize={19} fontWeight={700} letterSpacing={2.4} fill={mute}>
          MANTEL
        </text>
      </g>
    </svg>
  );
};

export const TwoSeasPlate: React.FC<{ tone?: Tone; delay?: number; width?: number }> = ({
  tone = 'light',
  delay = 0,
  width = 900,
}) => {
  const frame = useCurrentFrame();
  const water = seg(frame, delay, 36, EASE.soft);
  const barrier = seg(frame, delay + 18, 36);
  const flows = seg(frame, delay + 34, 36);
  const ink = inkOf(tone);
  const mute = muteOf(tone);
  const surfaceY = 210;
  const split = 512;

  return (
    <svg
      viewBox="0 0 1040 640"
      width={width}
      height={width * (640 / 1040)}
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id="ts-left" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.tealLight} stopOpacity={0.3} />
          <stop offset="100%" stopColor={C.teal} stopOpacity={0.58} />
        </linearGradient>
        <linearGradient id="ts-right" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.tealLight} stopOpacity={0.14} />
          <stop offset="100%" stopColor={C.tealLight} stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id="ts-barrier" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={C.gold} stopOpacity={0} />
          <stop offset="42%" stopColor={C.gold} stopOpacity={0.26} />
          <stop offset="58%" stopColor={C.gold} stopOpacity={0.26} />
          <stop offset="100%" stopColor={C.gold} stopOpacity={0} />
        </linearGradient>
        <clipPath id="ts-left-clip">
          <rect x={0} y={surfaceY} width={split} height={820 - surfaceY} />
        </clipPath>
        <clipPath id="ts-right-clip">
          <rect x={split} y={surfaceY} width={1040 - split} height={820 - surfaceY} />
        </clipPath>
      </defs>

      <g opacity={water}>
        <rect x={0} y={surfaceY} width={split} height={820 - surfaceY} fill="url(#ts-left)" />
        <rect x={split} y={surfaceY} width={1040 - split} height={820 - surfaceY} fill="url(#ts-right)" />
      </g>

      {/* salinity: dense on the Mediterranean side, thin on the Atlantic side */}
      <g clipPath="url(#ts-left-clip)" opacity={water}>
        {Array.from({ length: 110 }).map((_, i) => {
          const x = rnd(i * 3.7) * split;
          const y = surfaceY + 22 + rnd(i * 8.3 + 1) * (820 - surfaceY - 30);
          const deep = (y - surfaceY) / (820 - surfaceY);
          return (
            <circle key={i} cx={x} cy={y} r={1.5 + deep * 1.7} fill="#FFF6DF" opacity={0.2 + 0.42 * rnd(i * 2.1)} />
          );
        })}
      </g>
      <g clipPath="url(#ts-right-clip)" opacity={water}>
        {Array.from({ length: 40 }).map((_, i) => {
          const x = split + rnd(i * 5.1) * (1040 - split);
          const y = surfaceY + 22 + rnd(i * 6.9 + 3) * (820 - surfaceY - 30);
          return <circle key={i} cx={x} cy={y} r={1.3} fill="#FFF6DF" opacity={0.16 + 0.2 * rnd(i * 1.7)} />;
        })}
      </g>

      {/* halocline */}
      <g opacity={barrier}>
        <path
          d={`M 0 470 C 120 458, 240 480, 360 468 C 430 461, 480 474, ${split} 466`}
          fill="none"
          stroke="#FFF6DF"
          strokeWidth={2.6}
          strokeOpacity={0.6}
          strokeDasharray="1 13"
          strokeLinecap="round"
        />
        <rect x={0} y={470} width={split} height={820 - 470} fill={C.ink} opacity={0.08} />
      </g>

      {/* barrier */}
      <g opacity={barrier}>
        <rect x={split - 44} y={surfaceY} width={88} height={820 - surfaceY} fill="url(#ts-barrier)" />
        {Array.from({ length: 15 }).map((_, i) => (
          <line
            key={i}
            x1={split}
            y1={surfaceY + 20 + i * 40}
            x2={split + (i % 2 === 0 ? 20 : -20)}
            y2={surfaceY + 20 + i * 40}
            stroke={C.gold}
            strokeWidth={1.8}
            strokeOpacity={0.45}
          />
        ))}
        <line x1={split} y1={surfaceY - 18} x2={split} y2={820} stroke={ink} strokeOpacity={0.34} strokeWidth={1.6} strokeDasharray="12 12" />
      </g>

      {/* surface */}
      <g opacity={water}>
        <WaveLine y={surfaceY} width={1040} amplitude={6} wavelength={110} phase={frame * 0.05} color="#FFF6DF" strokeWidth={2.4} opacity={0.6} />
        <WaveLine y={surfaceY + 12} width={1040} amplitude={4} wavelength={72} phase={frame * 0.05 + 2} color={ink} strokeWidth={1.5} opacity={0.22} />
        <line x1={0} y1={surfaceY} x2={1040} y2={surfaceY} stroke={ink} strokeOpacity={0.3} strokeWidth={1.4} />
      </g>

      {/* currents */}
      <g opacity={flows}>
        <path d="M 34 640 C 120 620, 220 660, 320 640" fill="none" stroke={C.teal} strokeWidth={2.6} strokeOpacity={0.6} strokeDasharray="12 9" />
        <path d="M 900 706 C 800 696, 700 736, 600 716" fill="none" stroke={C.tealLight} strokeWidth={2.4} strokeOpacity={0.55} strokeDasharray="10 8" />
      </g>

      {/* depth scale closes the cross section */}
      <g opacity={0.75 * water}>
        <line x1={0} y1={636} x2={1040} y2={636} stroke={ink} strokeOpacity={0.3} strokeWidth={1.4} />
        {[0, 1, 2, 3].map((k) => (
          <g key={k}>
            <line x1={split + 30} y1={surfaceY + 90 + k * 100} x2={split + 52} y2={surfaceY + 90 + k * 100} stroke={ink} strokeOpacity={0.3} strokeWidth={1.2} />
            <text x={split + 62} y={surfaceY + 96 + k * 100} fontFamily={SANS} fontSize={13} fontWeight={600} letterSpacing={1} fill={mute}>
              {k * 100} m
            </text>
          </g>
        ))}
      </g>

      {/* internal labels */}
      <g opacity={clamp01(water * 1.2)}>
        <text x={22} y={surfaceY + 76} fontFamily={SANS} fontSize={20} fontWeight={700} letterSpacing={2.6} fill={mute}>
          MEDITERANIA
        </text>
        <text x={22} y={surfaceY + 108} fontFamily={SANS} fontSize={18} fontWeight={500} letterSpacing={0.4} fill={C.gold}>
          lebih asin · 38,5 ‰
        </text>
        <text x={1018} y={surfaceY + 240} textAnchor="end" fontFamily={SANS} fontSize={20} fontWeight={700} letterSpacing={2.6} fill={mute}>
          ATLANTIK
        </text>
        <text x={1018} y={surfaceY + 272} textAnchor="end" fontFamily={SANS} fontSize={18} fontWeight={500} letterSpacing={0.4} fill={C.gold}>
          lebih ringan · 35 ‰
        </text>
        <text x={split + 106} y={452} fontFamily={SANS} fontSize={18} fontWeight={700} letterSpacing={2.4} fill={mute}>
          BATAS
        </text>
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Expanding universe — galaxies receding from the observer                   */
/* ------------------------------------------------------------------------- */

const galaxies = Array.from({ length: 44 }).map((_, i) => {
  const a = rnd(i * 3.77) * Math.PI * 2;
  const base = 54 + rnd(i * 7.13 + 2) * 380;
  return {
    a,
    base,
    size: 2.2 + rnd(i * 2.31 + 5) * 4.4,
    tilt: rnd(i * 5.19) * Math.PI,
  };
});

export const ExpandingUniverse: React.FC<{ tone?: Tone; delay?: number; size?: number }> = ({
  tone = 'ink',
  delay = 0,
  size = 980,
}) => {
  const frame = useCurrentFrame();
  const grid = seg(frame, delay, 34);
  const drift = seg(frame, delay + 10, 110, EASE.inOut);
  const rings = seg(frame, delay + 30, 50);
  const ink = inkOf(tone);
  const s = size;
  const c = s / 2;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${s} ${s}`} style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id="uni-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={C.goldLight} stopOpacity={0.34} />
          <stop offset="60%" stopColor={C.gold} stopOpacity={0.06} />
          <stop offset="100%" stopColor={C.gold} stopOpacity={0} />
        </radialGradient>
        <clipPath id="uni-clip">
          <circle cx={c} cy={c} r={s * 0.5} />
        </clipPath>
      </defs>

      <circle cx={c} cy={c} r={s * 0.5} fill="url(#uni-core)" opacity={grid} />

      {/* coordinate grid */}
      <g opacity={0.42 * grid}>
        {[0.16, 0.3, 0.44, 0.58].map((k, i) => (
          <circle key={i} cx={c} cy={c} r={s * k} fill="none" stroke={ink} strokeOpacity={0.28} strokeWidth={1.1} strokeDasharray="2 10" />
        ))}
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={c + Math.cos(a) * s * 0.08}
              y1={c + Math.sin(a) * s * 0.08}
              x2={c + Math.cos(a) * s * 0.52}
              y2={c + Math.sin(a) * s * 0.52}
              stroke={ink}
              strokeOpacity={0.14}
              strokeWidth={1}
            />
          );
        })}
      </g>

      {/* galaxies */}
      <g clipPath="url(#uni-clip)">
        {galaxies.map((g, i) => {
          const r = g.base * (0.62 + drift * 0.62);
          const x = c + Math.cos(g.a) * r;
          const y = c + Math.sin(g.a) * r;
          const appear = clamp01((drift - 0.02) * 6 + rnd(i) * 0.25);
          const stretch = 1 + drift * 0.35;
          return (
            <g key={i} opacity={appear}>
              <ellipse
                cx={x}
                cy={y}
                rx={g.size * 2.6 * stretch}
                ry={g.size * 1.5}
                transform={`rotate(${(g.tilt * 180) / Math.PI} ${x} ${y})`}
                fill={i % 7 === 0 ? C.goldLight : '#BFD4CF'}
                opacity={0.1}
              />
              <circle cx={x} cy={y} r={g.size} fill={i % 5 === 0 ? C.goldLight : '#FFF6DF'} opacity={0.9} />
              {g.size > 4.6 ? (
                <circle cx={x} cy={y} r={g.size * 2.1} fill="none" stroke={i % 5 === 0 ? C.goldLight : '#FFF6DF'} strokeWidth={1} opacity={0.28} />
              ) : null}
            </g>
          );
        })}
      </g>

      {/* receding markers */}
      <g opacity={rings}>
        {[0, 1, 2, 3, 4].map((k) => {
          const a = -0.5 + k * 0.72;
          const r0 = s * 0.24;
          const r1 = s * 0.3;
          return (
            <g key={k}>
              <line x1={c + Math.cos(a) * r0} y1={c + Math.sin(a) * r0} x2={c + Math.cos(a) * r1} y2={c + Math.sin(a) * r1} stroke={C.gold} strokeWidth={2} strokeOpacity={0.7} />
              <path
                d={`M${c + Math.cos(a) * r1 + 8} ${c + Math.sin(a) * r1 - 4} L${c + Math.cos(a) * r1} ${c + Math.sin(a) * r1} L${c + Math.cos(a) * r1 + 6} ${c + Math.sin(a) * r1 + 9}`}
                fill="none"
                stroke={C.gold}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity={0.7}
              />
            </g>
          );
        })}
      </g>

      {/* observer */}
      <g opacity={grid}>
        <circle cx={c} cy={c} r={7} fill={ink} />
        <circle cx={c} cy={c} r={17} fill="none" stroke={ink} strokeOpacity={0.5} strokeWidth={1.4} />
        <line x1={c - 28} y1={c} x2={c - 14} y2={c} stroke={ink} strokeOpacity={0.4} strokeWidth={1.4} />
        <line x1={c + 14} y1={c} x2={c + 28} y2={c} stroke={ink} strokeOpacity={0.4} strokeWidth={1.4} />
        <line x1={c} y1={c - 28} x2={c} y2={c - 14} stroke={ink} strokeOpacity={0.4} strokeWidth={1.4} />
        <line x1={c} y1={c + 14} x2={c} y2={c + 28} stroke={ink} strokeOpacity={0.4} strokeWidth={1.4} />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Water cycle                                                               */
/* ------------------------------------------------------------------------- */

export const WaterCyclePlate: React.FC<{ tone?: Tone; delay?: number; width?: number }> = ({
  tone = 'light',
  delay = 0,
  width = 780,
}) => {
  const frame = useCurrentFrame();
  const sea = seg(frame, delay, 30);
  const cloud = seg(frame, delay + 22, 30);
  const land = seg(frame, delay + 8, 34);
  const ink = inkOf(tone);
  const mute = muteOf(tone);
  const seaY = 620;

  const cloudCircles = [
    { x: 452, y: 268, r: 58 },
    { x: 522, y: 240, r: 74 },
    { x: 596, y: 264, r: 62 },
    { x: 656, y: 288, r: 44 },
    { x: 400, y: 292, r: 42 },
    { x: 496, y: 300, r: 54 },
    { x: 570, y: 300, r: 48 },
  ];

  const evaporating = Array.from({ length: 16 }).map((_, i) => {
    const x0 = 96 + rnd(i * 4.2) * 340;
    const sway = 34 + rnd(i * 7.7) * 62;
    return { x0, sway, phase: rnd(i * 2.9) * 60, speed: 62 + rnd(i * 5.3) * 26, key: i };
  });

  const raindrops = Array.from({ length: 34 }).map((_, i) => ({
    x: 392 + rnd(i * 3.3) * 300,
    phase: rnd(i * 1.7) * 60,
    speed: 42 + rnd(i * 4.9) * 26,
    len: 26 + rnd(i * 5.5) * 22,
    key: i,
  }));

  return (
    <svg
      viewBox="0 140 1080 780"
      width={width}
      height={width * (780 / 1080)}
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id="wc-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.tealLight} stopOpacity={0.42} />
          <stop offset="100%" stopColor={C.teal} stopOpacity={0.6} />
        </linearGradient>
        <linearGradient id="wc-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.goldLight} stopOpacity={0.92} />
          <stop offset="100%" stopColor={C.gold} stopOpacity={0.48} />
        </linearGradient>
      </defs>

      {/* land */}
      <g opacity={land}>
        <path
          d="M 520 620 C 640 604 700 556 790 500 C 860 456 950 458 1080 476 L 1080 960 L 520 960 Z"
          fill={tone === 'ink' ? 'rgba(244,236,224,0.05)' : 'rgba(159,67,43,0.08)'}
        />
        <path
          d="M 520 620 C 640 604 700 556 790 500 C 860 456 950 458 1080 476"
          fill="none"
          stroke={ink}
          strokeWidth={2.2}
          strokeOpacity={0.42}
          {...dashProps(760, land)}
        />
      </g>

      {/* mountains */}
      <g opacity={land}>
        <path
          d="M 690 578 L 776 402 L 838 494 L 892 432 L 984 578"
          fill="none"
          stroke={ink}
          strokeWidth={2.2}
          strokeOpacity={0.4}
          strokeLinejoin="round"
          {...dashProps(520, land)}
        />
        <path d="M 776 402 L 792 448 L 772 440 L 758 452 L 748 436 Z" fill={tone === 'ink' ? 'rgba(255,244,216,0.5)' : '#FFFDF6'} opacity={land} />
      </g>

      {/* sea */}
      <g opacity={sea}>
        <path d={`M 0 ${seaY} L 620 ${seaY} C 566 648 540 700 540 960 L 0 960 Z`} fill="url(#wc-sea)" />
        <WaveLine y={seaY} width={660} amplitude={7} wavelength={100} phase={frame * 0.04} color="#FFF6DF" strokeWidth={2.4} opacity={0.55} />
        <WaveLine y={seaY + 15} width={600} amplitude={5} wavelength={64} phase={frame * 0.04 + 1.4} color={ink} strokeWidth={1.5} opacity={0.2} />
      </g>

      {/* sun */}
      <g opacity={clamp01(land * 1.3)} transform="translate(936 250)">
        <circle r={50} fill="url(#wc-sun)" />
        <circle r={50} fill="none" stroke={C.gold} strokeWidth={2} strokeOpacity={0.7} />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2 + frame * 0.004;
          const r1 = 64;
          const r2 = 64 + 22 + Math.sin(frame * 0.05 + i) * 5;
          return (
            <line
              key={i}
              x1={Math.cos(a) * r1}
              y1={Math.sin(a) * r1}
              x2={Math.cos(a) * r2}
              y2={Math.sin(a) * r2}
              stroke={C.gold}
              strokeWidth={2.6}
              strokeOpacity={0.5}
              strokeLinecap="round"
            />
          );
        })}
      </g>

      {/* evaporation loop */}
      <g opacity={clamp01((frame - delay - 12) / 26)}>
        {evaporating.map((e) => {
          const p = ((frame - delay + e.phase) % e.speed) / e.speed;
          const x = e.x0 + Math.sin(p * 5.2 + e.key) * (e.sway * 0.5);
          const y = seaY - 8 - p * (seaY - 300);
          const op = Math.sin(Math.PI * Math.min(1, p * 1.12)) * 0.85;
          return (
            <g key={e.key} opacity={op}>
              <path
                d={`M ${e.x0} ${seaY - 6} C ${e.x0 + e.sway * 0.5} ${seaY - 120}, ${e.x0 - e.sway * 0.3} ${seaY - 220}, ${e.x0 + e.sway * 0.15} ${seaY - 310}`}
                fill="none"
                stroke={C.tealLight}
                strokeWidth={1.4}
                strokeOpacity={0.18}
                strokeDasharray="5 13"
              />
              <circle cx={x} cy={y} r={2.8 + rnd(e.key) * 1.8} fill={C.tealLight} />
            </g>
          );
        })}
      </g>

      {/* cloud */}
      <g opacity={cloud}>
        {cloudCircles.map((cc, i) => {
          const scale = 0.72 + 0.28 * clamp01((cloud - i * 0.05) * 1.6);
          return (
            <circle
              key={i}
              cx={cc.x}
              cy={cc.y + (1 - scale) * 18}
              r={cc.r * scale}
              fill={tone === 'ink' ? 'rgba(244,236,224,0.14)' : '#FFFDF6'}
              stroke={ink}
              strokeOpacity={0.28}
              strokeWidth={1.5}
            />
          );
        })}
        <path
          d="M 404 306 C 470 288 512 268 552 236 C 600 214 652 242 664 282 C 688 292 688 308 664 314 L 410 314 C 392 312 390 312 404 306 Z"
          fill={tone === 'ink' ? 'rgba(244,236,224,0.1)' : 'rgba(255,253,246,0.9)'}
        />
      </g>

      {/* rain loop */}
      <g opacity={clamp01((frame - delay - 34) / 26)}>
        {raindrops.map((d) => {
          const p = ((frame - delay + d.phase) % d.speed) / d.speed;
          const y0 = 322;
          const y = y0 + p * 268;
          const op = Math.sin(Math.PI * Math.min(1, p * 1.08)) * 0.5;
          return (
            <line
              key={d.key}
              x1={d.x}
              y1={y}
              x2={d.x - 5}
              y2={y + d.len}
              stroke={C.teal}
              strokeWidth={2.2}
              strokeOpacity={op}
              strokeLinecap="round"
            />
          );
        })}
      </g>

      {/* sprouts */}
      <g opacity={clamp01((frame - delay - 40) / 30)}>
        {[0, 1, 2].map((i) => {
          const bx = 792 + i * 92;
          const by = 638 + i * 40;
          const g = clamp01((frame - delay - 40 - i * 8) / 26);
          return (
            <g key={i} transform={`translate(${bx} ${by})`}>
              <line x1={0} y1={0} x2={0} y2={-42 * g} stroke={C.teal} strokeWidth={2.6} strokeLinecap="round" />
              <path d={`M 0 ${-30 * g} C -20 ${-36 * g}, -28 ${-50 * g}, -7 ${-56 * g}`} fill="none" stroke={C.teal} strokeWidth={2.6} strokeLinecap="round" opacity={g} />
              <path d={`M 0 ${-20 * g} C 20 ${-27 * g}, 27 ${-43 * g}, 7 ${-47 * g}`} fill="none" stroke={C.teal} strokeWidth={2.6} strokeLinecap="round" opacity={g} />
            </g>
          );
        })}
      </g>

      {/* internal labels */}
      <g opacity={clamp01(sea * 1.2)}>
        <text x={24} y={seaY - 22} fontFamily={SANS} fontSize={19} fontWeight={700} letterSpacing={2.6} fill={mute}>
          PENGUAPAN
        </text>
        <text x={430} y={212} fontFamily={SANS} fontSize={19} fontWeight={700} letterSpacing={2.6} fill={mute}>
          KONDENSASI
        </text>
        <text x={418} y={560} fontFamily={SANS} fontSize={19} fontWeight={700} letterSpacing={2.6} fill={mute}>
          PRESIPITASI
        </text>
        <text x={1056} y={760} textAnchor="end" fontFamily={SANS} fontSize={19} fontWeight={700} letterSpacing={2.6} fill={mute}>
          PENYERAPAN
        </text>
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Mini glyphs for the recap ledger                                          */
/* ------------------------------------------------------------------------- */

export type GlyphKind = 'finger' | 'iron' | 'mountain' | 'seas' | 'universe' | 'water';

export const MiniGlyph: React.FC<{ kind: GlyphKind; progress?: number; size?: number; tone?: Tone; accent?: string }> = ({
  kind,
  progress = 1,
  size = 64,
  tone = 'light',
  accent = C.gold,
}) => {
  const ink = inkOf(tone);
  const p = clamp01(progress);
  const common = { fill: 'none', stroke: ink, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{ overflow: 'visible' }}>
      <g opacity={p}>
        {kind === 'finger' ? (
          <g {...common} strokeOpacity={0.85}>
            <ellipse cx={32} cy={34} rx={19} ry={22} {...dashProps(140, p)} />
            <ellipse cx={32} cy={34} rx={13} ry={16} {...dashProps(100, p)} strokeOpacity={0.7} />
            <ellipse cx={32} cy={34} rx={7} ry={9} {...dashProps(56, p)} strokeOpacity={0.55} />
            <ellipse cx={32} cy={33} rx={2.4} ry={3.4} fill={accent} stroke="none" />
          </g>
        ) : null}
        {kind === 'iron' ? (
          <g>
            <rect x={14} y={14} width={36} height={36} rx={3} {...common} strokeOpacity={0.7} {...dashProps(150, p)} />
            <line x1={14} y1={26} x2={50} y2={26} stroke={ink} strokeOpacity={0.4} strokeWidth={1.2} />
            <circle cx={32} cy={39} r={4.4} fill={accent} stroke="none" />
            <circle cx={27} cy={34} r={2} fill={ink} stroke="none" opacity={0.6} />
            <circle cx={37} cy={34} r={2} fill={ink} stroke="none" opacity={0.6} />
          </g>
        ) : null}
        {kind === 'mountain' ? (
          <g>
            <path d="M 6 46 L 24 20 L 34 34 L 42 24 L 58 46 Z" {...common} strokeOpacity={0.85} {...dashProps(160, p)} />
            <path d="M 22 46 C 26 54 32 58 32 58 C 34 56 40 52 44 46" {...common} strokeOpacity={0.55} strokeWidth={1.8} />
            <line x1={4} y1={46} x2={60} y2={46} stroke={ink} strokeOpacity={0.35} strokeWidth={1.4} strokeDasharray="4 4" />
          </g>
        ) : null}
        {kind === 'seas' ? (
          <g>
            <path d="M 8 26 C 16 18, 24 34, 32 26 C 40 18, 48 34, 56 26" fill="none" stroke={ink} strokeOpacity={0.8} strokeWidth={2.2} strokeLinecap="round" />
            <path d="M 8 38 C 16 30, 24 46, 32 38 C 40 30, 48 46, 56 38" fill="none" stroke={accent} strokeOpacity={0.9} strokeWidth={2.2} strokeLinecap="round" />
            <line x1={32} y1={14} x2={32} y2={50} stroke={ink} strokeOpacity={0.3} strokeWidth={1.5} strokeDasharray="4 5" />
          </g>
        ) : null}
        {kind === 'universe' ? (
          <g>
            <circle cx={32} cy={32} r={4} fill={ink} stroke="none" />
            <circle cx={32} cy={32} r={12} {...common} strokeOpacity={0.5} strokeWidth={1.6} strokeDasharray="3 5" />
            <circle cx={32} cy={32} r={21} {...common} strokeOpacity={0.35} strokeWidth={1.4} strokeDasharray="3 7" />
            <circle cx={50} cy={22} r={3} fill={accent} stroke="none" />
            <circle cx={14} cy={41} r={2.4} fill={accent} stroke="none" opacity={0.8} />
          </g>
        ) : null}
        {kind === 'water' ? (
          <g>
            <path d="M 32 10 C 40 22 46 30 46 38 C 46 46 40 52 32 52 C 24 52 18 46 18 38 C 18 30 24 22 32 10 Z" {...common} strokeOpacity={0.85} {...dashProps(120, p)} />
            <path d="M 26 38 C 28 42 32 44 36 42" {...common} strokeWidth={1.8} strokeOpacity={0.55} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

/** Thin progress-free tick ruler used for chronologies (no progress bar semantics). */
export const EraRuler: React.FC<{
  width?: number;
  labels: string[];
  activeIndex: number;
  tone?: Tone;
  accent?: string;
}> = ({ width = 820, labels, activeIndex, tone = 'light', accent = C.gold }) => {
  const frame = useCurrentFrame();
  const ink = inkOf(tone);
  const step = width / (labels.length - 1);
  return (
    <svg width={width} height={86} viewBox={`0 0 ${width} 86`} style={{ overflow: 'visible' }}>
      <line x1={0} y1={30} x2={width} y2={30} stroke={ink} strokeOpacity={0.28} strokeWidth={1.6} />
      {labels.map((l, i) => {
        const active = i <= activeIndex;
        const pulse = active && i === activeIndex ? 1 : 0.75;
        return (
          <g key={l}>
            <line x1={i * step} y1={22} x2={i * step} y2={38} stroke={active ? accent : ink} strokeOpacity={active ? 1 : 0.3} strokeWidth={active ? 2.6 : 1.6} />
            {i === activeIndex ? <circle cx={i * step} cy={30} r={7} fill="none" stroke={accent} strokeWidth={2} opacity={pulse * (0.4 + 0.6 * Math.abs(Math.sin(frame / 26)))} /> : null}
            <text x={i * step} y={66} textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'} fontFamily={SANS} fontSize={20} fontWeight={active ? 700 : 500} fill={active ? accent : muteOf(tone)} letterSpacing={1.2}>
              {l}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Verse plate — the typographic anchor repeated in every fact scene          */
/* ------------------------------------------------------------------------- */

export const VersePlate: React.FC<{
  reference: string;
  quote: string;
  note?: string;
  delay?: number;
  tone?: Tone;
  width?: number;
  quoteSize?: number;
}> = ({ reference, quote, note, delay = 0, tone = 'light', width = 904, quoteSize = 42 }) => {
  const frame = useCurrentFrame();
  const p = seg(frame, delay, 30);
  const q = seg(frame, delay + 10, 34);
  const r = seg(frame, delay + 24, 30);
  const ink = inkOf(tone);
  const border = tone === 'ink' ? 'rgba(244,236,224,0.24)' : 'rgba(20,29,38,0.2)';
  return (
    <div
      style={{
        width,
        padding: '30px 38px 34px 42px',
        borderLeft: `5px solid ${C.gold}`,
        border: `1.4px solid ${border}`,
        borderLeftWidth: 5,
        borderLeftColor: C.gold,
        borderRadius: 4,
        backgroundColor: tone === 'ink' ? 'rgba(255,253,246,0.06)' : 'rgba(255,253,246,0.62)',
        opacity: p,
        transform: `translateY(${(1 - p) * 26}px)`,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', opacity: q }}>
        <span
          style={{
            fontFamily: SANS,
            fontSize: 21,
            fontWeight: 800,
            letterSpacing: 4.2,
            textTransform: 'uppercase',
            color: C.gold,
          }}
        >
          {reference}
        </span>
        <span
          style={{
            fontFamily: SERIF,
            fontSize: 62,
            lineHeight: 0.6,
            color: C.gold,
            opacity: 0.5,
          }}
        >
          ”
        </span>
      </div>
      <div
        style={{
          fontFamily: SERIF,
          fontSize: quoteSize,
          lineHeight: 1.22,
          letterSpacing: -0.6,
          fontWeight: 600,
          color: ink,
          marginTop: 14,
          opacity: q,
          transform: `translateY(${(1 - q) * 14}px)`,
        }}
      >
        {quote}
      </div>
      {note ? (
        <div
          style={{
            fontFamily: SANS,
            fontSize: 25,
            fontWeight: 500,
            lineHeight: 1.4,
            color: muteOf(tone),
            marginTop: 16,
            opacity: r,
          }}
        >
          {note}
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------------- */
/* Fact numeral — oversized serif ordinal, gold rule under it                 */
/* ------------------------------------------------------------------------- */

export const FactNumeral: React.FC<{
  value: string;
  label?: string;
  delay?: number;
  tone?: Tone;
  size?: number;
  accent?: string;
}> = ({ value, label, delay = 0, tone = 'light', size = 190, accent = C.gold }) => {
  const frame = useCurrentFrame();
  const p = seg(frame, delay, 32, EASE.soft);
  const q = seg(frame, delay + 12, 30);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24 }}>
      <div
        style={{
          fontFamily: SERIF,
          fontSize: size,
          fontWeight: 700,
          letterSpacing: -8,
          lineHeight: 0.82,
          color: inkOf(tone),
          opacity: p,
          transform: `translateY(${(1 - p) * 30}px)`,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </div>
      {label ? (
        <div style={{ paddingBottom: size * 0.14, opacity: q }}>
          <div style={{ width: 46, height: 3, backgroundColor: accent, marginBottom: 12 }} />
          <div
            style={{
              fontFamily: SANS,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 3.4,
              textTransform: 'uppercase',
              color: muteOf(tone),
            }}
          >
            {label}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------------- */
/* Annotation — leader line plus label, for technical diagrams               */
/* ------------------------------------------------------------------------- */

export const Callout: React.FC<{
  x: number;
  y: number;
  tx: number;
  ty: number;
  label: string;
  sub?: string;
  delay?: number;
  progress: number;
  tone?: Tone;
  accent?: string;
  align?: 'left' | 'right';
  size?: number;
}> = ({ x, y, tx, ty, label, sub, progress, tone = 'light', accent = C.gold, align = 'left', size = 25 }) => {
  const p = clamp01(progress);
  const ink = inkOf(tone);
  const midX = align === 'left' ? tx - 26 : tx + 26;
  return (
    <g opacity={clamp01(p * 1.6)}>
      <path
        d={`M ${x} ${y} L ${midX} ${ty} L ${tx} ${ty}`}
        fill="none"
        stroke={accent}
        strokeWidth={1.8}
        strokeOpacity={0.8}
        strokeDasharray="200"
        strokeDashoffset={200 * (1 - p)}
      />
      <circle cx={x} cy={y} r={5.2} fill={accent} opacity={clamp01(p * 2 - 0.4)} />
      <circle cx={x} cy={y} r={11} fill="none" stroke={accent} strokeWidth={1.2} opacity={0.4 * clamp01(p * 2 - 0.4)} />
      <text
        x={align === 'left' ? tx + 2 : tx - 2}
        y={ty - 10}
        textAnchor={align === 'left' ? 'start' : 'end'}
        fontFamily={SANS}
        fontSize={size}
        fontWeight={700}
        letterSpacing={1.4}
        fill={ink}
        opacity={clamp01(p * 2 - 0.6)}
      >
        {label}
      </text>
      {sub ? (
        <text
          x={align === 'left' ? tx + 2 : tx - 2}
          y={ty + 24}
          textAnchor={align === 'left' ? 'start' : 'end'}
          fontFamily={SANS}
          fontSize={size * 0.76}
          fontWeight={500}
          letterSpacing={0.6}
          fill={muteOf(tone)}
          opacity={clamp01(p * 2 - 0.8)}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
};

/* ------------------------------------------------------------------------- */
/* Chronology row — revelation date against discovery date                   */
/* ------------------------------------------------------------------------- */

export const ChronologyRow: React.FC<{
  items: { year: string; label: string; accent?: boolean }[];
  activeIndex: number;
  delay?: number;
  tone?: Tone;
  width?: number;
}> = ({ items, activeIndex, delay = 0, tone = 'light', width = 904 }) => {
  const frame = useCurrentFrame();
  const p = seg(frame, delay, 30);
  const ink = inkOf(tone);
  return (
    <div style={{ width, opacity: p }}>
      <div style={{ position: 'relative', height: 2, backgroundColor: tone === 'ink' ? 'rgba(244,236,224,0.22)' : C.inkLine }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: `${(activeIndex / Math.max(1, items.length - 1)) * 100}%`,
            backgroundColor: C.gold,
          }}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 0 }}>
        {items.map((it, i) => {
          const on = i <= activeIndex;
          return (
            <div key={it.year} style={{ display: 'flex', flexDirection: 'column', alignItems: i === 0 ? 'flex-start' : i === items.length - 1 ? 'flex-end' : 'center', width: 1, position: 'relative' }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 14,
                  marginTop: -8,
                  backgroundColor: on ? C.gold : tone === 'ink' ? 'rgba(244,236,224,0.3)' : 'rgba(20,29,38,0.25)',
                  border: `3px solid ${tone === 'ink' ? '#101A24' : C.paper}`,
                  boxSizing: 'content-box',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: 26,
                  width: 240,
                  textAlign: i === 0 ? 'left' : i === items.length - 1 ? 'right' : 'center',
                  left: i === 0 ? 0 : i === items.length - 1 ? 'auto' : '50%',
                  right: i === items.length - 1 ? 0 : 'auto',
                  transform: i === 0 || i === items.length - 1 ? 'none' : 'translateX(-50%)',
                }}
              >
                <div
                  style={{
                    fontFamily: SERIF,
                    fontSize: 40,
                    fontWeight: 700,
                    letterSpacing: -1,
                    color: on ? ink : muteOf(tone),
                  }}
                >
                  {it.year}
                </div>
                <div
                  style={{
                    fontFamily: SANS,
                    fontSize: 19,
                    fontWeight: 600,
                    letterSpacing: 1.6,
                    textTransform: 'uppercase',
                    color: on ? C.gold : muteOf(tone),
                    marginTop: 4,
                    lineHeight: 1.25,
                  }}
                >
                  {it.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ height: 92 }} />
    </div>
  );
};

/* ------------------------------------------------------------------------- */
/* Paper stamp — a stamped verdict, rotated, letterpress feel                 */
/* ------------------------------------------------------------------------- */

export const PaperStamp: React.FC<{
  text: string;
  delay?: number;
  progress?: number;
  color?: string;
  rotate?: number;
  width?: number;
}> = ({ text, delay = 0, progress = 1, color = C.rust, rotate = -7, width = 330 }) => {
  const frame = useCurrentFrame();
  const p = progress === 1 ? seg(frame, delay, 22, EASE.soft) : progress;
  const scale = 1.14 - 0.14 * p;
  return (
    <div
      style={{
        transform: `rotate(${rotate}deg) scale(${scale})`,
        opacity: p,
        border: `3px solid ${color}`,
        borderRadius: 6,
        padding: '12px 22px',
        color,
        fontFamily: SANS,
        fontSize: 24,
        fontWeight: 800,
        letterSpacing: 5,
        textTransform: 'uppercase',
        width,
        textAlign: 'center',
        boxSizing: 'border-box',
        backgroundColor: 'rgba(255,253,246,0.24)',
      }}
    >
      {text}
    </div>
  );
};

/* ------------------------------------------------------------------------- */
/* Margin note — small technical annotation outside the art plate             */
/* ------------------------------------------------------------------------- */

export const MarginNote: React.FC<{
  children: React.ReactNode;
  delay?: number;
  tone?: Tone;
  accent?: string;
  width?: number;
}> = ({ children, delay = 0, tone = 'light', accent = C.gold, width = 320 }) => {
  const frame = useCurrentFrame();
  const p = seg(frame, delay, 28);
  return (
    <div
      style={{
        width,
        paddingLeft: 18,
        borderLeft: `2.4px solid ${accent}`,
        opacity: p,
        transform: `translateX(${(1 - p) * -14}px)`,
        fontFamily: SANS,
        fontSize: 22,
        fontWeight: 500,
        lineHeight: 1.42,
        color: muteOf(tone),
      }}
    >
      {children}
    </div>
  );
};

import React, { useId, useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SANS, SERIF } from '../fonts';
import { clamp01, seeded, smooth } from './motion';

/* ------------------------------------------------------------------------- */
/* Design tokens — one editorial plate system for all nine shots               */
/* ------------------------------------------------------------------------- */

export const T = {
  bgTop: '#0E1520',
  bgBase: '#080C12',
  ink: '#ECEFF2',
  slate: '#8090A2',
  slateDim: '#5F6E7E',
  amber: '#ECA43E',
  amberHot: '#F5BA5A',
  coral: '#D95C3A',
  water: ['#0B1A2B', '#143A52', '#1F5D78', '#2F7E91'] as const,
  parchment: '#E7DFCE',
  parchmentInk: '#1B1F24',
  hair: 'rgba(200,220,240,0.045)',
} as const;

/** Stage geometry, in frame pixels, shared by every scene. */
export const G = {
  side: 68,
  headerTop: 156,
  heroTop: 188,
  captionBottom: 350,
  stageTop: 500,
  stageBottom: 1300,
} as const;

/* ------------------------------------------------------------------------- */
/* Plate: matte canvas, drafting grid, corner ticks, scale metadata            */
/* ------------------------------------------------------------------------- */

const METRES = ['1080 × 1920', '60 FPS', 'BT.709'];

export const Plate: React.FC<{ grid?: boolean; seed?: number; tint?: string }> = ({
  grid = true,
  seed = 1,
  tint,
}) => {
  const lines = useMemo(() => {
    const v: number[] = [];
    const h: number[] = [];
    for (let x = 90; x < 1080; x += 90) v.push(x);
    for (let y = 90; y < 1920; y += 90) h.push(y);
    return { v, h };
  }, []);
  const rnd = useMemo(() => seeded(seed), [seed]);
  const specks = useMemo(
    () =>
      Array.from({ length: 46 }, () => ({
        x: rnd() * 1080,
        y: rnd() * 1920,
        r: 0.5 + rnd() * 0.9,
        o: 0.06 + rnd() * 0.1,
      })),
    [rnd],
  );

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill
        style={{
          background: tint
            ? `radial-gradient(120% 88% at 50% 26%, ${tint} 0%, ${T.bgTop} 46%, ${T.bgBase} 100%)`
            : `radial-gradient(120% 88% at 50% 26%, ${T.bgTop} 0%, ${T.bgBase} 64%, #05080D 100%)`,
        }}
      />
      {grid ? (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <g stroke={T.hair} strokeWidth={1}>
            {lines.v.map((x) => (
              <line key={`v${x}`} x1={x} y1={0} x2={x} y2={1920} />
            ))}
            {lines.h.map((y) => (
              <line key={`h${y}`} x1={0} y1={y} x2={1080} y2={y} />
            ))}
          </g>
          {/* corner brackets of the drawing sheet */}
          <g stroke="rgba(200,220,240,0.16)" strokeWidth={1.6} fill="none">
            {[
              [34, 34, 1, 1],
              [1046, 34, -1, 1],
              [34, 1886, 1, -1],
              [1046, 1886, -1, -1],
            ].map(([x, y, sx, sy], i) => (
              <path key={i} d={`M ${x} ${y + sy * 26} L ${x} ${y} L ${x + sx * 26} ${y}`} />
            ))}
          </g>
          {/* margin ticks every 90 px along the sheet edge */}
          <g stroke="rgba(200,220,240,0.13)" strokeWidth={1}>
            {lines.h.map((y) => (
              <line key={`t${y}`} x1={26} y1={y} x2={44} y2={y} />
            ))}
          </g>
          <g fill="rgba(128,144,162,0.42)" fontSize={13} fontFamily={SANS} letterSpacing={2.4}>
            {METRES.map((m, i) => (
              <text key={m} x={40} y={1690 + i * 18}>
                {m}
              </text>
            ))}
            <text x={1040} y={1757} textAnchor="end">
              PLATE {String(seed).padStart(2, '0')}
            </text>
          </g>
          <g fill="#E7EEF6">
            {specks.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
            ))}
          </g>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------- */
/* Header: tracked eyebrow, giant hero display with roll-up, micro subtitle    */
/* ------------------------------------------------------------------------- */

const RollChar: React.FC<{ ch: string; p: number; size: number; weight: number; color: string; delay: number }> = ({
  ch,
  p,
  size,
  weight,
  color,
  delay,
}) => {
  const local = clamp01((p - delay) / Math.max(0.08, 1 - delay));
  const e = smooth(local);
  const isDigit = /\d/.test(ch);
  const shift = (1 - e) * size * (isDigit ? 1.05 : 0.7);
  return (
    <span
      style={{
        display: 'inline-block',
        overflow: 'hidden',
        height: size * 1.06,
        verticalAlign: 'top',
        width: ch === ' ' ? size * 0.34 : 'auto',
      }}
    >
      <span
        style={{
          display: 'inline-block',
          transform: `translateY(${shift}px)`,
          opacity: 0.15 + 0.85 * e,
          color,
          fontSize: size,
          fontWeight: weight,
          lineHeight: 1.06,
          letterSpacing: '-0.02em',
        }}
      >
        {ch === ' ' ? '\u00a0' : ch}
      </span>
    </span>
  );
};

export const Header: React.FC<{
  eyebrow: string;
  hero: string;
  sub?: string;
  at?: number;
  size?: number;
  tone?: string;
  align?: 'left' | 'center';
}> = ({ eyebrow, hero, sub, at = 0, size = 96, tone = T.ink, align = 'left' }) => {
  const frame = useCurrentFrame();
  const t = smooth(clamp01((frame - at) / 30));
  const tRule = smooth(clamp01((frame - at - 10) / 34));
  const chars = Array.from(hero);
  return (
    <div
      style={{
        position: 'absolute',
        top: G.headerTop,
        left: align === 'left' ? G.side : 0,
        right: align === 'left' ? 120 : 0,
        textAlign: align,
        pointerEvents: 'none',
        fontFamily: SANS,
      }}
    >
      <div
        style={{
          fontSize: 19,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: T.slate,
          opacity: t * 0.95,
          fontWeight: 500,
          whiteSpace: 'nowrap',
        }}
      >
        {eyebrow}
      </div>
      <div
        style={{
          marginTop: 12,
          color: tone,
          fontVariantNumeric: 'tabular-nums',
          whiteSpace: 'nowrap',
          textShadow: '0 2px 24px rgba(0,0,0,0.55)',
        }}
      >
        {chars.map((ch, i) => (
          <RollChar
            key={`${ch}-${i}`}
            ch={ch}
            p={t}
            size={size}
            weight={700}
            color={tone}
            delay={Math.min(0.42, i * 0.055)}
          />
        ))}
      </div>
      <div
        style={{
          marginTop: 10,
          height: 1,
          width: tRule * 420,
          background: `linear-gradient(to right, rgba(236,239,242,${0.5 * tRule}), rgba(236,239,242,0))`,
        }}
      />
      {sub ? (
        <div
          style={{
            marginTop: 12,
            fontSize: 21,
            letterSpacing: '0.02em',
            color: '#9AA8B8',
            opacity: smooth(clamp01((frame - at - 18) / 30)) * 0.95,
            whiteSpace: 'nowrap',
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------------- */
/* Technical annotation: 45° elbow leader with dot marker and label pill       */
/* ------------------------------------------------------------------------- */

export const Leader: React.FC<{
  at: [number, number];
  dx: number;
  dy: number;
  label: string;
  tone?: string;
  at_frame?: number;
  side?: 'left' | 'right';
  sub?: string;
}> = ({ at, dx, dy, label, tone = T.amberHot, at_frame = 0, side = 'right', sub }) => {
  const frame = useCurrentFrame();
  const p = smooth(clamp01((frame - at_frame) / 26));
  if (p <= 0.001) return null;
  const [x, y] = at;
  const ex = x + dx;
  const ey = y - Math.abs(dy);
  const wing = side === 'right' ? 1 : -1;
  const lx = ex + wing * 74;
  const seg1 = Math.min(p * 2, 1);
  const seg2 = clamp01(p * 2 - 1);
  return (
    <g opacity={1}>
      <circle cx={x} cy={y} r={3.6} fill={tone} opacity={p} />
      <circle cx={x} cy={y} r={7.4} fill="none" stroke={tone} strokeWidth={1.1} opacity={0.5 * p} />
      <line
        x1={x}
        y1={y}
        x2={x + (ex - x) * seg1}
        y2={y + (ey - y) * seg1}
        stroke={tone}
        strokeWidth={1.5}
        opacity={0.9}
      />
      <line
        x1={ex}
        y1={ey}
        x2={ex + (lx - ex) * seg2}
        y2={ey}
        stroke={tone}
        strokeWidth={1.5}
        opacity={0.9}
      />
      <g opacity={smooth(clamp01((p - 0.55) / 0.45))}>
        <rect
          x={side === 'right' ? lx + 6 : lx - 6 - Math.max(label.length * 11.4, 84)}
          y={ey - 15}
          width={Math.max(label.length * 11.4, 84)}
          height={sub ? 38 : 29}
          rx={3}
          fill="rgba(6,10,16,0.86)"
          stroke="rgba(236,239,242,0.14)"
        />
        <text
          x={side === 'right' ? lx + 14 : lx - 14}
          y={ey + 0.5}
          textAnchor={side === 'right' ? 'start' : 'end'}
          fill={T.ink}
          fontFamily={SANS}
          fontSize={15.5}
          fontWeight={600}
          letterSpacing={1.9}
        >
          {label.toUpperCase()}
        </text>
        {sub ? (
          <text
            x={side === 'right' ? lx + 14 : lx - 14}
            y={ey + 17}
            textAnchor={side === 'right' ? 'start' : 'end'}
            fill={T.slate}
            fontFamily={SANS}
            fontSize={12.5}
            letterSpacing={1.1}
          >
            {sub}
          </text>
        ) : null}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------------- */
/* Loupe: circular optical inset with brass bezel and crosshair                */
/* ------------------------------------------------------------------------- */

export const LoupeBezel: React.FC<{ x: number; y: number; r: number; at?: number; tint?: string }> = ({
  x,
  y,
  r,
  at = 0,
  tint = T.amberHot,
}) => {
  const frame = useCurrentFrame();
  const p = smooth(clamp01((frame - at) / 26));
  if (p <= 0.001) return null;
  const rr = r * (0.86 + 0.14 * p);
  return (
    <g opacity={p}>
      <circle cx={x} cy={y} r={rr + 9} fill="none" stroke="rgba(12,17,24,0.7)" strokeWidth={9} />
      <circle cx={x} cy={y} r={rr} fill="none" stroke={tint} strokeWidth={2.2} opacity={0.9} />
      <circle cx={x} cy={y} r={rr - 5} fill="none" stroke="rgba(236,239,242,0.35)" strokeWidth={1} />
      <g stroke={tint} strokeWidth={1} opacity={0.5}>
        <line x1={x - rr * 0.16} y1={y} x2={x + rr * 0.16} y2={y} />
        <line x1={x} y1={y - rr * 0.16} x2={x} y2={y + rr * 0.16} />
      </g>
      <text
        x={x + rr * 0.72}
        y={y + rr * 0.82}
        fill={tint}
        fontFamily={SANS}
        fontSize={13}
        letterSpacing={1.6}
        textAnchor="middle"
      >
        5×
      </text>
    </g>
  );
};

/* ------------------------------------------------------------------------- */
/* Small parts: pills, hairline chips, parchment archival insert              */
/* ------------------------------------------------------------------------- */

export const Chip: React.FC<{
  x: number;
  y: number;
  label: string;
  value: string;
  tone?: string;
  at?: number;
  align?: 'left' | 'right';
}> = ({ x, y, label, value, tone = T.slate, at = 0, align = 'left' }) => {
  const frame = useCurrentFrame();
  const p = smooth(clamp01((frame - at) / 22));
  if (p <= 0.001) return null;
  return (
    <g opacity={p} transform={`translate(${x} ${y})`}>
      <line x1={0} y1={-12} x2={align === 'left' ? 22 : -22} y2={-12} stroke={tone} strokeWidth={1.4} opacity={0.8} />
      <text
        x={0}
        y={4}
        fill={T.ink}
        fontFamily={SANS}
        fontSize={22}
        fontWeight={600}
        letterSpacing={1.4}
        textAnchor={align === 'left' ? 'start' : 'end'}
      >
        {value}
      </text>
      <text
        x={0}
        y={24}
        fill={tone}
        fontFamily={SANS}
        fontSize={13}
        letterSpacing={2.2}
        textAnchor={align === 'left' ? 'start' : 'end'}
      >
        {label.toUpperCase()}
      </text>
    </g>
  );
};

export const Parchment: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at?: number;
  children?: React.ReactNode;
  skew?: number;
}> = ({ x, y, w, h, at = 0, children, skew = 0 }) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/[:]/g, '');
  const p = smooth(clamp01((frame - at) / 26));
  if (p <= 0.001) return null;
  return (
    <g opacity={p} transform={`translate(${x} ${y + (1 - p) * 14}) rotate(${skew})`}>
      <defs>
        <linearGradient id={`pg${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F0E9DA" />
          <stop offset="58%" stopColor={T.parchment} />
          <stop offset="100%" stopColor="#D8CDB6" />
        </linearGradient>
      </defs>
      <rect x={2} y={4} width={w} height={h} rx={4} fill="rgba(0,0,0,0.65)" opacity={0.5} />
      <rect width={w} height={h} rx={4} fill={`url(#pg${uid})`} />
      <rect x={0.5} y={0.5} width={w - 1} height={h - 1} rx={4} fill="none" stroke="rgba(27,31,36,0.28)" />
      {/* ruled paper lines */}
      <g stroke="rgba(27,31,36,0.13)" strokeWidth={1}>
        {Array.from({ length: Math.floor((h - 34) / 22) }, (_, i) => (
          <line key={i} x1={14} y1={26 + i * 22} x2={w - 14} y2={26 + i * 22} />
        ))}
      </g>
      <g stroke="rgba(27,31,36,0.22)" strokeWidth={1}>
        <line x1={14} y1={18} x2={w - 14} y2={18} />
        <line x1={14} y1={h - 12} x2={w - 14} y2={h - 12} />
      </g>
      <g transform="translate(16 0)">{children}</g>
    </g>
  );
};

export const ParchmentInk: React.FC<{
  x?: number;
  y: number;
  text: string;
  size?: number;
  weight?: number;
  tracking?: number;
  tone?: string;
  serif?: boolean;
}> = ({ x = 0, y, text, size = 20, weight = 600, tracking = 0, tone = T.parchmentInk, serif }) => (
  <text
    x={x}
    y={y}
    fill={tone}
    fontFamily={serif ? SERIF : SANS}
    fontSize={size}
    fontWeight={weight}
    letterSpacing={tracking}
  >
    {text}
  </text>
);

/* ------------------------------------------------------------------------- */
/* Ruler: metric altitude / scale strip with sparkline ticks                   */
/* ------------------------------------------------------------------------- */

export const TickRuler: React.FC<{
  x: number;
  y: number;
  h: number;
  top: string;
  bottom: string;
  steps?: number;
}> = ({ x, y, h, top, bottom, steps = 8 }) => {
  const frame = useCurrentFrame();
  const p = smooth(clamp01(frame / 34));
  return (
    <g opacity={0.9 * p}>
      <line x1={x} y1={y} x2={x} y2={y + h * p} stroke="rgba(200,220,240,0.34)" strokeWidth={1.3} />
      {Array.from({ length: steps + 1 }, (_, i) => {
        const yy = y + (h * i) / steps;
        const major = i % 2 === 0;
        return (
          <g key={i}>
            <line
              x1={x}
              y1={yy}
              x2={x + (major ? 12 : 6)}
              y2={yy}
              stroke="rgba(200,220,240,0.4)"
              strokeWidth={1.1}
            />
            {major ? (
              <text x={x + 18} y={yy + 4} fill="rgba(128,144,162,0.72)" fontFamily={SANS} fontSize={12} letterSpacing={1.2}>
                {i === 0 ? top : i === steps ? bottom : ''}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

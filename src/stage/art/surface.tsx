import React, { useId } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp01, mix, smooth } from '../motion';

/**
 * Surface — the shared look of the film, drawn entirely in SVG.
 *
 * Every scene inherits three passes from here: a warp filter that softens
 * vector edges into painted ones, an ambient-occlusion filter for creases, and
 * a grain plate. Nothing here is a picture: these are the brushes.
 */

export const PALETTE = {
  night: '#06090F',
  navyDeep: '#0A1220',
  navy: '#101B2E',
  slate: '#22314A',
  amber: '#F2B368',
  amberHot: '#FFD9A0',
  amberDeep: '#C9762F',
  ember: '#E2703A',
  ivory: '#F7EDD9',
  jade: '#5FBFAE',
  turquoise: '#3E9FB4',
  indigo: '#1D2B4E',
  rose: '#C9748A',
};

/** Named filters and gradients that every scene can reference. */
export const ArtDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
    <defs>
      {/* painterly edge: turbulence displaces the silhouette by a few px */}
      <filter id="paint" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.013 0.017" numOctaves={3} seed={7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={7} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="paintSoft" x="-14%" y="-14%" width="128%" height="128%">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.008" numOctaves={3} seed={11} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={22} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* small-scale warp for ridges, folds and water */}
      <filter id="paintFine" x="-6%" y="-6%" width="112%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.05 0.06" numOctaves={2} seed={3} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={2.6} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* ambient occlusion: darken the inside edge of a shape */}
      <filter id="ao" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b" />
        <feComposite in="b" in2="SourceAlpha" operator="out" result="ring" />
        <feColorMatrix in="ring" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" result="shade" />
        <feComposite in="SourceGraphic" in2="shade" operator="over" />
      </filter>
      <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="10" />
      </filter>
      <filter id="bloomSoft" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="26" />
      </filter>
      <filter id="bloomTight" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      {/* heat shimmer for the desert and the mantle */}
      <filter id="shimmer" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.03" numOctaves={2} seed={5} result="n">
          <animate attributeName="baseFrequency" dur="14s" values="0.008 0.03;0.011 0.036;0.008 0.03" repeatCount="indefinite" />
        </feTurbulence>
        <feDisplacementMap in="SourceGraphic" in2="n" scale={9} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* paper/watercolour tooth, reused by every large fill */}
      <filter id="tooth" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={17} result="t" />
        <feColorMatrix in="t" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.32 0" result="g" />
        <feBlend in="SourceGraphic" in2="g" mode="overlay" />
      </filter>
    </defs>
  </svg>
);

/**
 * Film grain. Static turbulence hashed over the frame and blended in soft-light;
 * two plates offset from each other drift at different rates so the grain
 * breathes instead of crawling.
 */
export const Grain: React.FC<{ amount?: number }> = ({ amount = 0.055 }) => {
  const id = useId().replace(/[:]/g, '');
  const frame = useCurrentFrame();
  const a = 3 + (frame % 97) * 0.4;
  const b = 11 + (frame % 89) * 0.3;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: amount, mixBlendMode: 'overlay' }}>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <defs>
          <filter id={`g${id}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves={3} seed={13} result="n" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.55  0 0 0 0 0.55  0 0 0 0 0.55  0 0 0 1.1 -0.28"
            />
          </filter>
          <filter id={`h${id}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.55 0.6" numOctaves={2} seed={29} result="n" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.9 -0.2"
            />
          </filter>
        </defs>
        <rect width={1080} height={1920} filter={`url(#g${id})`} opacity={0.8} transform={`translate(${a} ${b})`} />
        <rect width={1080} height={1920} filter={`url(#h${id})`} opacity={0.35} transform={`translate(${-b * 0.6} ${a * 0.7})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Halation: the soft warm bleed around a bright source, screened on top. */
export const Halation: React.FC<{ x?: number; y?: number; r?: number; color?: string; strength?: number }> = ({
  x = 540,
  y = 900,
  r = 620,
  color = '#FFB877',
  strength = 0.3,
}) => (
  <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen' }}>
    <svg width="100%" height="100%" viewBox="0 0 1080 1920">
      <radialGradient id={`hal${Math.round(x)}${Math.round(y)}${Math.round(r)}`}>
        <stop offset="0%" stopColor={color} stopOpacity={strength} />
        <stop offset="42%" stopColor={color} stopOpacity={strength * 0.34} />
        <stop offset="78%" stopColor={color} stopOpacity={0} />
      </radialGradient>
      <circle cx={x} cy={y} r={r} fill={`url(#hal${Math.round(x)}${Math.round(y)}${Math.round(r)})`} />
    </svg>
  </AbsoluteFill>
);

/**
 * A shaft of light through dusty air. Built as a tapered quadrilateral with a
 * gradient along its length and a soft-edged mask, so it has no hard border.
 */
export const Beam: React.FC<{
  from: [number, number];
  to: [number, number];
  topWidth?: number;
  bottomWidth?: number;
  color?: string;
  strength?: number;
  angle?: number;
}> = ({ from, to, topWidth = 90, bottomWidth = 340, color = '#FFCE93', strength = 0.26, angle = 0 }) => {
  const id = useId().replace(/[:]/g, '');
  const frame = useCurrentFrame();
  const breathe = 0.86 + 0.14 * Math.sin(frame / 34);
  const pts = `${from[0] - topWidth / 2},${from[1]} ${from[0] + topWidth / 2},${from[1]} ${to[0] + bottomWidth / 2},${to[1]} ${to[0] - bottomWidth / 2},${to[1]}`;
  return (
    <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }} aria-hidden>
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.05} />
          <stop offset="18%" stopColor={color} stopOpacity={strength} />
          <stop offset="72%" stopColor={color} stopOpacity={strength * 0.42} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <filter id={`s${id}`} x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      <g transform={`rotate(${angle} ${from[0]} ${from[1]})`} opacity={breathe}>
        <polygon points={pts} fill={`url(#b${id})`} filter={`url(#s${id})`} />
      </g>
    </svg>
  );
};

/**
 * Museum label. No card, no border: tracked-out type and a hairline that wipes
 * itself out from the text.
 */
export const Badge: React.FC<{
  label: string;
  sub?: string;
  side?: 'left' | 'right';
  top?: number;
  at?: number;
  tone?: string;
}> = ({ label, sub, side = 'left', top = 250, at = 0, tone = '#FFF3DF' }) => {
  const frame = useCurrentFrame();
  const t = smooth(clamp01((frame - at) / 16));
  const rule = smooth(clamp01((frame - at - 6) / 22));
  if (t <= 0.001) return null;
  const dir = side === 'left' ? 1 : -1;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        [side]: 72,
        opacity: t,
        transform: `translateY(${(1 - t) * 9}px)`,
        textAlign: side === 'left' ? 'left' : 'right',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
          fontSize: 25,
          fontWeight: 600,
          letterSpacing: 5.4,
          color: tone,
          textTransform: 'uppercase',
          textShadow: '0 2px 14px rgba(0,0,0,0.8)',
        }}
      >
        {label}
      </div>
      <div
        style={{
          height: 1,
          width: `${rule * 168}px`,
          marginTop: 10,
          marginLeft: side === 'left' ? 0 : 'auto',
          background:
            dir > 0
              ? 'linear-gradient(90deg, rgba(255,214,160,0.9), rgba(255,214,160,0))'
              : 'linear-gradient(270deg, rgba(255,214,160,0.9), rgba(255,214,160,0))',
        }}
      />
      {sub ? (
        <div
          style={{
            marginTop: 10,
            fontFamily: 'ui-sans-serif, system-ui, sans-serif',
            fontSize: 19,
            fontWeight: 500,
            letterSpacing: 2.7,
            color: 'rgba(255,236,210,0.72)',
            textShadow: '0 2px 10px rgba(0,0,0,0.85)',
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

/** Depth-of-field rack helper: 0 = sharp, 1 = fully soft. */
export const rack = (frame: number, start: number, dur: number, from = 0, to = 1): number =>
  mix(from, to, smooth(clamp01((frame - start) / Math.max(1, dur))));

import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { CaptionScrim, Captions, Vignette, wordAt } from '../stage/chrome';
import { Badge, Halation } from '../stage/art/surface';
import { Dunes, peakProfile, MountainWall } from '../stage/art/nature';
import { curve } from '../stage/art/ink';
import { clamp01, seeded, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 09 — dawn. The camera pulls back off a calm horizon while six small
 * constellation marks join up above it, and the closing line settles in.
 */

const NODES = [
  { x: 190, y: 470, label: 'fingerprint' },
  { x: 350, y: 372, label: 'iron' },
  { x: 520, y: 330, label: 'rock' },
  { x: 690, y: 356, label: 'sea' },
  { x: 842, y: 424, label: 'sky' },
  { x: 940, y: 546, label: 'water' },
];

const Mark: React.FC<{ kind: string; at: number; frame: number }> = ({ kind, at, frame }) => {
  const t = smooth(clamp01((frame - at) / 18));
  if (t <= 0.001) return null;
  const s = 15 + (1 - t) * 8;
  return (
    <g opacity={t} stroke="rgba(255,226,186,0.92)" strokeWidth={1.5} fill="none">
      {kind === 'fingerprint' ? (
        <g>
          {[0.4, 0.7, 1].map((k, i) => (
            <ellipse key={i} rx={s * k} ry={s * k * 1.25} opacity={0.9 - i * 0.2} />
          ))}
        </g>
      ) : null}
      {kind === 'iron' ? (
        <g>
          <circle r={s * 0.6} />
          <path d={`M ${-s} ${s * 0.9} L ${s} ${-s * 0.9}`} opacity={0.6} />
          <path d={`M ${-s} ${-s * 0.6} L ${s} ${s * 0.6}`} opacity={0.6} />
        </g>
      ) : null}
      {kind === 'rock' ? <path d={curve([[-s, s * 0.7], [-s * 0.4, -s * 0.2], [0, -s * 0.9], [s * 0.5, -s * 0.1], [s, s * 0.7]], false)} /> : null}
      {kind === 'sea' ? (
        <g>
          <path d={curve([[-s, 0], [-s * 0.3, -s * 0.4], [s * 0.3, s * 0.2], [s, -s * 0.2]], false)} />
          <path d={curve([[-s, s * 0.6], [-s * 0.3, s * 0.2], [s * 0.3, s * 0.8], [s, s * 0.4]], false)} opacity={0.7} />
        </g>
      ) : null}
      {kind === 'sky' ? (
        <g>
          <path d="M 0 -s L s * 0.5 0 L 0 s L -s * 0.5 0 Z" />
          <circle r={s * 0.24} />
        </g>
      ) : null}
      {kind === 'water' ? (
        <g>
          <path d={curve([[-s, -s * 0.2], [-s * 0.2, -s * 0.7], [s * 0.4, -s * 0.4], [s, -s * 0.6]], true)} />
          <path d={`M -s * 0.3 ${s * 0.3} L -s * 0.5 ${s}`} />
          <path d={`M ${s * 0.2} ${s * 0.3} L 0 ${s}`} />
        </g>
      ) : null}
    </g>
  );
};

export const Y9: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const pull = smooth(clamp01(frame / D));
  const cam = drift(
    camPath(frame, [
      { at: 0, px: 0, py: -120, zoom: 1.18, rot: 0.12 },
      { at: D * 0.55, px: 0, py: 0, zoom: 1.06, rot: 0 },
      { at: D, px: 0, py: 90, zoom: 1.0, rot: -0.1 },
    ]),
    frame,
    8.4,
    2.6,
  );

  const closing = wordAt('y9', 'insya', lead, vo) - 26;
  const titleIn = smooth(clamp01((frame - closing) / 22));
  const ridge = useMemo(
    () =>
      peakProfile({
        seed: 33,
        peaks: [
          { x: 120, h: 110, w: 260 },
          { x: 520, h: 70, w: 320 },
          { x: 880, h: 130, w: 280 },
        ],
        rough: 0.6,
      }),
    [],
  );

  return (
    <Stage cam={cam} background="#070A12">
      {/* --- dawn sky ---------------------------------------------------- */}
      <Layer p={0.12} dof={1.8}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="dawn" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#070B16" />
              <stop offset="26%" stopColor="#12203A" />
              <stop offset="52%" stopColor="#2E3A56" />
              <stop offset="72%" stopColor="#7A6A72" />
              <stop offset="86%" stopColor="#C08A62" />
              <stop offset="100%" stopColor="#E8B27A" />
            </linearGradient>
            <radialGradient id="sunG" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF3D8" stopOpacity={0.95} />
              <stop offset="45%" stopColor="#FFCE94" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#FFB877" stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#dawn)" />
          <circle cx={560} cy={1258} r={420} fill="url(#sunG)" />
          <circle cx={560} cy={1258} r={62} fill="#FFF6E4" opacity={0.9} />
          {Array.from({ length: 130 }, (_, i) => {
            const rnd = seeded(i + 3);
            const y = rnd() * 900;
            return <circle key={i} cx={rnd() * 1080} cy={y} r={0.7 + rnd() * 1.5} fill="#DCE7FF" opacity={(1 - y / 900) * (0.2 + rnd() * 0.5)} />;
          })}
        </svg>
      </Layer>

      {/* --- constellation ---------------------------------------------- */}
      <Layer p={0.24}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {NODES.slice(0, -1).map((n, i) => {
            const a = NODES[i];
            const b = NODES[i + 1];
            const t = smooth(clamp01((frame - (D * 0.16 + i * 12)) / 26));
            if (t <= 0) return null;
            return (
              <path
                key={i}
                d={`M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2 - 30} ${a.x + (b.x - a.x) * t} ${a.y + (b.y - a.y) * t}`}
                stroke="rgba(255,226,186,0.5)"
                strokeWidth={1.2}
                fill="none"
                strokeDasharray="3 7"
              />
            );
          })}
          {NODES.map((n, i) => (
            <g key={i} transform={`translate(${n.x} ${n.y})`}>
              <Mark kind={n.label} at={D * 0.14 + i * 12} frame={frame} />
            </g>
          ))}
        </svg>
      </Layer>

      {/* --- the horizon ------------------------------------------------ */}
      <Layer p={0.42} dof={1.6}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <MountainWall from={-60} to={1140} base={1320} profile={ridge} rock={['#3A3A48', '#565064', '#8A7E8C']} snow={0} haze="#E8B27A" hazeAmount={0.5} seed={8} detail={0.6} />
        </svg>
      </Layer>

      <Layer p={0.8} dof={0.8}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <Dunes y={1420} amp={70} seed={17} tint={['#1A1822', '#2E2A32']} ripples />
        </svg>
      </Layer>

      <Layer p={1.3} dof={4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <Dunes y={1720} amp={54} seed={23} tint={['#08080C', '#121218']} ripples={false} />
          {Array.from({ length: 26 }, (_, i) => {
            const rnd = seeded(i + 91);
            const p = (frame / 260 + rnd()) % 1;
            return <circle key={i} cx={rnd() * 1080} cy={1720 - p * 900} r={0.9 + rnd() * 2.1} fill="#FFD9AE" opacity={0.28 * (1 - p)} />;
          })}
        </svg>
      </Layer>

      {/* --- closing line ------------------------------------------------ */}
      <div
        style={{
          position: 'absolute',
          left: '8%',
          right: '8%',
          top: 760,
          textAlign: 'center',
          opacity: titleIn,
          transform: `translateY(${(1 - titleIn) * 16}px)`,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontFamily: 'ui-serif, Georgia, serif',
            fontSize: 40,
            lineHeight: 1.35,
            letterSpacing: 0.4,
            color: 'rgba(255,246,232,0.94)',
            textShadow: '0 3px 22px rgba(0,0,0,0.8), 0 1px 4px rgba(0,0,0,0.9)',
          }}
        >
          Satu kata di kolom komentar:
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: 'ui-serif, Georgia, serif',
            fontSize: 74,
            fontWeight: 700,
            letterSpacing: 1.2,
            color: '#FFF3DE',
            textShadow: '0 4px 28px rgba(0,0,0,0.85), 0 0 42px rgba(255,196,120,0.28)',
          }}
        >
          Insya Allah
        </div>
        <div
          style={{
            margin: '20px auto 0',
            width: 190 * titleIn,
            height: 2,
            background: 'linear-gradient(90deg, rgba(255,206,148,0), rgba(255,206,148,0.95), rgba(255,206,148,0))',
          }}
        />
      </div>

      <Badge label="Penutup" sub="ANAK TELADAN 28" top={250} at={D * 0.1} />
      <Halation x={560} y={1258} r={760} color="#FFB877" strength={0.24} />
      <CaptionScrim />
      <Vignette strength={0.44} />
      <Captions narration="y9" lead={lead} voFrames={vo} />
    </Stage>
  );
};

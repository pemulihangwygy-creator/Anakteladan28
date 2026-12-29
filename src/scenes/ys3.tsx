import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust, Embers } from '../stage/atmosphere';
import { Stars } from '../stage/scenery';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { arc, clamp01, fbm, mix, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 03 — a star dies and its iron falls. The camera starts tight on the
 * collapsing core, pulls back to reveal the ember rain, then rides an ember
 * down toward the dark limb of a planet.
 */
export const Y3: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: 60, py: -180, zoom: 1.34, rot: -1.4 },
    { at: D * 0.34, px: 0, py: -60, zoom: 1.02, rot: 0 },
    { at: D * 0.68, px: -20, py: 60, zoom: 0.94, rot: 0.5 },
    { at: D, px: 30, py: 470, zoom: 1.16, rot: 1.1 },
  ]);
  const cam = drift(base, frame, 2.6, 5);

  const collapse = 0.5 + 0.5 * Math.sin((frame / 150) * Math.PI * 2);
  const flare = smooth(clamp01((frame - D * 0.12) / (D * 0.34)));
  const ring = clamp01((frame - D * 0.2) / (D * 0.7));

  const embers = Array.from({ length: 22 }, (_, i) => {
    const seed = i * 3.77;
    const t0 = (i % 7) * 22;
    const p = clamp01((frame - t0) / (D * 0.9 - 60));
    const from: [number, number] = [520 + Math.sin(seed) * 220, 620 + Math.cos(seed) * 140];
    const to: [number, number] = [220 + ((i * 97) % 700), 1760 + (i % 5) * 40];
    const pos = arc(p, from, to, 260 + (i % 4) * 70);
    const tail = arc(Math.max(0, p - 0.05), from, to, 260 + (i % 4) * 70);
    return { pos, tail, p, r: 1.6 + ((i * 13) % 5) * 0.6, hot: i % 3 === 0 };
  });

  return (
    <Stage cam={cam} background="#04060C">
      {/* ---- deep space ------------------------------------------------ */}
      <Layer p={0.12} dof={4}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(70% 55% at 62% 26%, #3B2A44 0%, #1B2036 34%, #0A0F1C 66%, #04060C 100%)',
          }}
        />
        <Plane>
          {/* nebula curtains */}
          {Array.from({ length: 5 }, (_, i) => (
            <ellipse
              key={i}
              cx={260 + i * 190}
              cy={280 + (i % 3) * 220}
              rx={330 - i * 30}
              ry={130 + (i % 2) * 70}
              fill={i % 2 ? '#6C4A6B' : '#3E4E7A'}
              opacity={0.1 + (i % 3) * 0.03}
              style={{ filter: 'blur(30px)' }}
              transform={`rotate(${-14 + i * 7} 540 400)`}
            />
          ))}
        </Plane>
        <Stars count={150} seed={5} from={-40} to={1200} twinkle={0.6} />
      </Layer>

      {/* ---- the dying star -------------------------------------------- */}
      <Layer p={0.5} dof={1.4}>
        <Plane>
          <defs>
            <radialGradient id="core" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FFF6E2" />
              <stop offset="34%" stopColor="#FFD79A" />
              <stop offset="70%" stopColor="#E08A3C" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#7A2E12" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={548} cy={470} r={430 * (0.94 + collapse * 0.06)} fill="url(#core)" opacity={0.55 + flare * 0.4} />
          <circle cx={548} cy={470} r={150 + flare * 40} fill="#FFF3D9" opacity={0.5 + flare * 0.4} />
          {/* shock ring */}
          <circle
            cx={548}
            cy={470}
            r={180 + smooth(ring) * 520}
            fill="none"
            stroke="#FFC98A"
            strokeWidth={6 - ring * 4}
            opacity={0.35 * (1 - ring)}
          />
          <circle
            cx={548}
            cy={470}
            r={150 + smooth(Math.max(0, ring - 0.14)) * 620}
            fill="none"
            stroke="#FFE8C4"
            strokeWidth={3}
            opacity={0.22 * (1 - ring)}
          />
          {/* turbulent surface */}
          {Array.from({ length: 9 }, (_, i) => {
            const a = i * 0.7 + frame / 90;
            const rr = 120 + Math.sin(frame / 22 + i) * 22;
            return (
              <ellipse
                key={i}
                cx={548 + Math.cos(a) * rr}
                cy={470 + Math.sin(a) * rr * 0.7}
                rx={70 - i * 3}
                ry={26}
                fill={i % 2 ? '#FFB25E' : '#FFD9A0'}
                opacity={0.16}
                style={{ filter: 'blur(12px)' }}
              />
            );
          })}
        </Plane>
      </Layer>

      {/* ---- ember rain ------------------------------------------------ */}
      <Layer p={1}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          {embers.map((e, i) => (
            <g key={i} opacity={(1 - e.p * 0.55) * (e.p > 0 ? 1 : 0)}>
              <line
                x1={e.tail.x}
                y1={e.tail.y}
                x2={e.pos.x}
                y2={e.pos.y}
                stroke={e.hot ? '#FFD9A0' : '#FF9E4F'}
                strokeWidth={e.r * 1.5}
                opacity={0.5}
                strokeLinecap="round"
              />
              <circle cx={e.pos.x} cy={e.pos.y} r={e.r * 4} fill="#FFB05C" opacity={0.16} />
              <circle cx={e.pos.x} cy={e.pos.y} r={e.r} fill={e.hot ? '#FFF1D2' : '#FFC178'} />
            </g>
          ))}
        </svg>
      </Layer>

      {/* ---- foreground: the planet we are falling toward --------------- */}
      <Layer p={1.5} dof={5}>
        <Plane>
          <defs>
            <linearGradient id="limb" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0B1018" />
              <stop offset="100%" stopColor="#03050A" />
            </linearGradient>
          </defs>
          <path d="M -120 1920 Q 540 1180 1200 1920 Z" fill="url(#limb)" />
          <path d="M -120 1920 Q 540 1180 1200 1920" fill="none" stroke="#4A6E8C" strokeOpacity={0.5} strokeWidth={5} />
          <path d="M -120 1920 Q 540 1150 1200 1920" fill="none" stroke="#8FB6D4" strokeOpacity={0.14} strokeWidth={22} />
        </Plane>
        <Embers count={16} seed={31} origin={[540, 1500]} spread={760} rise={620} tint="#FFB35C" size={2.6} speed={0.7} />
      </Layer>

      <Dust count={30} seed={44} width={1080} height={1200} size={2} tint="#DCE8FF" speed={0.4} opacity={0.7} />
      <CaptionScrim />
      <Vignette strength={0.66} />
      <Captions narration="y3" lead={lead} voFrames={vo} />
    </Stage>
  );
};

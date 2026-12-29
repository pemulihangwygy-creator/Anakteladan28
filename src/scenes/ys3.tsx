import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust } from '../stage/atmosphere';
import { Stars } from '../stage/scenery';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { arc, clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 03 — a massive star dies. There is no explosion sprite here: the core
 * swells, its light floods the frame, and then the frame is full of iron,
 * falling in long arcs toward the dark limb of a planet.
 */
export const Y3: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: 40, py: -210, zoom: 1.28, rot: -1.2 },
    { at: D * 0.3, px: 0, py: -80, zoom: 1.06, rot: -0.2 },
    { at: D * 0.62, px: -10, py: 30, zoom: 0.96, rot: 0.4 },
    { at: D, px: 20, py: 420, zoom: 1.1, rot: 0.9 },
  ]);
  const cam = drift(base, frame, 2.6, 4);

  const swell = smooth(clamp01(frame / (D * 0.55)));
  const flare = smooth(clamp01((frame - D * 0.1) / (D * 0.3)));
  const ringP = clamp01((frame - D * 0.18) / (D * 0.7));
  const cy = 500;

  // ember rain: long curved arcs crossing the whole frame
  const embers = Array.from({ length: 30 }, (_, i) => {
    const seed = i * 2.13;
    const start = (i % 9) * 16;
    const p = clamp01((frame - start) / (D * 0.85 - 40));
    const a: [number, number] = [470 + Math.sin(seed * 3.1) * 300, 420 + Math.cos(seed * 2.3) * 180];
    const b: [number, number] = [140 + ((i * 173) % 820), 1900 + (i % 4) * 30];
    const pos = arc(p, a, b, 300 + (i % 5) * 90);
    const tail = arc(Math.max(0, p - 0.045), a, b, 300 + (i % 5) * 90);
    return { pos, tail, p, r: 1.5 + ((i * 7) % 5) * 0.7, hot: i % 4 === 0 };
  });

  return (
    <Stage cam={cam} background="#04060B">
      {/* ---- deep space --------------------------------------------------- */}
      <Layer p={0.1} dof={5} style={{ inset: -60 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(80% 60% at 56% 26%, #43304E 0%, #232542 30%, #10182B 58%, #060A14 82%, #03050B 100%)',
          }}
        />
        <Plane>
          {Array.from({ length: 6 }, (_, i) => (
            <ellipse
              key={i}
              cx={140 + i * 170}
              cy={250 + (i % 3) * 240}
              rx={340 - i * 26}
              ry={120 + (i % 2) * 80}
              fill={i % 2 ? '#7A5478' : '#44548A'}
              opacity={0.09 + (i % 3) * 0.025}
              style={{ filter: 'blur(38px)' }}
              transform={`rotate(${-16 + i * 6} 540 460)`}
            />
          ))}
        </Plane>
        <Stars count={170} seed={5} from={-60} to={1300} twinkle={0.5} />
      </Layer>

      {/* ---- the star: light only, no hard circles ------------------------ */}
      <Layer p={0.45} dof={2}>
        <div
          style={{
            position: 'absolute',
            left: 540 - 620,
            top: cy - 620,
            width: 1240,
            height: 1240,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255,250,236,0.95) 0%, rgba(255,224,170,0.75) 12%, rgba(255,178,96,0.42) 26%, rgba(226,120,56,0.18) 44%, rgba(120,50,26,0.05) 66%, rgba(0,0,0,0) 82%)',
            opacity: 0.55 + flare * 0.45,
            filter: 'blur(6px)',
            mixBlendMode: 'screen',
            transform: `scale(${0.94 + swell * 0.12 + flare * 0.06})`,
          }}
        />
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          {/* granulation: hot cells crawling on the surface */}
          {Array.from({ length: 26 }, (_, i) => {
            const a = i * 0.62 + frame / 140;
            const rr = (24 + (i % 7) * 22) * (0.94 + swell * 0.1);
            return (
              <ellipse
                key={i}
                cx={540 + Math.cos(a) * rr * 1.1}
                cy={cy + Math.sin(a) * rr * 0.8}
                rx={30 + (i % 4) * 12}
                ry={18 + (i % 3) * 9}
                fill={i % 3 === 0 ? '#FFE6B8' : '#FFC06A'}
                opacity={0.1 + (i % 5) * 0.02}
                style={{ filter: 'blur(9px)' }}
              />
            );
          })}
          {/* corona filaments */}
          {Array.from({ length: 30 }, (_, i) => {
            const a = (i / 30) * Math.PI * 2 + Math.sin(frame / 90 + i) * 0.05;
            const r0 = 150 + swell * 40;
            const r1 = r0 + 90 + Math.sin(frame / 30 + i * 2.1) * 46 + (i % 4) * 30;
            return (
              <line
                key={`c-${i}`}
                x1={540 + Math.cos(a) * r0}
                y1={cy + Math.sin(a) * r0 * 0.86}
                x2={540 + Math.cos(a) * r1}
                y2={cy + Math.sin(a) * r1 * 0.86}
                stroke={i % 3 === 0 ? '#FFE3B0' : '#FFA95E'}
                strokeWidth={2 + (i % 3)}
                strokeOpacity={0.16 + flashNoise(i, frame)}
                strokeLinecap="round"
              />
            );
          })}
          {/* shock front: a thin soft band, not a stroke */}
          <circle
            cx={540}
            cy={cy}
            r={190 + smooth(ringP) * 640}
            fill="none"
            stroke="#FFD2A0"
            strokeWidth={34}
            strokeOpacity={0.1 * (1 - ringP)}
            style={{ filter: 'blur(16px)' }}
          />
          <circle
            cx={540}
            cy={cy}
            r={240 + smooth(clamp01(ringP - 0.12)) * 700}
            fill="none"
            stroke="#FFEBD2"
            strokeWidth={10}
            strokeOpacity={0.08 * (1 - ringP)}
            style={{ filter: 'blur(9px)' }}
          />
        </svg>
      </Layer>

      {/* ---- iron, falling ------------------------------------------------ */}
      <Layer p={1}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          {embers.map((e, i) => (
            <g key={i} opacity={(e.p > 0 ? 1 : 0) * (0.35 + 0.65 * (1 - e.p))}>
              <line
                x1={e.tail.x}
                y1={e.tail.y}
                x2={e.pos.x}
                y2={e.pos.y}
                stroke={e.hot ? '#FFE2B4' : '#FF9C4E'}
                strokeWidth={e.r * 1.4}
                strokeOpacity={0.45}
                strokeLinecap="round"
              />
              <circle cx={e.pos.x} cy={e.pos.y} r={e.r * 5} fill="#FFB05C" opacity={0.13} />
              <circle cx={e.pos.x} cy={e.pos.y} r={e.r} fill={e.hot ? '#FFF6E4' : '#FFC178'} />
            </g>
          ))}
        </svg>
      </Layer>

      {/* ---- foreground: the planet they fall toward --------------------- */}
      <Layer p={1.45} dof={7}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="limb3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0E1622" />
              <stop offset="55%" stopColor="#060A12" />
              <stop offset="100%" stopColor="#02040A" />
            </linearGradient>
          </defs>
          <path d="M -140 1920 Q 540 1210 1220 1920 Z" fill="url(#limb3)" />
          <path d="M -140 1920 Q 540 1210 1220 1920" fill="none" stroke="#7FA8C8" strokeOpacity={0.35} strokeWidth={3} />
          <path d="M -140 1920 Q 540 1176 1220 1920" fill="none" stroke="#9FC4E0" strokeOpacity={0.09} strokeWidth={30} style={{ filter: 'blur(6px)' }} />
        </svg>
        {/* embers dying on the surface */}
        {Array.from({ length: 8 }, (_, i) => {
          const p = clamp01((frame - D * 0.5 - i * 9) / (D * 0.3));
          const x = 140 + i * 108;
          const y = 1560 + i * 14;
          return <circle key={i} cx={x} cy={y} r={2.6} fill="#FFB463" opacity={p > 0 ? 0.7 * (1 - p * 0.6) : 0} />;
        })}
      </Layer>

      <Dust count={26} seed={44} width={1080} height={1200} size={1.8} tint="#DCE8FF" speed={0.35} opacity={0.55} />
      <CaptionScrim />
      <Vignette strength={0.62} />
      <Captions narration="y3" lead={lead} voFrames={vo} />
    </Stage>
  );
};

function flashNoise(i: number, frame: number) {
  const v = Math.sin(i * 12.9898 + frame * 0.017) * 43758.5453;
  return Math.abs(v - Math.floor(v)) * 0.22;
}

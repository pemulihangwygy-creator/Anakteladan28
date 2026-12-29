import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust, Shaft } from '../stage/atmosphere';
import { CrowdRows, Figure } from '../stage/scenery';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { cloth, spring } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 01 — a lecture hall in Riyadh, early 1980s.
 * Wide, warm, smoke-hazed: rows of doctors, one figure standing at the lectern.
 * The camera creeps in as he lifts a hand, handing the cut to the macro shot.
 */
export const Y1: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: 0, py: 20, zoom: 0.94, rot: -0.6 },
    { at: D * 0.45, px: -26, py: 4, zoom: 1.04, rot: 0.2 },
    { at: D * 0.82, px: -54, py: 46, zoom: 1.16, rot: 0.5 },
    { at: D, px: -86, py: 128, zoom: 1.3, rot: 0.8 },
  ]);
  const cam = drift(base, frame, 1.7, 4);

  const lamp = 0.86 + 0.14 * Math.sin((frame / 88) * Math.PI * 2);
  const armPose = spring((frame - D * 0.42) / 60, 1.5, 0.55);
  const banner = cloth(frame, 2.2, 70);
  const haze = 0.5 + 0.12 * Math.sin((frame / 130) * Math.PI * 2);

  return (
    <Stage cam={cam} background="#07080a">
      {/* ---- background: back wall, windows, haze ------------------------ */}
      <Layer p={0.22} dof={2.4}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #0C0F14 0%, #10151B 34%, #171C22 62%, #0A0C10 100%)',
          }}
        />
        <Plane>
          {/* tall windows with warm exterior light */}
          {[110, 320, 700, 910].map((x, i) => (
            <g key={x} opacity={0.9}>
              <rect x={x} y={330} width={132} height={560} rx={66} fill="#2A2013" opacity={0.55} />
              <rect x={x + 10} y={340} width={112} height={540} rx={56} fill="#C68B45" opacity={0.32 + i * 0.03} />
              <rect x={x + 10} y={340} width={112} height={540} rx={56} fill="none" stroke="#0A0C10" strokeWidth={9} opacity={0.7} />
              <line x1={x + 66} y1={344} x2={x + 66} y2={876} stroke="#0A0C10" strokeWidth={7} opacity={0.6} />
            </g>
          ))}
          {/* ceiling ribs */}
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M -40 ${150 + i * 54} Q 540 ${40 + i * 42} 1120 ${150 + i * 54}`}
              stroke="#0A0C0E"
              strokeWidth={16 - i * 3}
              fill="none"
              opacity={0.8}
            />
          ))}
          {/* hanging banner, moving in the draft */}
          <g transform={`translate(420 250) rotate(${banner.a * 0.5})`} opacity={0.85}>
            <rect x={-6} y={-30} width={12} height={30} fill="#151A1F" />
            <path
              d={`M 0 0 L 250 0 Q 262 ${120 + banner.b * 3} 250 ${250 + banner.a} L 0 ${250 - banner.a * 0.6} Q -14 ${120 + banner.b * 2} 0 0 Z`}
              fill="#1B2229"
            />
            <path d={`M 8 16 L 242 16`} stroke="#B58A52" strokeOpacity={0.35} strokeWidth={3} />
            <path d={`M 8 238 L 242 ${238 + banner.a * 0.4}`} stroke="#B58A52" strokeOpacity={0.25} strokeWidth={3} />
          </g>
        </Plane>
        <Shaft x={-120} y={240} width={420} height={1300} angle={16} strength={0.2} seed={2} />
        <Shaft x={620} y={260} width={330} height={1200} angle={-12} strength={0.13} seed={5} />
      </Layer>

      {/* ---- midground: audience rows ----------------------------------- */}
      <Layer p={0.55} dof={1.1}>
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, transparent 40%, rgba(6,7,9,${haze}) 100%)` }} />
        <CrowdRows rows={3} seed={12} top={1000} gap={132} scale={0.86} color="#080A0D" lightFrom={1} />
        {/* lectern base and mic */}
        <Plane>
          <path d="M 604 1420 L 588 1210 L 700 1210 L 700 1420 Z" fill="#0B0E11" />
          <path d="M 596 1216 L 700 1216 L 702 1236 L 594 1236 Z" fill="#161C22" />
          <path d="M 650 1206 L 654 1130" stroke="#1B2228" strokeWidth={6} />
          <ellipse cx={656} cy={1126} rx={9} ry={11} fill="#20262C" />
        </Plane>
      </Layer>

      {/* ---- hero: the professor --------------------------------------- */}
      <Layer p={1}>
        <div
          style={{
            position: 'absolute',
            left: 300,
            top: 780,
            width: 560,
            height: 700,
            background: 'radial-gradient(circle at 50% 40%, rgba(255,190,120,0.09) 0%, transparent 70%)',
          }}
        />
        <Figure x={648} base={1424} height={520} armPose={Math.max(0, Math.min(1, armPose))} robe="#111A22" color="#0A0D11" glow="#FFD2A0" facing={1} lean={-2} />
        <Plane>
          {/* rim light along the shoulder */}
          <path d="M 616 1080 Q 648 1024 664 1012" stroke="#FFD9A8" strokeOpacity={0.45 * lamp} strokeWidth={4} fill="none" />
          {/* speaker's hand catching the light */}
          <circle cx={712} cy={960} r={30} fill="#FFCF96" opacity={0.1 * lamp} />
        </Plane>
      </Layer>

      {/* ---- foreground: shoulders, dust -------------------------------- */}
      <Layer p={1.45} dof={6}>
        <Plane>
          <ellipse cx={90} cy={1790} rx={210} ry={190} fill="#05070A" />
          <ellipse cx={1000} cy={1830} rx={200} ry={170} fill="#05070A" />
        </Plane>
        <Dust count={54} seed={9} width={1080} height={1400} size={3} top={220} tint="#FFE0B4" speed={0.7} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.62} />
      <Captions narration="y1" lead={lead} voFrames={vo} />
    </Stage>
  );
};

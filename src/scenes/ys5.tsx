import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Bubbles, Dust } from '../stage/atmosphere';
import { FishSchool, Halocline, Kelp } from '../stage/scenery';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, noise, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 05 — eleven hundred metres down in the strait. Two seas face each other:
 * darker, saltier Mediterranean on the left, pale Atlantic on the right, and a
 * living boundary between them. A school crosses it, then turns back.
 */
export const Y5: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: -120, py: 30, zoom: 1.0, rot: 0.3 },
    { at: D * 0.45, px: -30, py: 0, zoom: 1.04, rot: 0 },
    { at: D * 0.8, px: 40, py: -14, zoom: 1.09, rot: -0.2 },
    { at: D, px: 80, py: -24, zoom: 1.14, rot: -0.35 },
  ]);
  const cam = drift(base, frame, 5.2, 3);

  const boundary = 566;
  const cross = smooth(clamp01((frame - D * 0.4) / (D * 0.34)));
  const recede = smooth(clamp01((frame - D * 0.72) / (D * 0.28)));
  const schoolX = 380 + (cross - recede * 0.75) * 420;
  const schoolY = 900 + Math.sin((frame / 140) * Math.PI * 2) * 22;

  return (
    <Stage cam={cam} background="#062028">
      {/* ---- water column and light ------------------------------------- */}
      <Layer p={0.16} dof={3.5} style={{ inset: -50 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #2E7C86 0%, #1B5A68 16%, #0F3F4C 38%, #0A2E39 60%, #06222C 80%, #04161E 100%)',
          }}
        />
        {/* surface seen from below */}
        <div
          style={{
            position: 'absolute',
            left: -60,
            right: -60,
            top: -80,
            height: 300,
            background: 'radial-gradient(60% 100% at 50% 0%, rgba(190,240,246,0.5) 0%, rgba(120,200,215,0.18) 45%, transparent 75%)',
            filter: 'blur(12px)',
          }}
        />
        {/* broad caustic beams */}
        {[
          { x: 120, w: 300, a: 12 },
          { x: 430, w: 240, a: -8 },
          { x: 700, w: 340, a: 16 },
          { x: 950, w: 220, a: -13 },
        ].map((s, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: s.x,
              top: -100,
              width: s.w,
              height: 1500,
              transform: `rotate(${s.a + Math.sin(frame / 130 + i) * 1.6}deg)`,
              transformOrigin: '50% 0%',
              background: 'linear-gradient(to bottom, rgba(198,242,248,0.3) 0%, rgba(150,220,230,0.1) 40%, transparent 78%)',
              filter: 'blur(22px)',
              mixBlendMode: 'screen',
              opacity: 0.5 + 0.12 * Math.sin(frame / 90 + i * 1.7),
            }}
          />
        ))}
        <Dust count={30} seed={3} width={1080} height={1200} size={2.2} tint="#DFF7FF" speed={0.5} opacity={0.5} />
      </Layer>

      {/* ---- the two masses --------------------------------------------- */}
      <Layer p={0.55} dof={1.4}>
        {/* Mediterranean side: denser, olive-dark */}
        <div
          style={{
            position: 'absolute',
            left: -40,
            top: -40,
            width: boundary + 80,
            height: 2000,
            background: 'linear-gradient(180deg, rgba(18,74,72,0.62) 0%, rgba(10,50,50,0.8) 52%, rgba(6,34,36,0.9) 100%)',
          }}
        />
        {/* Atlantic side: paler, colder */}
        <div
          style={{
            position: 'absolute',
            left: boundary - 30,
            top: -40,
            width: 1160,
            height: 2000,
            background: 'linear-gradient(180deg, rgba(86,158,164,0.3) 0%, rgba(44,110,120,0.42) 55%, rgba(18,64,74,0.62) 100%)',
          }}
        />
        {/* the boundary as a soft volume, with shimmer riding on it */}
        <div
          style={{
            position: 'absolute',
            left: boundary - 46,
            top: 60,
            width: 92,
            height: 1720,
            background:
              'linear-gradient(to right, rgba(210,246,250,0) 0%, rgba(210,246,250,0.3) 38%, rgba(232,252,255,0.42) 52%, rgba(210,246,250,0.22) 68%, rgba(210,246,250,0) 100%)',
            filter: 'blur(12px)',
            mixBlendMode: 'screen',
            opacity: 0.85,
          }}
        />
        {/* two masses: heavier, greener water on the left, paler on the right */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: boundary + 30,
            height: 1920,
            background: 'linear-gradient(90deg, rgba(4,32,30,0.55) 0%, rgba(6,40,38,0.28) 62%, rgba(6,40,38,0) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: boundary - 20,
            top: 0,
            width: 1080 - boundary + 20,
            height: 1920,
            background: 'linear-gradient(90deg, rgba(150,205,215,0.05) 0%, rgba(160,215,225,0.16) 100%)',
          }}
        />
        <Halocline x={boundary} top={60} height={1700} strength={1.15} />
        <FishSchool count={9} seed={4} y={560} x={250} size={11} direction={1} speed={0.35} tint="#0A2A30" />
        <FishSchool count={7} seed={8} y={1260} x={900} size={10} direction={-1} speed={0.3} tint="#14454C" />
      </Layer>

      {/* ---- the school that crosses ------------------------------------ */}
      <Layer p={1}>
        <FishSchool
          count={20}
          seed={21}
          y={schoolY}
          x={schoolX}
          size={30}
          direction={1}
          speed={1.0}
          tint="#08262C"
          turn={cross * 3 - recede * 5}
        />
        {/* a bigger individual at the front, rim-lit */}
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <g transform={`translate(${schoolX + 74} ${schoolY - 34}) scale(${2.1 * (1 - recede * 0.18)}) rotate(${-4 + cross * 5})`} opacity={0.9}>
            <path d="M 30 0 Q 16 -15 -4 -16 Q -24 -16 -32 -5 Q -36 3 -30 8 Q -18 17 -2 15 Q 18 13 30 0 Z" fill="#06222A" />
            <path d="M 30 0 Q 16 -15 -4 -16 Q -24 -16 -32 -5" stroke="#CFEAF2" strokeOpacity={0.42} strokeWidth={2} fill="none" />
            <path d="M -30 2 L -52 -12 Q -43 1 -52 15 Z" fill="#08262C" />
            <path d="M -2 -15 Q 4 -29 18 -16 Z" fill="#08262C" opacity={0.95} />
            <path d="M 6 6 Q 12 18 -1 15 Q 3 10 6 6 Z" fill="#08262C" opacity={0.9} />
            <path d="M 8 -10 Q 16 -8 24 -9" stroke="#BFE6EE" strokeOpacity={0.22} strokeWidth={1.4} fill="none" />
            <circle cx={19} cy={-4} r={2.4} fill="#EAF9FF" opacity={0.7} />
          </g>
        </svg>
        {/* suspended silt catching the light */}
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          {Array.from({ length: 60 }, (_, i) => {
            const seed = i * 2.399;
            const x = ((i * 137.5) % 1120) - 20 + Math.sin((frame / 150) * Math.PI * 2 + seed) * 18;
            const y = 120 + ((i * 211) % 1600) + Math.cos((frame / 130) * Math.PI * 2 + seed) * 14;
            const o = 0.06 + 0.14 * Math.abs(noise(frame / 50 + i, i));
            return <circle key={i} cx={x} cy={y} r={1 + (i % 3) * 0.7} fill="#DFF7FF" opacity={o} />;
          })}
        </svg>
      </Layer>

      {/* ---- reef ------------------------------------------------------- */}
      <Layer p={1.45} dof={8}>
        <Kelp x={90} base={1920} height={820} seed={2} blades={6} tint="#123F33" />
        <Kelp x={150} base={1920} height={640} seed={5} blades={4} tint="#17493B" />
        <Kelp x={1000} base={1920} height={760} seed={7} blades={5} tint="#123F33" />
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {/* rock shelf, left */}
          <defs>
            <linearGradient id="rock5" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#0B2A31" />
              <stop offset="100%" stopColor="#031014" />
            </linearGradient>
          </defs>
          <path d="M -80 1920 L -60 1500 Q 40 1420 200 1470 Q 330 1520 350 1920 Z" fill="url(#rock5)" />
          <path d="M -60 1500 Q 40 1420 200 1470" stroke="#9CD3DC" strokeOpacity={0.22} strokeWidth={4} fill="none" />
          {/* rock shelf, right */}
          <path d="M 1180 1920 L 1140 1560 Q 1020 1480 880 1540 Q 790 1580 770 1920 Z" fill="#031014" />
          <path d="M 900 1560 Q 980 1600 1010 1700" stroke="#6FA8B4" strokeOpacity={0.12} strokeWidth={3} fill="none" />
          <path d="M 1140 1560 Q 1020 1480 880 1540" stroke="#9CD3DC" strokeOpacity={0.18} strokeWidth={4} fill="none" />
          {/* floor */}
          <path d="M -40 1880 Q 300 1820 560 1852 Q 820 1884 1120 1830 L 1120 1920 L -40 1920 Z" fill="#0A2228" />
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`M -20 ${1836 + i * 12} Q 320 ${1816 + i * 12} 640 ${1846 + i * 12} T 1120 ${1826 + i * 12}`}
              stroke="#9CD3DC"
              strokeOpacity={0.06}
              strokeWidth={2}
              fill="none"
            />
          ))}
        </svg>
        <Bubbles count={18} seed={15} area={[80, 1000, 920, 820]} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.6} />
      <Captions narration="y5" lead={lead} voFrames={vo} />
    </Stage>
  );
};

import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Bubbles, SeaShimmer, Shaft } from '../stage/atmosphere';
import { FishSchool, Halocline, Kelp } from '../stage/scenery';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, noise, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 05 — under the Strait of Gibraltar. Two water masses meet and refuse to
 * mix: darker Mediterranean on the left, lighter Atlantic on the right, with a
 * live halocline between them. The camera tracks along the boundary.
 */
export const Y5: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: -150, py: 30, zoom: 1.02, rot: 0.4 },
    { at: D * 0.4, px: -40, py: 0, zoom: 1.08, rot: 0 },
    { at: D * 0.76, px: 60, py: -20, zoom: 1.16, rot: -0.3 },
    { at: D, px: 130, py: -40, zoom: 1.26, rot: -0.5 },
  ]);
  const cam = drift(base, frame, 5.2, 4);

  const boundary = 548;
  const cross = smooth(clamp01((frame - D * 0.42) / (D * 0.5)));
  const schoolY = 940 + Math.sin((frame / 150) * Math.PI * 2) * 26;

  return (
    <Stage cam={cam} background="#05202A">
      {/* ---- water column ---------------------------------------------- */}
      <Layer p={0.18} dof={3}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #1D5D6B 0%, #10414F 22%, #0A2C38 48%, #061B24 74%, #032028 100%)',
          }}
        />
        <Shaft x={120} y={-120} width={280} height={1500} angle={9} strength={0.16} seed={3} color="#BFEAF2" />
        <Shaft x={520} y={-140} width={200} height={1400} angle={-7} strength={0.12} seed={6} color="#CFEFF6" />
        <Shaft x={820} y={-120} width={240} height={1450} angle={13} strength={0.1} seed={9} color="#BFEAF2" />
        <SeaShimmer top={40} height={150} rows={10} opacity={0.5} />
      </Layer>

      {/* ---- the two water masses --------------------------------------- */}
      <Layer p={0.55} dof={1.2}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: boundary + 40,
            height: 1920,
            background: 'linear-gradient(180deg, rgba(6,42,52,0.55) 0%, rgba(4,26,34,0.82) 60%, rgba(3,20,26,0.92) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: boundary - 20,
            top: 0,
            width: 1100,
            height: 1920,
            background: 'linear-gradient(180deg, rgba(58,120,128,0.28) 0%, rgba(30,86,96,0.4) 55%, rgba(12,54,62,0.6) 100%)',
          }}
        />
        <Halocline x={boundary} top={120} height={1520} strength={1 - cross * 0.25} />
        <FishSchool count={14} seed={4} y={620} x={200} size={14} direction={1} speed={0.5} tint="#0B2A32" />
        <FishSchool count={10} seed={8} y={1180} x={880} size={12} direction={-1} speed={0.4} tint="#123C44" />
      </Layer>

      {/* ---- hero: the crossing school ---------------------------------- */}
      <Layer p={1}>
        <FishSchool
          count={18}
          seed={21}
          y={schoolY}
          x={520 + cross * 120}
          size={26}
          direction={1}
          speed={1.1}
          tint="#0E2F38"
          turn={cross * 2.6}
        />
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          {Array.from({ length: 44 }, (_, i) => {
            const seed = i * 2.399;
            const x = ((i * 137.5) % 1080) + Math.sin((frame / 120) * Math.PI * 2 + seed) * 22;
            const y = 200 + ((i * 211) % 1100) + Math.cos((frame / 100) * Math.PI * 2 + seed) * 16;
            const o = 0.08 + 0.16 * Math.abs(noise(frame / 40 + i, i));
            return <circle key={i} cx={x} cy={y} r={1.2 + (i % 3) * 0.7} fill="#DFF7FF" opacity={o} />;
          })}
        </svg>
      </Layer>

      {/* ---- foreground: reef, kelp, sand -------------------------------- */}
      <Layer p={1.5} dof={7}>
        <Kelp x={120} base={1920} height={760} seed={2} blades={6} tint="#0A2A22" />
        <Kelp x={170} base={1920} height={600} seed={5} blades={4} tint="#0D3329" />
        <Kelp x={980} base={1920} height={700} seed={7} blades={5} tint="#0A2A22" />
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {/* rock arch */}
          <path d="M -60 1920 L -40 1440 Q 180 1300 360 1480 L 380 1920 Z" fill="#071A1F" />
          <path d="M 1180 1920 L 1140 1520 Q 960 1400 820 1560 L 800 1920 Z" fill="#061619" />
          {/* sandy floor */}
          <path d="M -40 1860 Q 300 1790 560 1830 Q 820 1870 1120 1810 L 1120 1920 L -40 1920 Z" fill="#0B2126" />
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d={`M -20 ${1816 + i * 12} Q 320 ${1796 + i * 12} 640 ${1826 + i * 12} T 1120 ${1806 + i * 12}`}
              stroke="#8FD0DA"
              strokeOpacity={0.05}
              strokeWidth={2}
              fill="none"
            />
          ))}
        </svg>
        <Bubbles count={22} seed={15} area={[80, 900, 920, 900]} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.66} />
      <Captions narration="y5" lead={lead} voFrames={vo} />
    </Stage>
  );
};

import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust, Mist } from '../stage/atmosphere';
import { Birds, Moon, Pines, Ridge, Strata } from '../stage/scenery';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

const SURFACE = 1258;

/**
 * Shot 04 — one continuous vertical move: dusk above the range, then the
 * camera keeps falling straight through the surface into the crust, where the
 * mountain's root hangs like a keel in the mantle.
 */
export const Y4: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const dive = smooth(clamp01((frame - D * 0.34) / (D * 0.52)));
  const base = camPath(frame, [
    { at: 0, px: 0, py: 0, zoom: 1.0, rot: 0 },
    { at: D * 0.26, px: 0, py: -46, zoom: 1.05, rot: 0 },
    { at: D * 0.5, px: 0, py: SURFACE * 0.55, zoom: 1.08, rot: 0.2 },
    { at: D * 0.78, px: 0, py: SURFACE * 1.18, zoom: 1.12, rot: 0.1 },
    { at: D, px: 0, py: SURFACE * 1.62, zoom: 1.18, rot: 0 },
  ]);
  const cam = drift(base, frame, 3.3, 3);

  const heat = 0.5 + 0.5 * Math.sin((frame / 96) * Math.PI * 2);

  return (
    <Stage cam={cam} background="#0A1119">
      {/* ---- sky -------------------------------------------------------- */}
      <Layer p={0.16} dof={2.2}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #16233A 0%, #29405C 26%, #6B6A76 50%, #C79A6E 68%, #E9C39B 76%, #2B2118 84%, #140F0B 100%)',
          }}
        />
        <Moon x={812} y={300} r={44} tint="#F6EBD4" glare={0.8} />
        <Plane>
          {[0, 1, 2].map((i) => (
            <ellipse
              key={i}
              cx={200 + i * 300}
              cy={340 + i * 46}
              rx={300 - i * 40}
              ry={26}
              fill="#F0D4B4"
              opacity={0.1 - i * 0.02}
              style={{ filter: 'blur(10px)' }}
            />
          ))}
        </Plane>
        <Birds count={5} seed={14} y={430} spread={620} scale={0.9} speed={0.5} />
      </Layer>

      {/* ---- far range --------------------------------------------------- */}
      <Layer p={0.42} dof={1.6}>
        <Ridge seed={31} y={1120} amp={300} color="#3B4A57" opacity={0.9} peaks={2} jagged={0.7} sill={SURFACE} />
        <Ridge seed={17} y={1180} amp={230} color="#2C3843" opacity={0.95} peaks={3} jagged={1} sill={SURFACE} />
        <Mist y={1080} height={260} opacity={0.4} tint="#E3D7C6" />
      </Layer>

      {/* ---- hero mountain ---------------------------------------------- */}
      <Layer p={1}>
        <Ridge seed={5} y={SURFACE} amp={520} color="#1B262F" peaks={1} jagged={0.45} strata snow={0.9} sill={SURFACE + 8} />
        <Ridge seed={9} y={SURFACE + 6} amp={330} color="#141D25" peaks={2} jagged={0.9} sill={SURFACE + 10} />
        <Plane>
          {/* snow line catching the last light */}
          <path
            d={`M 380 ${SURFACE - 120} Q 540 ${SURFACE - 210} 700 ${SURFACE - 110}`}
            stroke="#FFE9CC"
            strokeOpacity={0.35}
            strokeWidth={3}
            fill="none"
          />
          {/* the surface itself */}
          <rect x={-40} y={SURFACE} width={1160} height={6} fill="#C89A6A" opacity={0.35} />
        </Plane>
        <Pines count={7} seed={3} y={SURFACE + 4} scale={0.9} color="#0C1512" spread={1080} />
      </Layer>

      {/* ---- underground: crust, root, mantle ---------------------------- */}
      <Layer p={1}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: SURFACE, height: 90, background: '#3A2A1E' }} />
        <Strata top={SURFACE + 6} height={230} color="#2E2118" tint="#FFE0B8" seed={4} lines={14} />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: SURFACE + 230,
            height: 1500,
            background: 'linear-gradient(180deg, #4A2A18 0%, #5E3218 26%, #7A3E1C 52%, #5A2C15 78%, #3A1C0E 100%)',
          }}
        />
        <svg width={1080} height={2600} style={{ position: 'absolute', left: 0, top: SURFACE }} viewBox={`0 0 1080 2600`}>
          <defs>
            <linearGradient id="rootGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2A1E16" />
              <stop offset="55%" stopColor="#3A2417" />
              <stop offset="100%" stopColor="#20130C" />
            </linearGradient>
            <clipPath id="rootClip">
              <path d="M 214 0 Q 240 420 360 760 Q 470 1060 540 1160 Q 616 1050 726 750 Q 842 410 866 0 Z" />
            </clipPath>
          </defs>
          {/* the root mass — a mirror of the peak above */}
          <path
            d="M 214 0 Q 240 420 360 760 Q 470 1060 540 1160 Q 616 1050 726 750 Q 842 410 866 0 Z"
            fill="url(#rootGrad)"
          />
          <g clipPath="url(#rootClip)">
            {Array.from({ length: 13 }, (_, i) => (
              <path
                key={i}
                d={`M 180 ${60 + i * 88} Q 540 ${100 + i * 88} 900 ${40 + i * 84}`}
                stroke="#FFE0B8"
                strokeOpacity={0.05 + (i % 3) * 0.015}
                strokeWidth={2 + (i % 4)}
                fill="none"
              />
            ))}
          </g>
          {/* rim light down the flanks */}
          <path d="M 214 0 Q 240 420 360 760 Q 470 1060 540 1160" stroke="#FFB870" strokeOpacity={0.4} strokeWidth={4} fill="none" />
          <path d="M 866 0 Q 842 410 726 750 Q 616 1050 540 1160" stroke="#FFD2A0" strokeOpacity={0.22} strokeWidth={3} fill="none" />
          {/* heat glow at depth */}
          <ellipse cx={540} cy={1240} rx={420} ry={120} fill="#FF8A3C" opacity={0.1 + heat * 0.05} style={{ filter: 'blur(28px)' }} />
          {/* mantle texture */}
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse
              key={`m-${i}`}
              cx={120 + i * 106}
              cy={1400 + (i % 4) * 210}
              rx={120}
              ry={40}
              fill="#FFB070"
              opacity={0.03}
              style={{ filter: 'blur(14px)' }}
            />
          ))}
        </svg>
      </Layer>

      {/* ---- foreground --------------------------------------------------- */}
      <Layer p={1.5} dof={6}>
        <svg width={1080} height={3200} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <path d={`M -80 ${SURFACE + 40} L 120 ${SURFACE - 40} L 300 ${SURFACE + 30} Z`} fill="#070C0B" />
          <path d={`M 980 ${SURFACE + 30} L 860 ${SURFACE - 60} L 760 ${SURFACE + 26} Z`} fill="#070C0B" />
        </svg>
        <Mist y={SURFACE - 90} height={240} opacity={0.45} tint="#F0DCC0" />
        <Dust count={34} seed={52} width={1080} height={900} size={2.6} tint="#FFE3BC" speed={0.5} top={300} opacity={0.8} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.6} />
      <Captions narration="y4" lead={lead} voFrames={vo} />
    </Stage>
  );
};

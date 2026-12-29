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

      {/* ---- underground: crust, mantle, and the root ---------------------- */}
      <Layer p={1}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: SURFACE - 4, height: 120, background: '#3A2A1E' }} />
        <Strata top={SURFACE + 10} height={240} color="#2E2118" tint="#FFE0B8" seed={4} lines={11} />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: SURFACE + 108,
            height: 150,
            background: 'linear-gradient(180deg, rgba(58,42,30,0.9) 0%, rgba(74,42,24,0.6) 60%, rgba(74,42,24,0) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: SURFACE + 250,
            height: 1700,
            background: 'linear-gradient(180deg, #4A2A18 0%, #542E18 22%, #5E3418 46%, #452310 72%, #221106 100%)',
          }}
        />
        {/* mottled mantle texture */}
        <svg width={1080} height={2100} style={{ position: 'absolute', left: 0, top: SURFACE + 240 }} viewBox="0 0 1080 2100">
          {Array.from({ length: 60 }, (_, i) => {
            const x = (i * 173) % 1080;
            const y = 40 + ((i * 211) % 1900);
            const r = 40 + ((i * 37) % 130);
            return (
              <ellipse
                key={`t-${i}`}
                cx={x}
                cy={y}
                rx={r}
                ry={r * (0.4 + ((i % 5) * 0.1))}
                fill={i % 3 === 0 ? '#FFB070' : i % 3 === 1 ? '#2A1408' : '#8A4518'}
                opacity={0.05 + (i % 4) * 0.012}
                style={{ filter: 'blur(18px)' }}
              />
            );
          })}
          {/* deep cracks */}
          {Array.from({ length: 14 }, (_, i) => {
            const x0 = (i * 149) % 1080;
            const wob = Math.sin(frame / 200 + i) * 8;
            return (
              <path
                key={`c-${i}`}
                d={`M ${x0} 0 Q ${x0 + 40 + wob} ${260 + i * 12} ${x0 - 20 + wob} ${520 + i * 16} Q ${x0 + 30} ${760 + i * 20} ${x0 + 10} ${1000}`}
                stroke="#1A0C05"
                strokeOpacity={0.22}
                strokeWidth={2 + (i % 3)}
                fill="none"
              />
            );
          })}
        </svg>

        <svg width={1080} height={2100} style={{ position: 'absolute', left: 0, top: SURFACE }} viewBox="0 0 1080 2100">
          <defs>
            <linearGradient id="rootGrad" x1="0.2" y1="0" x2="0.85" y2="1">
              <stop offset="0%" stopColor="#3C2A1E" />
              <stop offset="40%" stopColor="#2E2018" />
              <stop offset="100%" stopColor="#160D08" />
            </linearGradient>
            <linearGradient id="flankL" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#000000" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#000000" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="flankR" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#000000" stopOpacity={0.42} />
              <stop offset="100%" stopColor="#000000" stopOpacity={0} />
            </linearGradient>
            <clipPath id="rootClip">
              <path d="M 208 0 Q 226 430 330 782 Q 430 1090 534 1214 Q 618 1078 726 764 Q 838 420 872 0 Z" />
            </clipPath>
          </defs>
          {/* the root mass: mirror of the peak, with a rough edge */}
          <path d="M 208 0 Q 226 430 330 782 Q 430 1090 534 1214 Q 618 1078 726 764 Q 838 420 872 0 Z" fill="url(#rootGrad)" />
          <g clipPath="url(#rootClip)">
            {Array.from({ length: 17 }, (_, i) => (
              <path
                key={i}
                d={`M 160 ${40 + i * 76} Q 540 ${96 + i * 76} 920 ${20 + i * 74}`}
                stroke="#FFE0B8"
                strokeOpacity={0.04 + (i % 3) * 0.016}
                strokeWidth={2 + (i % 4)}
                fill="none"
              />
            ))}
            {Array.from({ length: 24 }, (_, i) => (
              <ellipse
                key={`rt-${i}`}
                cx={230 + ((i * 97) % 620)}
                cy={80 + ((i * 151) % 1050)}
                rx={30 + (i % 4) * 22}
                ry={18 + (i % 3) * 14}
                fill={i % 2 ? '#000000' : '#FFB070'}
                opacity={0.06}
                style={{ filter: 'blur(10px)' }}
              />
            ))}
          </g>
          {/* volume: flanks fall away, waist keeps a little light */}
          <g clipPath="url(#rootClip)">
            <rect x={180} y={0} width={150} height={1240} fill="url(#flankL)" />
            <rect x={740} y={0} width={180} height={1240} fill="url(#flankR)" />
            <rect x={180} y={0} width={760} height={160} fill="#000" opacity={0.22} style={{ filter: 'blur(26px)' }} />
            {Array.from({ length: 210 }, (_, i) => {
              const sx = 210 + ((i * 733) % 660);
              const sy = 30 + ((i * 397) % 1150);
              const sr = 0.9 + ((i * 13) % 5) * 0.55;
              return <circle key={`g-${i}`} cx={sx} cy={sy} r={sr} fill={i % 3 ? '#0E0805' : '#FFD2A0'} opacity={0.16 + (i % 4) * 0.05} />;
            })}
          </g>
          {/* rim light down the flanks */}
          <path d="M 208 0 Q 226 430 330 782 Q 430 1090 534 1214" stroke="#FFB870" strokeOpacity={0.42} strokeWidth={5} fill="none" />
          <path d="M 872 0 Q 838 420 726 764 Q 618 1078 534 1214" stroke="#FFD2A0" strokeOpacity={0.2} strokeWidth={3} fill="none" />
          {/* contact shadow where the root meets the crust */}
          <ellipse cx={540} cy={40} rx={340} ry={34} fill="#000" opacity={0.28} />
          {/* heat at depth */}
          <ellipse cx={540} cy={1290} rx={430} ry={130} fill="#FF8A3C" opacity={0.1 + heat * 0.05} style={{ filter: 'blur(30px)' }} />
        </svg>
        <Dust count={26} seed={52} width={1080} height={1200} size={2.2} tint="#FFC98A" speed={0.3} opacity={0.4} />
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

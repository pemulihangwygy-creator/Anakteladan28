import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { Dust, Mist, SeaShimmer } from '../stage/atmosphere';
import { Birds, Dunes, GrassTufts, Ridge, Stars } from '../stage/scenery';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, noise, smooth } from '../stage/motion';
import type { SceneProps } from './types';

const WORLD = 6800;

/**
 * Shot 08 — one unbroken tracking shot. The camera walks the viewer past the
 * six things the film has been about, each one a physical object in the same
 * landscape: a handprint in clay, a meteorite, a peak, a strait, a mirror of
 * sky, a single drop. Nothing is labelled; the objects glow as they pass.
 */
export const Y8: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const travel = smooth(clamp01(frame / D));
  const px = -travel * (WORLD - 1240);
  const base = camPath(frame, [
    { at: 0, px: 0, py: 60, zoom: 1.08, rot: 0.2 },
    { at: D * 0.5, px: 0, py: 20, zoom: 1.02, rot: 0 },
    { at: D, px: 0, py: -60, zoom: 0.97, rot: -0.3 },
  ]);
  const cam = drift({ ...base, px: base.px + px }, frame, 8.3, 3);

  /** 0..1 highlight for an object whose world-x is `wx`. */
  const near = (wx: number, width = 700) => {
    const screenX = wx + cam.px;
    return clamp01(1 - Math.abs(screenX - 540) / width);
  };

  return (
    <Stage cam={cam} background="#0B1016">
      {/* ---- sky --------------------------------------------------------- */}
      <Layer p={0.12} dof={1.8}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #0A1020 0%, #17233A 30%, #3C4356 52%, #7A6A66 66%, #C08E62 76%, #E7BE8E 82%, #161015 100%)',
          }}
        />
        <Stars count={150} seed={41} from={-60} to={760} twinkle={0.6} opacity={0.9} />
        <Birds count={7} seed={19} y={430} spread={900} scale={1} speed={0.8} />
      </Layer>

      {/* ---- far range ---------------------------------------------------- */}
      <Layer p={0.34} dof={2.6}>
        <Ridge seed={43} y={1120} amp={300} color="#3A4351" peaks={3} jagged={0.7} sill={1300} x0={-200} x1={WORLD} opacity={0.9} />
        <Ridge seed={51} y={1180} amp={210} color="#2A323E" peaks={5} jagged={1} sill={1320} x0={-200} x1={WORLD} />
        <Mist y={1080} height={300} opacity={0.35} tint="#E0CFBB" />
      </Layer>

      {/* ---- the world the camera walks through ---------------------------- */}
      <Layer p={1}>
        <svg width={WORLD} height={1920} viewBox={`0 0 ${WORLD} 1920`} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs>
            <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3C3228" />
              <stop offset="40%" stopColor="#2A231C" />
              <stop offset="100%" stopColor="#14100D" />
            </linearGradient>
            <linearGradient id="water8" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#33565F" />
              <stop offset="100%" stopColor="#0E262D" />
            </linearGradient>
          </defs>

          {/* continuous ground */}
          <path
            d={`M -200 1300 Q 300 1260 800 1300 Q 1400 1340 2000 1290 Q 2600 1240 3200 1300 Q 3800 1360 4400 1300 Q 5000 1240 5600 1300 Q 6200 1350 ${WORLD} 1300 L ${WORLD} 1920 L -200 1920 Z`}
            fill="url(#ground)"
          />

          {/* 1 — a handprint pressed into wet clay */}
          <g transform="translate(760 1322)" opacity={0.95}>
            <ellipse cx={0} cy={0} rx={132} ry={58} fill="#1B1510" opacity={0.85} />
            <path
              d="M -52 6 Q -46 -34 -26 -36 Q -12 -38 -12 -18 L -10 10 Q -2 -30 16 -30 Q 30 -30 28 -8 L 24 12 Q 34 -18 50 -14 Q 62 -10 54 12 Q 44 30 20 34 Q -20 40 -44 28 Z"
              fill="#0E0A08"
            />
            {[-2, 12, 26, 40].map((dy, i) => (
              <path
                key={i}
                d={`M -44 ${dy} Q 0 ${dy + 6} 48 ${dy - 2}`}
                stroke="#FFD9A8"
                strokeOpacity={0.12 + near(760) * 0.5}
                strokeWidth={2.4}
                fill="none"
              />
            ))}
            <ellipse cx={0} cy={0} rx={150} ry={70} fill="none" stroke="#FFD2A0" strokeOpacity={0.1 * near(760)} strokeWidth={2} />
          </g>

          {/* 2 — a meteorite half buried in the sand */}
          <g transform="translate(1720 1330)" opacity={0.96}>
            <ellipse cx={6} cy={26} rx={120} ry={26} fill="#0A0806" opacity={0.6} />
            <path d="M -86 22 Q -78 -52 -12 -66 Q 62 -74 84 -18 Q 96 20 60 30 Q -20 44 -86 22 Z" fill="#1E1A18" />
            <path d="M -70 -6 Q -20 -44 56 -34" stroke="#8A7A70" strokeOpacity={0.3} strokeWidth={3} fill="none" />
            <path d="M -40 12 Q 4 -18 48 6" stroke="#FF7B34" strokeOpacity={0.25 + near(1720) * 0.6} strokeWidth={3.4} fill="none" />
            <path d="M -22 -30 Q 18 -44 40 -22" stroke="#FFB25E" strokeOpacity={0.15 + near(1720) * 0.45} strokeWidth={2} fill="none" />
          </g>

          {/* 3 — the peak */}
          <g opacity={1}>
            <path d="M 2140 1300 L 2420 880 L 2530 1010 L 2620 900 L 2860 1300 Z" fill="#232B33" />
            <path d="M 2420 880 L 2470 950 L 2430 1000 L 2380 940 Z" fill="#E6EDF2" opacity={0.85} />
            <path d="M 2500 960 L 2560 1010 L 2520 1040 L 2470 1000 Z" fill="#D6E2E8" opacity={0.7} />
            <path d="M 2420 880 L 2530 1010" stroke="#FFE2BC" strokeOpacity={0.3 + near(2500) * 0.4} strokeWidth={3} fill="none" />
          </g>

          {/* 4 — the strait: two waters side by side */}
          <g>
            <path d="M 3260 1300 Q 3400 1290 3560 1302 L 3620 1920 L 3200 1920 Z" fill="url(#water8)" />
            <path d="M 3560 1302 Q 3700 1290 3840 1300 L 3900 1920 L 3620 1920 Z" fill="#17333A" />
            <line x1={3560} y1={1302} x2={3620} y2={1920} stroke="#CFEFF6" strokeOpacity={0.2 + near(3590) * 0.55} strokeWidth={3} />
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={`M 3260 ${1370 + i * 120} Q 3440 ${1350 + i * 120} 3600 ${1380 + i * 120}`}
                stroke="#BFE6EE"
                strokeOpacity={0.09}
                strokeWidth={2}
                fill="none"
              />
            ))}
          </g>

          {/* 5 — a still pool holding the sky */}
          <g>
            <ellipse cx={4560} cy={1340} rx={280} ry={62} fill="#0C1A22" />
            <ellipse cx={4560} cy={1334} rx={264} ry={52} fill="#122634" opacity={0.9} />
            {Array.from({ length: 16 }, (_, i) => (
              <circle
                key={i}
                cx={4360 + ((i * 53) % 400)}
                cy={1320 + ((i * 31) % 32)}
                r={1.4}
                fill="#E8F1FF"
                opacity={0.2 + near(4560) * 0.6 * Math.abs(noise(i + frame / 30, i))}
              />
            ))}
            <path d="M 4400 1310 Q 4500 1290 4620 1312" stroke="#DCEBFF" strokeOpacity={0.18} strokeWidth={1.6} fill="none" />
          </g>

          {/* 6 — the drop on a leaf */}
          <g transform="translate(5480 1268)">
            <path d="M -140 40 Q -40 -30 120 -6 Q 40 60 -140 40 Z" fill="#16281F" />
            <path d="M -130 34 Q -30 -18 108 0" stroke="#3E5C46" strokeOpacity={0.5} strokeWidth={2} fill="none" />
            <ellipse cx={26} cy={18} rx={22} ry={27} fill="#CFE9E4" opacity={0.4} />
            <ellipse cx={26} cy={18} rx={16} ry={21} fill="#EAF6F4" opacity={0.5} />
            <ellipse cx={20} cy={10} rx={5} ry={6} fill="#FFFFFF" opacity={0.85} />
            <circle cx={26} cy={18} r={40 + near(5480, 400) * 12} fill="#DFF6F2" opacity={0.06 + near(5480, 400) * 0.1} />
          </g>
        </svg>
        <Dunes y={1560} amp={90} color="#100C09" seed={6} ripples opacity={0.9} />
        <GrassTufts y={1580} count={30} seed={17} color="#0A0F0C" scale={1} sway={1.2} />
      </Layer>

      {/* ---- foreground sweep --------------------------------------------- */}
      <Layer p={1.5} dof={5}>
        <svg width={WORLD} height={1920} viewBox={`0 0 ${WORLD} 1920`} style={{ position: 'absolute', left: 0, top: 0 }}>
          {Array.from({ length: 22 }, (_, i) => {
            const x = i * 320 + ((i * 71) % 90);
            return <path key={i} d={`M ${x} 1920 L ${x + 60} 1740 L ${x + 130} 1920 Z`} fill="#080A0A" opacity={0.9} />;
          })}
        </svg>
        <Dust count={30} seed={91} width={1080} height={900} size={2.2} top={420} tint="#FFE0BE" speed={0.4} opacity={0.7} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.6} />
      <Captions narration="y8" lead={lead} voFrames={vo} />
    </Stage>
  );
};

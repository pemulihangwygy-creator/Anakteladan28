import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { Dust, Mist } from '../stage/atmosphere';
import { Birds, GrassTufts, Stars } from '../stage/scenery';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, noise, smooth } from '../stage/motion';
import type { SceneProps } from './types';

const WORLD = 6600;

const rnd = (n: number) => {
  const x = Math.sin(n * 78.233 + 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Shot 08 — a single tracking shot through a dusk valley. Six physical things
 * pass the lens in order: a handprint in clay, a meteorite, a peak, a strait, a
 * pool holding the sky, and a drop hanging from a leaf. No labels, no cards.
 */
export const Y8: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const travel = smooth(clamp01(frame / D));
  const pan = -travel * (WORLD - 1100);
  const base = camPath(frame, [
    { at: 0, px: 0, py: 40, zoom: 1.06, rot: 0.15 },
    { at: D * 0.5, px: 0, py: 10, zoom: 1.02, rot: 0 },
    { at: D, px: 0, py: -50, zoom: 0.98, rot: -0.2 },
  ]);
  const cam = drift({ ...base, px: base.px + pan }, frame, 8.3, 2.5);

  /** how close a world-x point is to the centre of frame, 0..1 */
  const near = (wx: number, reach = 620) => clamp01(1 - Math.abs(wx + cam.px - 540) / reach);

  // ridge silhouette for the far range, generated once for the whole world
  const farPts = Array.from({ length: 90 }, (_, i) => {
    const x = (i / 89) * WORLD;
    const h =
      Math.sin((i / 89) * Math.PI * 7.2 + 1.4) * 0.5 +
      Math.sin((i / 89) * Math.PI * 17.1 + 0.6) * 0.3 +
      (rnd(i) - 0.5) * 0.4;
    return `${x},${1180 - 240 * (0.55 + h * 0.45)}`;
  }).join(' ');

  return (
    <Stage cam={cam} background="#0A0F16">
      {/* ---- sky --------------------------------------------------------- */}
      <Layer p={0.1} dof={2} style={{ inset: -60 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #070C18 0%, #14203A 26%, #35405A 46%, #6E6470 62%, #B98A62 74%, #E3B888 80%, #2A2028 90%, #0E0B10 100%)',
          }}
        />
        <Stars count={170} seed={41} from={-80} to={900} twinkle={0.55} opacity={0.85} />
        <Birds count={7} seed={19} y={520} spread={940} scale={1} speed={0.7} />
      </Layer>

      {/* ---- far range ---------------------------------------------------- */}
      <Layer p={0.32} dof={3}>
        <svg width={WORLD} height={1920} viewBox={`0 0 ${WORLD} 1920`} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={`0,1920 ${farPts} ${WORLD},1920`} fill="#39414F" opacity={0.9} />
          <polygon points={`0,1920 ${farPts} ${WORLD},1920`} fill="none" />
          <rect x={0} y={1260} width={WORLD} height={660} fill="#2A313D" />
        </svg>
        <Mist y={1120} height={320} opacity={0.32} tint="#E6D2B8" />
      </Layer>

      {/* ---- the valley floor and its six objects -------------------------- */}
      <Layer p={1}>
        <svg width={WORLD} height={1920} viewBox={`0 0 ${WORLD} 1920`} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs>
            <linearGradient id="floor8" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4A3B2C" />
              <stop offset="26%" stopColor="#33281F" />
              <stop offset="100%" stopColor="#150F0C" />
            </linearGradient>
            <linearGradient id="water8" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3A6470" />
              <stop offset="100%" stopColor="#0D262E" />
            </linearGradient>
          </defs>

          {/* valley floor, undulating */}
          <path
            d={`M -100 1340 Q 500 1290 1100 1330 Q 1700 1372 2300 1320 Q 2900 1268 3500 1326
                Q 4100 1384 4700 1328 Q 5300 1272 5900 1330 Q 6300 1362 ${WORLD} 1334 L ${WORLD} 1920 L -100 1920 Z`}
            fill="url(#floor8)"
          />
          {/* soft grain lines on the floor */}
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d={`M -60 ${1400 + i * 40} Q ${WORLD / 3} ${1370 + i * 40} ${WORLD / 1.6} ${1410 + i * 40} T ${WORLD} ${1380 + i * 40}`}
              stroke="#FFFFFF"
              strokeOpacity={0.02}
              strokeWidth={3}
              fill="none"
            />
          ))}

          {/* 01 · a handprint pressed into wet clay (x 780) */}
          <g transform="translate(780 1352)">
            <ellipse cx={0} cy={0} rx={150} ry={62} fill="#1A130E" opacity={0.9} />
            <ellipse cx={0} cy={-6} rx={126} ry={48} fill="#120D09" />
            <path
              d="M -54 10 Q -50 -28 -30 -34 Q -14 -38 -14 -14 L -12 12
                 Q -4 -26 16 -26 Q 30 -26 28 -4 L 24 14
                 Q 36 -14 50 -10 Q 62 -6 54 14 Q 44 32 18 36 Q -22 42 -46 30 Z"
              fill="#0A0705"
            />
            {[-4, 10, 24, 38].map((dy, i) => (
              <path key={i} d={`M -46 ${dy} Q 0 ${dy + 6} 50 ${dy - 3}`} stroke="#FFD9A8" strokeOpacity={0.1 + near(780) * 0.42} strokeWidth={2.2} fill="none" />
            ))}
          </g>

          {/* 02 · a meteorite half buried in sand (x 1680) */}
          <g transform="translate(1680 1356)" opacity={0.98}>
            <ellipse cx={8} cy={30} rx={130} ry={26} fill="#0A0806" opacity={0.6} />
            <path d="M -92 26 Q -84 -56 -14 -72 Q 66 -82 90 -20 Q 102 22 64 34 Q -22 48 -92 26 Z" fill="#1C1916" />
            <path d="M -74 -8 Q -20 -48 60 -38" stroke="#8A7A70" strokeOpacity={0.3} strokeWidth={3} fill="none" />
            <path d="M -44 14 Q 4 -18 52 8" stroke="#FF7B34" strokeOpacity={0.2 + near(1680) * 0.6} strokeWidth={3.4} fill="none" />
            <path d="M -24 -34 Q 20 -48 44 -24" stroke="#FFB25E" strokeOpacity={0.14 + near(1680) * 0.4} strokeWidth={2} fill="none" />
          </g>

          {/* 03 · a peak (x 2520) */}
          <g>
            <path d="M 2140 1340 L 2420 830 L 2544 962 L 2646 848 L 2900 1340 Z" fill="#242C34" />
            <path d="M 2420 830 L 2476 906 L 2436 952 L 2382 892 Z" fill="#E9EFF3" opacity={0.9} />
            <path d="M 2544 962 L 2600 1016 L 2560 1048 L 2508 1004 Z" fill="#DAE4EA" opacity={0.75} />
            <path d="M 2420 830 L 2544 962" stroke="#FFE2BC" strokeOpacity={0.3 + near(2520) * 0.45} strokeWidth={3} fill="none" />
            {Array.from({ length: 5 }, (_, i) => (
              <path key={i} d={`M ${2180 + i * 150} ${1300 - i * 40} Q ${2260 + i * 150} ${1270 - i * 40} ${2340 + i * 150} ${1300 - i * 40}`} stroke="#FFFFFF" strokeOpacity={0.04} strokeWidth={2} fill="none" />
            ))}
          </g>

          {/* 04 · the strait, two waters (x 3400) */}
          <g>
            <path d="M 3200 1330 Q 3380 1318 3540 1332 L 3600 1920 L 3140 1920 Z" fill="url(#water8)" />
            <path d="M 3540 1332 Q 3700 1318 3860 1330 L 3920 1920 L 3600 1920 Z" fill="#1A3A42" />
            <path d="M 3540 1332 L 3600 1920" stroke="#CFEFF6" strokeOpacity={0.18 + near(3570) * 0.55} strokeWidth={3} />
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={`M 3180 ${1380 + i * 110} Q 3380 ${1356 + i * 110} 3560 ${1390 + i * 110}`}
                stroke="#BFE6EE"
                strokeOpacity={0.08}
                strokeWidth={2}
                fill="none"
              />
            ))}
            <path d="M 3560 1390 Q 3720 1370 3900 1392" stroke="#BFE6EE" strokeOpacity={0.05} strokeWidth={2} fill="none" />
          </g>

          {/* 05 · a still pool holding the sky (x 4520) */}
          <g>
            <ellipse cx={4520} cy={1360} rx={300} ry={66} fill="#0C1A22" />
            <ellipse cx={4520} cy={1354} rx={284} ry={56} fill="#13293A" opacity={0.95} />
            {Array.from({ length: 22 }, (_, i) => (
              <circle
                key={i}
                cx={4300 + ((i * 61) % 440)}
                cy={1330 + ((i * 29) % 34)}
                r={1.5}
                fill="#E8F1FF"
                opacity={0.18 + near(4520) * 0.55 * Math.abs(noise(i + frame / 40, i))}
              />
            ))}
            <path d="M 4340 1330 Q 4500 1304 4700 1332" stroke="#DCEBFF" strokeOpacity={0.16} strokeWidth={1.6} fill="none" />
          </g>

          {/* 06 · a drop on a leaf (x 5480) */}
          <g transform="translate(5480 1300)">
            <path d="M -170 46 Q -50 -38 140 -8 Q 50 66 -170 46 Z" fill="#16281F" />
            <path d="M -158 40 Q -40 -22 124 -2" stroke="#3E5C46" strokeOpacity={0.55} strokeWidth={2} fill="none" />
            <ellipse cx={30} cy={22} rx={26} ry={32} fill="#BFE0DA" opacity={0.32} />
            <ellipse cx={30} cy={22} rx={18} ry={24} fill="#EAF6F4" opacity={0.42} />
            <ellipse cx={23} cy={12} rx={6} ry={7} fill="#FFFFFF" opacity={0.85} />
            <circle cx={30} cy={22} r={44 + near(5480, 420) * 14} fill="#DFF6F2" opacity={0.05 + near(5480, 420) * 0.12} />
          </g>
        </svg>
        <GrassTufts y={1560} count={34} seed={17} color="#0B120E" scale={1.05} sway={1.2} />
      </Layer>

      {/* ---- foreground sweep --------------------------------------------- */}
      <Layer p={1.5} dof={6}>
        <svg width={WORLD} height={1920} viewBox={`0 0 ${WORLD} 1920`} style={{ position: 'absolute', left: 0, top: 0 }}>
          {Array.from({ length: 24 }, (_, i) => {
            const x = i * 290 + ((i * 71) % 90);
            return <path key={i} d={`M ${x} 1920 L ${x + 70} 1730 L ${x + 150} 1920 Z`} fill="#07090A" opacity={i % 2 ? 0.9 : 0.75} />;
          })}
        </svg>
        <Dust count={26} seed={91} width={1080} height={900} size={2.2} top={420} tint="#FFE0BE" speed={0.4} opacity={0.6} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.58} />
      <Captions narration="y8" lead={lead} voFrames={vo} />
    </Stage>
  );
};

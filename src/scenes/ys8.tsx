import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { Dust, Mist } from '../stage/atmosphere';
import { Birds, GrassTufts, Stars } from '../stage/scenery';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, noise, smooth } from '../stage/motion';
import type { SceneProps } from './types';

const WORLD = 6400;
const SPAN = WORLD - 1080;

const rnd = (n: number) => {
  const x = Math.sin(n * 78.233 + 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Shot 08 — one unbroken tracking move along a dusk valley. Six objects pass the
 * lens: a handprint in clay, a meteorite, a peak, a strait, a pool holding the
 * sky, and a drop on a leaf. The world slides; the camera only breathes.
 */
export const Y8: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const travel = smooth(clamp01(frame / D));
  const shift = -travel * SPAN;

  const base = camPath(frame, [
    { at: 0, px: 0, py: 30, zoom: 1.05, rot: 0.12 },
    { at: D * 0.5, px: 0, py: 6, zoom: 1.02, rot: 0 },
    { at: D, px: 0, py: -44, zoom: 0.99, rot: -0.18 },
  ]);
  const cam = drift(base, frame, 8.3, 2.5);

  /** how centred a world-x point is, 0..1 */
  const near = (wx: number, reach = 600) => clamp01(1 - Math.abs(wx + shift - 540) / reach);

  const farPts = Array.from({ length: 80 }, (_, i) => {
    const x = (i / 79) * WORLD;
    const h = Math.sin((i / 79) * Math.PI * 7.2 + 1.4) * 0.5 + Math.sin((i / 79) * Math.PI * 17.1) * 0.3 + (rnd(i) - 0.5) * 0.4;
    return `${x},${1210 - 250 * (0.55 + h * 0.45)}`;
  }).join(' ');

  return (
    <Stage cam={cam} background="#080C14">
      {/* ---- sky (screen space) ------------------------------------------- */}
      <Layer p={0} style={{ inset: -60 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #060A14 0%, #101B33 24%, #2C3852 42%, #5E5A66 56%, #A87C5C 68%, #D9A874 74%, #1E1A22 88%, #0A080D 100%)',
          }}
        />
        <Stars count={180} seed={41} from={-80} to={940} twinkle={0.55} />
        <Birds count={6} seed={19} y={540} spread={940} scale={1} speed={0.7} />
      </Layer>

      {/* ---- far range (slower parallax) ---------------------------------- */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: WORLD, height: 1920, transform: `translateX(${shift * 0.34}px)` }}>
        <svg width={WORLD} height={1920} viewBox={`0 0 ${WORLD} 1920`} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={`0,1920 ${farPts} ${WORLD},1920`} fill="#2A3342" />
          <polygon points={`0,1920 ${farPts} ${WORLD},1920`} fill="none" stroke="#8794A6" strokeOpacity={0.08} strokeWidth={2} />
          {/* nearer, darker range in front */}
          <path
            d={`M -100 1420 Q ${WORLD * 0.18} 1330 ${WORLD * 0.42} 1392 Q ${WORLD * 0.62} 1446 ${WORLD * 0.8} 1376 Q ${WORLD * 0.92} 1330 ${WORLD + 100} 1394 L ${WORLD + 100} 1920 L -100 1920 Z`}
            fill="#232B38"
          />
          {/* horizon haze */}
          <rect x={0} y={1300} width={WORLD} height={130} fill="#E3C39B" opacity={0.1} />
          {Array.from({ length: 26 }, (_, i) => (
            <path
              key={i}
              d={`M ${i * 260 - 100} 1300 Q ${i * 260 + 60} 1230 ${i * 260 + 240} 1296`}
              stroke="#FFFFFF"
              strokeOpacity={0.03}
              strokeWidth={3}
              fill="none"
            />
          ))}
        </svg>
      </div>
      <Mist y={1120} height={330} opacity={0.34} tint="#E6D2B8" />

      {/* ---- the valley floor --------------------------------------------- */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: WORLD, height: 1920, transform: `translateX(${shift}px)` }}>
        <svg width={WORLD} height={1920} viewBox={`0 0 ${WORLD} 1920`} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs>
            <linearGradient id="floor8" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4E3E2E" />
              <stop offset="24%" stopColor="#352A20" />
              <stop offset="100%" stopColor="#140F0C" />
            </linearGradient>
            <linearGradient id="water8" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3C6672" />
              <stop offset="100%" stopColor="#0C242C" />
            </linearGradient>
          </defs>
          <path
            d={`M -100 1352 Q 500 1300 1100 1340 Q 1700 1382 2300 1330 Q 2900 1278 3500 1336
                Q 4100 1394 4700 1338 Q 5300 1282 5900 1340 Q 6200 1368 ${WORLD} 1344 L ${WORLD} 1920 L -100 1920 Z`}
            fill="url(#floor8)"
          />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d={`M -60 ${1400 + i * 42} Q ${WORLD / 3} ${1372 + i * 42} ${WORLD / 1.6} ${1410 + i * 42} T ${WORLD} ${1380 + i * 42}`}
              stroke="#FFFFFF"
              strokeOpacity={0.03}
              strokeWidth={3}
              fill="none"
            />
          ))}
          {/* scrub and stones scattered along the valley */}
          {Array.from({ length: 90 }, (_, i) => {
            const x = (i * 71.3) % WORLD;
            const y = 1382 + ((i * 53) % 420);
            const r = 10 + ((i * 17) % 26);
            return i % 3 === 0 ? (
              <g key={`s-${i}`}>
                <ellipse cx={x} cy={y} rx={r} ry={r * 0.5} fill="#0E1116" opacity={0.7} />
                <path d={`M ${x - r * 0.7} ${y - r * 0.2} Q ${x - r * 0.2} ${y - r * 1.3} ${x + r * 0.5} ${y - r * 0.5}`} stroke="#5B6A6A" strokeOpacity={0.12} strokeWidth={2} fill="none" />
              </g>
            ) : (
              <path key={`g-${i}`} d={`M ${x} ${y} q ${4 + (i % 5)} ${-14 - (i % 6) * 3} ${10 + (i % 7)} ${-22 - (i % 9) * 2}`} stroke="#141C18" strokeWidth={2.4} fill="none" opacity={0.85} />
            );
          })}

          {/* 01 · handprint in wet clay */}
          <g transform="translate(760 1372)">
            <ellipse cx={0} cy={0} rx={152} ry={60} fill="#1B1410" opacity={0.92} />
            <ellipse cx={0} cy={-4} rx={128} ry={46} fill="#120D09" />
            <path
              d="M -56 8 Q -52 -30 -32 -36 Q -16 -40 -16 -16 L -14 10
                 Q -6 -28 14 -28 Q 28 -28 26 -6 L 22 12
                 Q 34 -16 48 -12 Q 60 -8 52 12 Q 42 30 16 34 Q -24 40 -48 28 Z"
              fill="#090604"
            />
            {[-6, 8, 22, 36].map((dy, i) => (
              <path key={i} d={`M -48 ${dy} Q 0 ${dy + 6} 52 ${dy - 3}`} stroke="#FFD9A8" strokeOpacity={0.08 + near(760) * 0.45} strokeWidth={2.2} fill="none" />
            ))}
          </g>

          {/* 02 · meteorite */}
          <g transform="translate(1660 1382)" opacity={0.98}>
            <ellipse cx={8} cy={30} rx={132} ry={24} fill="#0A0806" opacity={0.62} />
            <path d="M -92 26 Q -84 -56 -14 -72 Q 66 -82 90 -20 Q 102 22 64 34 Q -22 48 -92 26 Z" fill="#1B1815" />
            <path d="M -74 -8 Q -20 -48 60 -38" stroke="#8A7A70" strokeOpacity={0.28} strokeWidth={3} fill="none" />
            <path d="M -44 14 Q 4 -18 52 8" stroke="#FF7B34" strokeOpacity={0.18 + near(1660) * 0.6} strokeWidth={3.2} fill="none" />
            <path d="M -24 -34 Q 20 -48 44 -24" stroke="#FFB25E" strokeOpacity={0.12 + near(1660) * 0.4} strokeWidth={2} fill="none" />
          </g>

          {/* 03 · the peak */}
          <g>
            <path d="M 2120 1360 L 2410 812 L 2530 950 L 2640 830 L 2900 1360 Z" fill="#242C36" />
            <path d="M 2410 812 L 2468 892 L 2428 940 L 2372 876 Z" fill="#EAEFF3" opacity={0.92} />
            <path d="M 2530 950 L 2588 1006 L 2548 1038 L 2494 994 Z" fill="#DBE5EB" opacity={0.78} />
            <path d="M 2410 812 L 2530 950" stroke="#FFE2BC" strokeOpacity={0.28 + near(2510) * 0.45} strokeWidth={3} fill="none" />
            <path d="M 2640 830 L 2720 940" stroke="#FFD2A0" strokeOpacity={0.12} strokeWidth={2} fill="none" />
            {Array.from({ length: 5 }, (_, i) => (
              <path
                key={i}
                d={`M ${2160 + i * 160} ${1320 - i * 44} Q ${2250 + i * 160} ${1286 - i * 44} ${2340 + i * 160} ${1320 - i * 44}`}
                stroke="#FFFFFF"
                strokeOpacity={0.04}
                strokeWidth={2}
                fill="none"
              />
            ))}
          </g>

          {/* 04 · the strait: seen from a headland, two seas refusing to mix */}
          <g>
            <defs>
              <linearGradient id="seaA8" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#356B62" />
                <stop offset="38%" stopColor="#1A3E38" />
                <stop offset="100%" stopColor="#0C1E1E" />
              </linearGradient>
              <linearGradient id="seaB8" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B3944" />
                <stop offset="45%" stopColor="#10242B" />
                <stop offset="100%" stopColor="#071216" />
              </linearGradient>
              <linearGradient id="seaFade8" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#000" stopOpacity={0} />
                <stop offset="18%" stopColor="#fff" stopOpacity={1} />
                <stop offset="82%" stopColor="#fff" stopOpacity={1} />
                <stop offset="100%" stopColor="#000" stopOpacity={0} />
              </linearGradient>
              <mask id="seaMask8">
                <rect x={2790} y={1348} width={1470} height={460} fill="url(#seaFade8)" />
              </mask>
            </defs>

            <g mask="url(#seaMask8)">
              <rect x={2820} y={1352} width={730} height={452} fill="url(#seaA8)" />
              <rect x={3550} y={1352} width={710} height={452} fill="url(#seaB8)" />
              {/* the boundary: a thread of foam running away to the horizon */}
              <rect x={3544} y={1352} width={12} height={452} fill="#CFEFF6" opacity={0.07 + near(3550) * 0.16} style={{ filter: 'blur(5px)' }} />
              <rect x={3549} y={1352} width={3} height={452} fill="#EAFBFF" opacity={0.1 + near(3550) * 0.35} style={{ filter: 'blur(1.5px)' }} />

              {/* swells: each sea keeps its own rhythm */}
              {Array.from({ length: 9 }, (_, i) => (
                <path
                  key={`a-${i}`}
                  d={`M 2820 ${1400 + i * 62} Q 3120 ${1386 + i * 62} 3420 ${1406 + i * 62} T 3550 ${1396 + i * 62}`}
                  stroke="#BFE6EE"
                  strokeOpacity={0.085 - i * 0.006}
                  strokeWidth={1.6 + (i % 3)}
                  fill="none"
                  style={{ filter: 'blur(1.6px)' }}
                />
              ))}
              {Array.from({ length: 7 }, (_, i) => (
                <path
                  key={`b-${i}`}
                  d={`M 3560 ${1418 + i * 78} Q 3830 ${1404 + i * 78} 4080 ${1424 + i * 78}`}
                  stroke="#9FC9D6"
                  strokeOpacity={0.055 - i * 0.005}
                  strokeWidth={2 + (i % 2)}
                  fill="none"
                  style={{ filter: 'blur(2.4px)' }}
                />
              ))}
              {/* reflection of the far range, so the surface reads as water */}
              <path d="M 2820 1352 Q 3100 1352 3200 1400 Q 3060 1418 2820 1406 Z" fill="#0B1218" opacity={0.5} style={{ filter: 'blur(6px)' }} />
              <path d="M 3550 1352 Q 3800 1352 3950 1408 Q 3720 1424 3550 1402 Z" fill="#081014" opacity={0.5} style={{ filter: 'blur(6px)' }} />
              {/* haze where the water meets the sky */}
              <rect x={2820} y={1352} width={1440} height={76} fill="#8FA8B4" opacity={0.1} style={{ filter: 'blur(12px)' }} />
            </g>

            {/* dry stone shore the camera stands on */}
            <path d="M 2820 1960 L 2820 1806 Q 3000 1772 3180 1812 Q 3360 1852 3520 1830 L 3520 1960 Z" fill="#241D15" />
            <path d="M 2820 1806 Q 3000 1772 3180 1812 Q 3360 1852 3520 1830" stroke="#FFD9AE" strokeOpacity={0.12} strokeWidth={2.4} fill="none" />
            <path d="M 3560 1802 Q 3740 1770 3920 1808 Q 4080 1842 4240 1814 L 4240 1960 L 3560 1960 Z" fill="#1E1811" />

            {/* distant islet so the horizon is not a straight rule */}
            <path d="M 3150 1390 Q 3226 1362 3300 1386 Q 3262 1392 3228 1396 Z" fill="#151D22" opacity={0.9} />
          </g>

          {/* 05 · the pool holding the sky */}
          <g>
            <ellipse cx={4500} cy={1372} rx={300} ry={64} fill="#0C1A22" />
            <ellipse cx={4500} cy={1366} rx={284} ry={54} fill="#142A3C" opacity={0.96} />
            {Array.from({ length: 22 }, (_, i) => (
              <circle
                key={i}
                cx={4280 + ((i * 61) % 440)}
                cy={1342 + ((i * 29) % 32)}
                r={1.5}
                fill="#E8F1FF"
                opacity={0.16 + near(4500) * 0.55 * Math.abs(noise(i + frame / 40, i))}
              />
            ))}
            <path d="M 4320 1342 Q 4500 1316 4700 1344" stroke="#DCEBFF" strokeOpacity={0.15} strokeWidth={1.6} fill="none" />
          </g>

          {/* 06 · the drop on a leaf */}
          <g transform="translate(5440 1310)">
            <path d="M -176 48 Q -52 -40 146 -8 Q 52 68 -176 48 Z" fill="#16281F" />
            <path d="M -164 42 Q -42 -24 130 -2" stroke="#3E5C46" strokeOpacity={0.55} strokeWidth={2} fill="none" />
            <ellipse cx={32} cy={24} rx={27} ry={33} fill="#BFE0DA" opacity={0.3} />
            <ellipse cx={32} cy={24} rx={19} ry={25} fill="#EAF6F4" opacity={0.4} />
            <ellipse cx={24} cy={13} rx={6} ry={7} fill="#FFFFFF" opacity={0.85} />
            <circle cx={32} cy={24} r={44 + near(5440, 420) * 14} fill="#DFF6F2" opacity={0.05 + near(5440, 420) * 0.12} />
          </g>
        </svg>
        <GrassTufts y={1858} count={26} seed={17} color="#0B120E" scale={1.05} sway={1.2} />
      </div>

      {/* ---- foreground rocks (fast parallax) ------------------------------ */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: WORLD, height: 1920, transform: `translateX(${shift * 1.35}px)` }}>
        <svg width={WORLD} height={1920} viewBox={`0 0 ${WORLD} 1920`} style={{ position: 'absolute', left: 0, top: 0 }}>
          {Array.from({ length: 26 }, (_, i) => {
            const x = i * 268 + ((i * 71) % 90);
            const h = 130 + ((i * 37) % 90);
            return (
              <g key={i}>
                <path d={`M ${x - 40} 1920 Q ${x + 10} ${1920 - h * 0.5} ${x + 30} ${1920 - h} Q ${x + 90} ${1920 - h * 0.4} ${x + 130} 1920 Z`} fill="#07090A" />
                <path d={`M ${x + 30} ${1920 - h} Q ${x + 90} ${1920 - h * 0.4} ${x + 130} 1920`} stroke="#6E7C86" strokeOpacity={0.1} strokeWidth={2.5} fill="none" />
              </g>
            );
          })}
        </svg>
      </div>
      <Dust count={26} seed={91} width={1080} height={900} size={2.2} top={420} tint="#FFE0BE" speed={0.4} opacity={0.6} />

      <CaptionScrim />
      <Vignette strength={0.58} />
      <Captions narration="y8" lead={lead} voFrames={vo} />
    </Stage>
  );
};

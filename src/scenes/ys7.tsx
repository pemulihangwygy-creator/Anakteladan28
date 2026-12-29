import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { Dust, Mist, Rain, Shaft } from '../stage/atmosphere';
import { CloudBank, GrassTufts, Leaf, Pines, Ridge } from '../stage/scenery';
import { Waterfall } from '../stage/figures';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, noise, smooth } from '../stage/motion';
import type { SceneProps } from './types';

const RIM_Y = 1196; // crest of the hillside
const LIP_Y = 1214; // where the water leaves the rock
const POOL_Y = 1572;
const SEA_Y = 1652;

/**
 * Shot 07 — the cycle as weather on one hillside. Rain rides the ridge, water
 * collects in a notch, pours over the lip, widens in the pool and runs out to
 * sea; the same water lifts back into the storm behind the sun.
 */
export const Y7: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: 0, py: 250, zoom: 1.08, rot: 0.2 },
    { at: D * 0.45, px: 0, py: 40, zoom: 1.03, rot: 0 },
    { at: D * 0.8, px: -14, py: -150, zoom: 0.99, rot: -0.22 },
    { at: D, px: -22, py: -268, zoom: 0.96, rot: -0.36 },
  ]);
  const cam = drift(base, frame, 7.1, 3);

  const rainOn = smooth(clamp01((frame - D * 0.06) / (D * 0.26)));
  const sunBreak = smooth(clamp01((frame - D * 0.42) / (D * 0.4)));

  // water running along the notch before it spills
  const flow = 0.6 + 0.4 * Math.sin((frame / 40) * Math.PI);

  return (
    <Stage cam={cam} background="#0A1218">
      {/* ---- storm sky --------------------------------------------------- */}
      <Layer p={0.14} dof={2.5} style={{ inset: -60 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #131E28 0%, #22303B 24%, #46545E 44%, #7C7A74 58%, #A78C6E 70%, #2A262A 84%, #0C141A 100%)',
          }}
        />
        <CloudBank y={280} seed={4} tint="#657079" scale={1.7} opacity={0.92} speed={0.55} count={9} />
        <CloudBank y={160} seed={9} tint="#828C93" scale={1.2} opacity={0.5} speed={0.95} count={7} />
        <div
          style={{
            position: 'absolute',
            left: 596,
            top: 156,
            width: 480,
            height: 480,
            borderRadius: '50%',
            background: 'radial-gradient(circle, #FFEFCC 0%, #FFC987 25%, rgba(255,180,110,0.18) 55%, transparent 74%)',
            opacity: 0.16 + sunBreak * 0.6,
            filter: 'blur(18px)',
          }}
        />
        <Shaft x={450} y={200} width={430} height={1450} angle={14} strength={0.1 + sunBreak * 0.16} seed={2} color="#FFE0B0" />
        <Rain count={130} seed={13} speed={1.1} intensity={rainOn} area={[0, 100, 1200, 1350]} tilt={8} />
      </Layer>

      {/* ---- ridge line --------------------------------------------------- */}
      <Layer p={0.4} dof={2}>
        <Ridge seed={23} y={1020} amp={330} color="#283740" peaks={2} jagged={0.8} opacity={0.95} />
        <Ridge seed={11} y={1100} amp={250} color="#1B272E" peaks={3} jagged={1.1} />
        <Mist y={950} height={320} opacity={0.55} tint="#CBD6DA" />
        <Rain count={70} seed={27} speed={0.9} intensity={rainOn * 0.85} area={[0, 420, 1100, 740]} tilt={6} />
      </Layer>

      {/* ---- the hillside, the notch, the pool, the sea -------------------- */}
      <Layer p={1}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="slope7" x1="0.1" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#31403C" />
              <stop offset="28%" stopColor="#22302E" />
              <stop offset="64%" stopColor="#172321" />
              <stop offset="100%" stopColor="#0C1514" />
            </linearGradient>
            <linearGradient id="pool7" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2C6A74" />
              <stop offset="100%" stopColor="#123C46" />
            </linearGradient>
            <linearGradient id="sea7" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#255F6B" />
              <stop offset="42%" stopColor="#133C46" />
              <stop offset="100%" stopColor="#07202A" />
            </linearGradient>
            <clipPath id="slopeClip">
              <path d={`M -80 1160 Q 150 1050 340 1096 Q 470 1128 566 1192 L 566 1640 L -80 1640 Z`} />
            </clipPath>
          </defs>

          {/* hillside mass */}
          <path d={`M -80 1160 Q 150 1050 340 1096 Q 470 1128 566 1192 L 566 1640 L -80 1640 Z`} fill="url(#slope7)" />
          {/* rock grain on the slope */}
          <g clipPath="url(#slopeClip)">
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                d={`M -60 ${1210 + i * 34} Q 200 ${1250 + i * 34} 560 ${1200 + i * 30}`}
                stroke="#FFFFFF"
                strokeOpacity={0.035}
                strokeWidth={2 + (i % 3)}
                fill="none"
              />
            ))}
            {/* boulders */}
            {[
              { x: 120, y: 1330, r: 42 },
              { x: 250, y: 1420, r: 54 },
              { x: 60, y: 1500, r: 60 },
              { x: 400, y: 1360, r: 34 },
            ].map((b, i) => (
              <g key={`bo-${i}`}>
                <ellipse cx={b.x} cy={b.y} rx={b.r} ry={b.r * 0.66} fill="#0A1211" />
                <path d={`M ${b.x - b.r} ${b.y} Q ${b.x - b.r * 0.5} ${b.y - b.r * 0.8} ${b.x + b.r * 0.4} ${b.y - b.r * 0.5}`} stroke="#6E8A84" strokeOpacity={0.14} strokeWidth={2.5} fill="none" />
              </g>
            ))}
          </g>

          {/* the notch where water gathers */}
          <path d={`M 500 1188 Q 540 1172 582 1196 L 590 1232 Q 540 1252 496 1230 Z`} fill="#1A2724" />
          <path d={`M 506 1192 Q 540 1178 578 1198`} stroke="#CFE8EC" strokeOpacity={0.28 * flow} strokeWidth={3} fill="none" />

          {/* pool */}
          <path d={`M 250 ${POOL_Y} Q 470 ${POOL_Y - 62} 700 ${POOL_Y - 30} Q 860 ${POOL_Y - 8} 930 ${POOL_Y + 18} L 930 ${POOL_Y + 150} L 250 ${POOL_Y + 150} Z`} fill="url(#pool7)" />
          <path d={`M 250 ${POOL_Y} Q 470 ${POOL_Y - 62} 700 ${POOL_Y - 30} Q 860 ${POOL_Y - 8} 930 ${POOL_Y + 18}`} stroke="#BFE4EA" strokeOpacity={0.3} strokeWidth={2.6} fill="none" />
          {/* ripples */}
          {Array.from({ length: 7 }, (_, i) => {
            const p = (frame / 90 + i * 0.3) % 1;
            return (
              <ellipse
                key={`r-${i}`}
                cx={566}
                cy={POOL_Y + 6}
                rx={30 + p * 190}
                ry={8 + p * 34}
                fill="none"
                stroke="#DFF4F8"
                strokeOpacity={(1 - p) * 0.14}
                strokeWidth={2}
              />
            );
          })}

          {/* sea */}
          <path d={`M -80 ${SEA_Y} Q 260 ${SEA_Y - 16} 640 ${SEA_Y + 6} Q 900 ${SEA_Y + 20} 1160 ${SEA_Y - 4} L 1160 1920 L -80 1920 Z`} fill="url(#sea7)" />
          <path d={`M -80 ${SEA_Y} Q 260 ${SEA_Y - 16} 640 ${SEA_Y + 6} Q 900 ${SEA_Y + 20} 1160 ${SEA_Y - 4}`} stroke="#CFECF2" strokeOpacity={0.26} strokeWidth={2.4} fill="none" />
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={`w-${i}`}
              d={`M ${-40 + i * 82 + Math.sin(frame / 60 + i) * 8} ${SEA_Y + 26 + i * 18} Q ${80 + i * 82} ${SEA_Y + 16 + i * 18} ${200 + i * 82} ${SEA_Y + 28 + i * 18}`}
              stroke="#BFE6EE"
              strokeOpacity={0.07}
              strokeWidth={2}
              fill="none"
            />
          ))}
          {/* shoreline foam */}
          <path d={`M -80 ${SEA_Y + 2} Q 260 ${SEA_Y - 14} 640 ${SEA_Y + 8}`} stroke="#FFFFFF" strokeOpacity={0.14} strokeWidth={5} fill="none" style={{ filter: 'blur(2px)' }} />
        </svg>

        <Waterfall x={566} lipY={LIP_Y} floorY={POOL_Y + 8} width={132} spray={1.05} tint="#E2F2F5" />
        <Pines count={6} seed={3} y={RIM_Y - 4} scale={0.9} color="#0A1412" spread={560} />
      </Layer>

      {/* ---- grass along the crest, clipped so it never floats --------------- */}
      <Layer p={1}>
        <div style={{ position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 0 0, 1080 0, 1080 1240, 566 1200, 340 1100, 150 1058, 0 1164)' }}>
          <GrassTufts y={RIM_Y + 6} count={28} seed={21} color="#16261F" scale={0.8} sway={1.7} />
        </div>
      </Layer>

      {/* ---- evaporation ---------------------------------------------------- */}
      <Layer p={1.25} dof={3}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }} opacity={0.5}>
          {Array.from({ length: 20 }, (_, i) => {
            const p = (frame / 280 + i * 0.15) % 1;
            const x = 180 + i * 44 + Math.sin(frame / 90 + i) * 24;
            const y = 1600 - p * 1200;
            const o = Math.sin(p * Math.PI) * (0.1 + 0.09 * Math.abs(noise(i + frame / 70, i)));
            return <ellipse key={i} cx={x} cy={y} rx={16 + (i % 4) * 8} ry={9 + (i % 3) * 5} fill="#E8F6F8" opacity={o} style={{ filter: 'blur(6px)' }} />;
          })}
        </svg>
      </Layer>

      {/* ---- foreground ------------------------------------------------------ */}
      <Layer p={1.5} dof={7}>
        <Leaf x={60} y={1480} size={150} rot={-30} tint="#0C1C17" droop={0.28} />
        <Leaf x={1020} y={1410} size={170} rot={196} tint="#0A1814" droop={0.1} />
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <path d="M -40 1900 Q 120 1840 300 1870 L 320 1920 L -40 1920 Z" fill="#07100E" />
          <path d="M 1120 1910 Q 980 1850 820 1884 L 800 1920 L 1120 1920 Z" fill="#060E0C" />
          {Array.from({ length: 6 }, (_, i) => {
            const y = 1600 + i * 26 + Math.sin(frame / 34 + i) * 4;
            return <ellipse key={i} cx={118 + i * 9} cy={y} rx={5} ry={8} fill="#CFE8EE" opacity={0.4} />;
          })}
        </svg>
        <Dust count={24} seed={81} width={1080} height={800} size={2.4} tint="#E8F2F4" speed={0.5} top={500} opacity={0.5} />
        <Rain count={40} seed={55} speed={1.5} intensity={rainOn * 0.5} area={[0, 1200, 1100, 700]} tilt={4} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.6} />
      <Captions narration="y7" lead={lead} voFrames={vo} />
    </Stage>
  );
};

import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust, Mist, Rain, SeaShimmer, Shaft } from '../stage/atmosphere';
import { CloudBank, GrassTufts, Leaf, Pines, Ridge } from '../stage/scenery';
import { Waterfall } from '../stage/figures';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, noise, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 07 — the cycle, seen as weather on one hillside: rain on the ridge, a
 * cascade over the rock lip, the pool widening into the sea, and the same water
 * lifting back into the storm behind the sun.
 */
export const Y7: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: 0, py: 260, zoom: 1.1, rot: 0.2 },
    { at: D * 0.45, px: 0, py: 40, zoom: 1.04, rot: 0 },
    { at: D * 0.8, px: -16, py: -170, zoom: 0.99, rot: -0.25 },
    { at: D, px: -24, py: -290, zoom: 0.96, rot: -0.4 },
  ]);
  const cam = drift(base, frame, 7.1, 3);

  const rainOn = smooth(clamp01((frame - D * 0.06) / (D * 0.26)));
  const sunBreak = smooth(clamp01((frame - D * 0.42) / (D * 0.4)));
  const rise = 0.35 + 0.4 * smooth(clamp01((frame - D * 0.5) / (D * 0.5)));

  return (
    <Stage cam={cam} background="#0A1218">
      {/* ---- sky --------------------------------------------------------- */}
      <Layer p={0.14} dof={2.5} style={{ inset: -60 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #14202B 0%, #24333F 26%, #4A5A64 48%, #7E7E78 62%, #A98F72 74%, #26242A 88%, #0C141A 100%)',
          }}
        />
        <CloudBank y={300} seed={4} tint="#697981" scale={1.6} opacity={0.9} speed={0.6} count={9} />
        <CloudBank y={180} seed={9} tint="#87929A" scale={1.2} opacity={0.55} speed={1} count={7} />
        <div
          style={{
            position: 'absolute',
            left: 600,
            top: 170,
            width: 460,
            height: 460,
            borderRadius: '50%',
            background: 'radial-gradient(circle, #FFEFCC 0%, #FFC987 24%, rgba(255,180,110,0.2) 52%, transparent 72%)',
            opacity: 0.18 + sunBreak * 0.55,
            filter: 'blur(16px)',
          }}
        />
        <Shaft x={470} y={200} width={400} height={1400} angle={15} strength={0.1 + sunBreak * 0.14} seed={2} color="#FFE0B0" />
        <Rain count={120} seed={13} speed={1.1} intensity={rainOn} area={[0, 120, 1200, 1300]} tilt={8} />
      </Layer>

      {/* ---- the ridge --------------------------------------------------- */}
      <Layer p={0.42} dof={1.8}>
        <Ridge seed={23} y={1010} amp={340} color="#2A3A42" peaks={2} jagged={0.8} opacity={0.95} />
        <Ridge seed={11} y={1090} amp={260} color="#1E2B32" peaks={3} jagged={1.1} />
        <Mist y={940} height={300} opacity={0.5} tint="#D2DCE0" />
        <Rain count={70} seed={27} speed={0.9} intensity={rainOn * 0.85} area={[0, 420, 1100, 720]} tilt={6} />
      </Layer>

      {/* ---- hillside, lip, cascade, pool -------------------------------- */}
      <Layer p={1}>
        {/* the slope the water runs down */}
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="slope7" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2C3A38" />
              <stop offset="34%" stopColor="#1E2C2C" />
              <stop offset="72%" stopColor="#142020" />
              <stop offset="100%" stopColor="#0A1416" />
            </linearGradient>
            <linearGradient id="sea7" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2A6570" />
              <stop offset="45%" stopColor="#164049" />
              <stop offset="100%" stopColor="#08222A" />
            </linearGradient>
          </defs>
          {/* hillside mass */}
          <path d="M -60 1150 Q 130 1064 320 1096 Q 470 1124 566 1192 L 566 1572 L -60 1572 Z" fill="url(#slope7)" />
          {/* rock face below the crest */}
          <path d="M 140 1200 Q 240 1260 300 1400 Q 340 1500 330 1572 L 120 1572 Q 110 1360 140 1200 Z" fill="#17231F" opacity={0.85} />
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M 120 ${1236 + i * 44} Q 240 ${1268 + i * 44} 340 ${1240 + i * 44}`} stroke="#FFFFFF" strokeOpacity={0.04} strokeWidth={2.4} fill="none" />
          ))}
          {/* wet rock at the lip */}
          <path d="M 512 1180 Q 556 1160 604 1188 Q 628 1206 622 1240 Q 570 1262 508 1244 Z" fill="#22322F" />
          {/* the rock lip the water pours over */}
          <path d="M 520 1192 Q 566 1180 606 1204 L 622 1246 Q 566 1268 512 1248 Z" fill="#0D1618" />
          <path d="M 520 1192 Q 566 1180 606 1204" stroke="#BFD8DC" strokeOpacity={0.28} strokeWidth={3} fill="none" />
          {/* pool */}
          <path d="M 300 1560 Q 470 1506 660 1542 Q 830 1574 900 1602 L 900 1730 L 300 1730 Z" fill="#1B4A52" />
          <path d="M 300 1560 Q 470 1506 660 1542 Q 830 1574 900 1602" stroke="#BFE4EA" strokeOpacity={0.22} strokeWidth={2.6} fill="none" />
          {/* sea beyond */}
          <path d="M -60 1660 Q 300 1620 700 1650 Q 940 1668 1120 1640 L 1120 1920 L -60 1920 Z" fill="url(#sea7)" />
          {/* wet grass on the slope */}
          {Array.from({ length: 26 }, (_, i) => {
            const x = 40 + i * 20 + ((i * 37) % 14);
            const y = 1150 + Math.sin(i) * 30 + (i % 5) * 12;
            return <path key={i} d={`M ${x} ${y} q 3 -18 8 -26`} stroke="#1B302A" strokeWidth={2.4} fill="none" opacity={0.8} />;
          })}
        </svg>
        <Waterfall x={566} lipY={1212} floorY={1570} width={130} spray={1.1} tint="#D9EEF2" />
        {/* the stream draining the pool into the sea */}
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <path d="M 620 1580 Q 700 1620 760 1700 L 800 1920 L 640 1920 Q 620 1760 600 1650 Z" fill="#2A6A74" opacity={0.75} />
          <path d="M 618 1584 Q 692 1624 752 1704" stroke="#CFEFF4" strokeOpacity={0.3} strokeWidth={3} fill="none" />
        </svg>
        <SeaShimmer top={1660} height={240} rows={10} opacity={0.4} />
        <Pines count={7} seed={3} y={1150} scale={0.95} color="#0A1412" spread={660} />
        <GrassTufts y={1160} count={26} seed={21} color="#14251F" scale={0.7} sway={1.8} />
      </Layer>

      {/* ---- everything lifting back into cloud -------------------------- */}
      <Layer p={1.25} dof={3}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }} opacity={0.55}>
          {Array.from({ length: 22 }, (_, i) => {
            const p = ((frame / 260 + i * 0.14) % 1);
            const x = 120 + i * 42 + Math.sin(frame / 90 + i) * 26;
            const y = 1600 - p * 1180;
            const o = Math.sin(p * Math.PI) * (0.12 + 0.1 * Math.abs(noise(i + frame / 70, i)));
            return <ellipse key={i} cx={x} cy={y} rx={16 + (i % 4) * 7} ry={9 + (i % 3) * 5} fill="#E8F6F8" opacity={o} style={{ filter: 'blur(6px)' }} />;
          })}
        </svg>
      </Layer>

      {/* ---- foreground --------------------------------------------------- */}
      <Layer p={1.5} dof={7}>
        <Leaf x={70} y={1500} size={150} rot={-28} tint="#0D1E19" droop={0.25} />
        <Leaf x={1010} y={1440} size={170} rot={198} tint="#0B1A16" droop={0.12} />
        <GrassTufts y={1830} count={20} seed={12} color="#07110E" scale={1} sway={1.6} />
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: 5 }, (_, i) => {
            const y = 1600 + i * 26 + Math.sin(frame / 34 + i) * 4;
            return <ellipse key={i} cx={132 + i * 9} cy={y} rx={5} ry={8} fill="#CFE8EE" opacity={0.45} />;
          })}
        </svg>
        <Dust count={24} seed={81} width={1080} height={800} size={2.4} tint="#E8F2F4" speed={0.5} top={500} opacity={0.55} />
        <Rain count={40} seed={55} speed={1.5} intensity={rainOn * 0.55} area={[0, 1200, 1100, 700]} tilt={4} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.6} />
      <Captions narration="y7" lead={lead} voFrames={vo} />
    </Stage>
  );
};

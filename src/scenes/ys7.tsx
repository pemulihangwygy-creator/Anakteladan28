import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { Dust, Mist, Rain, Shaft } from '../stage/atmosphere';
import { CloudBank, Leaf, Pines, Ridge } from '../stage/scenery';
import { Waterfall } from '../stage/figures';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, noise, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 07 — a rainy valley at the end of the day. The cycle happens at a
 * distance: cloud on the ridge, water leaving the rock, a river reaching the
 * sea, vapour lifting back into the light. The camera cranes up out of the mist.
 */
export const Y7: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: 0, py: 210, zoom: 1.07, rot: 0.18 },
    { at: D * 0.46, px: 0, py: 20, zoom: 1.02, rot: 0 },
    { at: D * 0.82, px: -12, py: -170, zoom: 0.99, rot: -0.2 },
    { at: D, px: -18, py: -280, zoom: 0.97, rot: -0.32 },
  ]);
  const cam = drift(base, frame, 7.1, 3);

  const rainOn = smooth(clamp01((frame - D * 0.05) / (D * 0.24)));
  const sunBreak = smooth(clamp01((frame - D * 0.44) / (D * 0.42)));

  return (
    <Stage cam={cam} background="#0A1218">
      {/* ---- storm sky --------------------------------------------------- */}
      <Layer p={0.14} dof={2.5} style={{ inset: -60 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #111B25 0%, #1E2A35 22%, #3F4D57 42%, #6E7375 56%, #9C866D 68%, #3A3438 82%, #0C141A 100%)',
          }}
        />
        <CloudBank y={260} seed={4} tint="#5E6A73" scale={1.8} opacity={0.95} speed={0.5} count={10} />
        <CloudBank y={140} seed={9} tint="#7B858C" scale={1.3} opacity={0.5} speed={0.9} count={7} />
        <div
          style={{
            position: 'absolute',
            left: 560,
            top: 150,
            width: 480,
            height: 480,
            borderRadius: '50%',
            background: 'radial-gradient(circle, #FFEFCC 0%, #FFC987 24%, rgba(255,180,110,0.16) 54%, transparent 74%)',
            opacity: 0.14 + sunBreak * 0.62,
            filter: 'blur(20px)',
          }}
        />
        <Shaft x={430} y={190} width={420} height={1500} angle={13} strength={0.09 + sunBreak * 0.15} seed={2} color="#FFE0B0" />
        <Rain count={140} seed={13} speed={1.05} intensity={rainOn} area={[0, 90, 1220, 1360]} tilt={8} />
      </Layer>

      {/* ---- ranges, deep and pale --------------------------------------- */}
      <Layer p={0.28} dof={4}>
        <Ridge seed={41} y={1010} amp={300} color="#3B4750" peaks={3} jagged={0.6} opacity={0.85} />
        <Mist y={900} height={360} opacity={0.6} tint="#C4D0D6" />
      </Layer>
      <Layer p={0.5} dof={1.8}>
        <Ridge seed={23} y={1090} amp={280} color="#243038" peaks={2} jagged={0.9} />
        <Ridge seed={11} y={1160} amp={200} color="#1A242B" peaks={4} jagged={1.2} />
        <Mist y={1060} height={300} opacity={0.5} tint="#BFCBD1" />
        <Rain count={70} seed={27} speed={0.9} intensity={rainOn * 0.8} area={[0, 420, 1100, 760]} tilt={6} />
      </Layer>

      {/* ---- the valley: one continuous landform, water cut into it -------- */}
      <Layer p={1}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="land7" x1="0.15" y1="0" x2="0.55" y2="1">
              <stop offset="0%" stopColor="#2E3E3A" />
              <stop offset="34%" stopColor="#1F2C29" />
              <stop offset="72%" stopColor="#131E1C" />
              <stop offset="100%" stopColor="#0A1211" />
            </linearGradient>
            <linearGradient id="pool7" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2F6E78" />
              <stop offset="55%" stopColor="#1B4E58" />
              <stop offset="100%" stopColor="#0E333B" />
            </linearGradient>
            <linearGradient id="sea7" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#215860" />
              <stop offset="38%" stopColor="#123842" />
              <stop offset="100%" stopColor="#061A22" />
            </linearGradient>
            <clipPath id="land7clip">
              <path d="M -80 1210 Q 120 1150 330 1172 Q 520 1192 690 1244 Q 812 1284 892 1364 Q 958 1432 1000 1502 L 1046 1712 L -80 1712 Z" />
            </clipPath>
          </defs>

          {/* the land, one mass */}
          <path
            d="M -80 1210 Q 120 1150 330 1172 Q 520 1192 690 1244 Q 812 1284 892 1364 Q 958 1432 1000 1502 L 1046 1712 L -80 1712 Z"
            fill="url(#land7)"
          />
          <g clipPath="url(#land7clip)">
            {/* ground grain following the slope */}
            {Array.from({ length: 14 }, (_, i) => (
              <path
                key={i}
                d={`M -60 ${1250 + i * 32} Q 300 ${1290 + i * 32} 700 ${1250 + i * 30} T 1060 ${1290 + i * 32}`}
                stroke="#FFFFFF"
                strokeOpacity={0.028}
                strokeWidth={2 + (i % 3)}
                fill="none"
              />
            ))}
            {/* boulders: soft shading only, never holes */}
            {[
              { x: 210, y: 1330, r: 46 },
              { x: 400, y: 1470, r: 58 },
              { x: 120, y: 1560, r: 70 },
              { x: 860, y: 1480, r: 40 },
            ].map((b, i) => (
              <g key={i}>
                <ellipse cx={b.x} cy={b.y + b.r * 0.3} rx={b.r * 0.9} ry={b.r * 0.3} fill="#050B0A" opacity={0.32} />
                <ellipse cx={b.x} cy={b.y} rx={b.r * 0.8} ry={b.r * 0.5} fill="#141F1D" opacity={0.8} />
                <path
                  d={`M ${b.x - b.r * 0.9} ${b.y + b.r * 0.1} Q ${b.x - b.r * 0.3} ${b.y - b.r * 0.72} ${b.x + b.r * 0.7} ${b.y - b.r * 0.34}`}
                  stroke="#93AEA8"
                  strokeOpacity={0.14}
                  strokeWidth={2.2}
                  fill="none"
                />
              </g>
            ))}
            {/* the river channel cut into the land */}
            <path
              d="M 690 1392 Q 730 1470 706 1560 Q 682 1650 640 1712 L 872 1712 Q 900 1600 906 1500 Q 912 1428 872 1388 Z"
              fill="#12333B"
            />
            <path d="M 690 1392 Q 730 1470 706 1560 Q 682 1650 640 1712" stroke="#CFEDF2" strokeOpacity={0.18} strokeWidth={2.4} fill="none" />
            <path d="M 872 1388 Q 912 1428 906 1500 Q 900 1600 872 1712" stroke="#0A1A1E" strokeOpacity={0.5} strokeWidth={4} fill="none" />
          </g>

          {/* the pool basin the cascade lands in */}
          <ellipse cx={762} cy={1402} rx={110} ry={28} fill="#0B1A1C" opacity={0.9} />
          <ellipse cx={762} cy={1398} rx={94} ry={20} fill="url(#pool7)" />
          <ellipse cx={762} cy={1396} rx={94} ry={20} fill="#05171B" opacity={0.35} />
          <ellipse cx={762} cy={1394} rx={94} ry={19} fill="none" stroke="#BFE4EA" strokeOpacity={0.14} strokeWidth={1.6} />
          {Array.from({ length: 5 }, (_, i) => {
            const p = (frame / 80 + i * 0.34) % 1;
            return (
              <ellipse
                key={i}
                cx={762}
                cy={1396}
                rx={16 + p * 84}
                ry={4 + p * 16}
                fill="none"
                stroke="#DFF4F8"
                strokeOpacity={(1 - p) * 0.15}
                strokeWidth={1.8}
              />
            );
          })}

          {/* the sea, in front of the land */}
          <path d="M -80 1712 Q 300 1690 660 1706 Q 920 1718 1160 1700 L 1160 1920 L -80 1920 Z" fill="url(#sea7)" />
          <path d="M -80 1712 Q 300 1690 660 1706 Q 920 1718 1160 1700" stroke="#CFECF2" strokeOpacity={0.24} strokeWidth={2.6} fill="none" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={`se-${i}`}
              d={`M ${-60 + i * 96 + Math.sin(frame / 60 + i) * 8} ${1736 + i * 20} Q ${80 + i * 96} ${1726 + i * 20} ${216 + i * 96} ${1738 + i * 20}`}
              stroke="#BFE6EE"
              strokeOpacity={0.06}
              strokeWidth={2}
              fill="none"
            />
          ))}
          {/* foam at the waterline */}
          <path d="M 560 1708 Q 660 1696 780 1706" stroke="#FFFFFF" strokeOpacity={0.18} strokeWidth={4} fill="none" style={{ filter: 'blur(3px)' }} />
        </svg>

        <Waterfall x={762} lipY={1262} floorY={1396} width={56} spray={0.85} tint="#DDEEF2" />
        <Pines count={7} seed={3} y={1176} scale={0.62} color="#0A1412" spread={640} />
      </Layer>

      {/* ---- mist over the valley floor ------------------------------------ */}
      <Layer p={1.15} dof={4}>
        <Mist y={1420} height={420} opacity={0.62} tint="#DCE6E8" seed={4} />
      </Layer>

      {/* ---- vapour lifting into the dark ---------------------------------- */}
      <Layer p={1.25} dof={3}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }} opacity={0.45}>
          {Array.from({ length: 18 }, (_, i) => {
            const p = (frame / 300 + i * 0.16) % 1;
            const x = 220 + i * 44 + Math.sin(frame / 90 + i) * 22;
            const y = 1480 - p * 1100;
            const o = Math.sin(p * Math.PI) * (0.09 + 0.08 * Math.abs(noise(i + frame / 70, i)));
            return <ellipse key={i} cx={x} cy={y} rx={18 + (i % 4) * 8} ry={10 + (i % 3) * 5} fill="#E8F6F8" opacity={o} style={{ filter: 'blur(7px)' }} />;
          })}
        </svg>
      </Layer>

      {/* ---- foreground: wet shore, ferns, stone --------------------------- */}
      <Layer p={1.5} dof={7}>
        <Leaf x={30} y={1560} size={160} rot={-34} tint="#0B1A16" droop={0.3} />
        <Leaf x={1040} y={1500} size={180} rot={194} tint="#091612" droop={0.14} />
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <path d="M -60 1920 Q 140 1840 360 1880 L 380 1920 Z" fill="#06100E" />
          <path d="M 1140 1920 Q 960 1850 760 1892 L 740 1920 Z" fill="#050D0B" />
          <path d="M 150 1876 Q 240 1810 330 1830 Q 300 1868 210 1884 Z" fill="#0A1613" />
          {Array.from({ length: 6 }, (_, i) => {
            const y = 1600 + i * 30 + Math.sin(frame / 34 + i) * 4;
            return <ellipse key={i} cx={104 + i * 11} cy={y} rx={5} ry={8} fill="#CFE8EE" opacity={0.35} />;
          })}
        </svg>
        <Dust count={22} seed={81} width={1080} height={800} size={2.2} tint="#E8F2F4" speed={0.5} top={520} opacity={0.45} />
        <Rain count={44} seed={55} speed={1.5} intensity={rainOn * 0.5} area={[0, 1200, 1100, 700]} tilt={4} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.62} />
      <Captions narration="y7" lead={lead} voFrames={vo} />
    </Stage>
  );
};

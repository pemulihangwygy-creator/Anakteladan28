import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust, Mist, Rain, SeaShimmer, Shaft } from '../stage/atmosphere';
import { CloudBank, GrassTufts, Leaf, Ridge, WaterBody } from '../stage/scenery';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, noise, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 07 — the water cycle as weather: rain over the range, water gathering
 * into a river, the river meeting the sea, the sea lifting back into cloud.
 * The camera cranes up from the waterline to the storm.
 */
export const Y7: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: 0, py: 300, zoom: 1.14, rot: 0.3 },
    { at: D * 0.42, px: 0, py: 60, zoom: 1.05, rot: 0 },
    { at: D * 0.78, px: -20, py: -150, zoom: 0.98, rot: -0.3 },
    { at: D, px: -30, py: -260, zoom: 0.94, rot: -0.5 },
  ]);
  const cam = drift(base, frame, 7.1, 4);

  const rainOn = smooth(clamp01((frame - D * 0.08) / (D * 0.3)));
  const sunBreak = smooth(clamp01((frame - D * 0.45) / (D * 0.4)));
  const mist = 0.4 + 0.15 * Math.sin((frame / 140) * Math.PI * 2);

  return (
    <Stage cam={cam} background="#0A1218">
      {/* ---- sky and weather -------------------------------------------- */}
      <Layer p={0.16} dof={2}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #1A2530 0%, #2C3B46 30%, #56646C 54%, #8C8578 70%, #B79C7C 82%, #0F1A20 92%, #0A1218 100%)',
          }}
        />
        <CloudBank y={330} seed={4} tint="#6E7C86" scale={1.5} opacity={0.85} speed={0.7} count={9} />
        <CloudBank y={210} seed={9} tint="#8A949C" scale={1.1} opacity={0.6} speed={1.1} count={7} />
        {/* sun breaking through the back of the storm */}
        <div
          style={{
            position: 'absolute',
            left: 620,
            top: 190,
            width: 420,
            height: 420,
            borderRadius: '50%',
            background: 'radial-gradient(circle, #FFE9C0 0%, #FFC987 26%, transparent 68%)',
            opacity: 0.2 + sunBreak * 0.5,
            filter: 'blur(18px)',
          }}
        />
        <Shaft x={480} y={240} width={420} height={1300} angle={16} strength={0.1 + sunBreak * 0.12} seed={2} color="#FFE0B0" />
        <Rain count={110} seed={13} speed={1.1} intensity={rainOn} area={[0, 120, 1200, 1250]} tilt={9} />
      </Layer>

      {/* ---- the range --------------------------------------------------- */}
      <Layer p={0.44} dof={1.8}>
        <Ridge seed={23} y={1000} amp={330} color="#2C3A42" peaks={2} jagged={0.8} opacity={0.92} />
        <Ridge seed={11} y={1080} amp={250} color="#202C33" peaks={3} jagged={1.1} />
        <Mist y={950} height={300} opacity={mist} tint="#D6DEE2" />
        <Rain count={70} seed={27} speed={0.9} intensity={rainOn * 0.8} area={[0, 420, 1100, 700]} tilt={7} />
      </Layer>

      {/* ---- hero: river, falls, sea ------------------------------------- */}
      <Layer p={1}>
        {/* sea in the foreground valley */}
        <WaterBody top={1440} height={480} from="#1E4A52" to="#0B2A32" />
        <SeaShimmer top={1450} height={300} rows={12} opacity={0.35} />
        {/* river snaking down from the ridge */}
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="river" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8FB6BE" />
              <stop offset="60%" stopColor="#4E8590" />
              <stop offset="100%" stopColor="#2A5C68" />
            </linearGradient>
          </defs>
          <path d="M 470 1080 Q 380 1180 300 1260 Q 210 1350 300 1440 Q 420 1520 620 1440 L 700 1470 Q 480 1600 260 1470 Q 150 1370 250 1250 Q 360 1160 420 1070 Z" fill="url(#river)" opacity={0.9} />
          {/* fall lip */}
          <path d="M 470 1078 Q 520 1064 560 1080" stroke="#D8EEF2" strokeWidth={4} opacity={0.6} fill="none" />
        </svg>
        {/* spray where the fall lands */}
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }} opacity={0.7}>
          {Array.from({ length: 26 }, (_, i) => {
            const seed = i * 1.77;
            const p = ((frame / 46 + seed) % 1);
            const x = 300 + Math.sin(seed * 5) * 90 + p * 40;
            const y = 1440 - p * 90 - Math.abs(Math.sin(seed)) * 20;
            return <circle key={i} cx={x} cy={y} r={1.6 + (i % 3)} fill="#E6F6F8" opacity={(1 - p) * 0.5} />;
          })}
        </svg>
        {/* wet rocks at the waterline */}
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <path d="M 60 1470 Q 160 1420 240 1470 L 250 1520 L 40 1520 Z" fill="#16242A" />
          <path d="M 760 1480 Q 860 1430 950 1486 L 980 1540 L 740 1540 Z" fill="#132026" />
        </svg>
      </Layer>

      {/* ---- foreground --------------------------------------------------- */}
      <Layer p={1.55} dof={7}>
        <Leaf x={90} y={1560} size={150} rot={-24} tint="#0E1F1A" droop={0.2} />
        <Leaf x={980} y={1500} size={170} rot={200} tint="#0C1B17" droop={0.1} />
        <GrassTufts y={1830} count={20} seed={12} color="#07110E" scale={1} sway={1.6} />
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: 5 }, (_, i) => {
            const y = 1620 + i * 22 + Math.sin(frame / 30 + i) * 3;
            return (
              <g key={i} opacity={0.7}>
                <ellipse cx={140 + i * 8} cy={y} rx={6} ry={9} fill="#CFE8EE" opacity={0.5} />
              </g>
            );
          })}
        </svg>
        <Dust count={24} seed={81} width={1080} height={800} size={2.4} tint="#E8F2F4" speed={0.5} top={500} opacity={0.6} />
        <Rain count={40} seed={55} speed={1.5} intensity={rainOn * 0.5} area={[0, 1200, 1100, 700]} tilt={4} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.62} />
      <Captions narration="y7" lead={lead} voFrames={vo} />
    </Stage>
  );
};

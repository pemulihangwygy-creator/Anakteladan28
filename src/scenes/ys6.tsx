import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust, Embers, Mist, Smoke } from '../stage/atmosphere';
import { Dunes, GrassTufts, Stars } from '../stage/scenery';
import { LanternFigure } from '../stage/figures';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, noise, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 06 — a desert night. One figure, one lamp, and a sky that is visibly
 * getting bigger: the star field drifts outward while the camera pulls back
 * and lifts, as if the ground were the thing retreating.
 */
export const Y6: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: 40, py: 40, zoom: 1.2, rot: 0.5 },
    { at: D * 0.36, px: 10, py: 0, zoom: 1.06, rot: 0 },
    { at: D * 0.74, px: -20, py: -60, zoom: 0.96, rot: -0.4 },
    { at: D, px: -40, py: -150, zoom: 0.9, rot: -0.8 },
  ]);
  const cam = drift(base, frame, 6.4, 4);

  const expand = smooth(clamp01(frame / D));
  const lampFlicker = 0.8 + 0.2 * Math.abs(noise(frame / 12, 8)) + 0.06 * Math.sin(frame / 5);

  return (
    <Stage cam={cam} background="#05070D">
      {/* ---- the sky ---------------------------------------------------- */}
      <Layer p={0.1} dof={1.6}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #04060C 0%, #081021 34%, #0D1A2E 58%, #16263A 78%, #1B2A38 92%, #0A0E14 100%)',
          }}
        />
        {/* milky way band */}
        <Plane>
          <ellipse cx={560} cy={620} rx={620} ry={210} fill="#5A6F9E" opacity={0.1} style={{ filter: 'blur(40px)' }} transform="rotate(-18 560 620)" />
          <ellipse cx={420} cy={520} rx={420} ry={130} fill="#8FA6C8" opacity={0.07} style={{ filter: 'blur(30px)' }} transform="rotate(-18 420 520)" />
        </Plane>
        <Stars count={190} seed={17} from={-120} to={1320} expansion={0.9 + expand * 0.7} twinkle={0.5} />
        <Stars count={60} seed={29} from={-40} to={900} expansion={1.6 + expand} twinkle={0.9} />
      </Layer>

      {/* ---- far dunes --------------------------------------------------- */}
      <Layer p={0.42} dof={2.4}>
        <Dunes y={1300} amp={150} color="#0C1018" seed={8} ripples={false} opacity={0.95} />
        <Mist y={1180} height={220} opacity={0.22} tint="#8FA4B4" />
      </Layer>

      {/* ---- hero: the lamp on the crest --------------------------------- */}
      <Layer p={1}>
        <Dunes y={1470} amp={130} color="#11151C" seed={3} ripples />
        <LanternFigure x={560} base={1440} height={186} glow={1.1 * lampFlicker} />
        {/* light pool on the sand */}
        <Plane>
          <ellipse cx={620} cy={1452} rx={200} ry={38} fill="#FFB45C" opacity={0.16 * lampFlicker} style={{ filter: 'blur(16px)' }} />
          <ellipse cx={620} cy={1450} rx={96} ry={18} fill="#FFD9A0" opacity={0.14 * lampFlicker} />
        </Plane>
        <Smoke x={632} y={1330} height={420} width={90} opacity={0.22} tint="#9AA6B0" seed={3} />
      </Layer>

      {/* ---- foreground --------------------------------------------------- */}
      <Layer p={1.6} dof={6}>
        <Dunes y={1760} amp={70} color="#080A0E" seed={11} ripples={false} />
        <GrassTufts y={1770} count={22} seed={6} color="#05070A" scale={0.9} sway={1.4} />
        <Dust count={28} seed={61} width={1080} height={700} size={2} top={640} tint="#B9CBE0" speed={0.35} opacity={0.7} />
        <Embers count={12} seed={71} origin={[620, 1440]} spread={120} rise={520} tint="#FFC074" size={2} speed={0.5} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.68} />
      <Captions narration="y6" lead={lead} voFrames={vo} />
    </Stage>
  );
};

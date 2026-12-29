import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust, Embers, Fireflies, Mist } from '../stage/atmosphere';
import { Dunes, GrassTufts, Ridge, Stars } from '../stage/scenery';
import { LanternFigure } from '../stage/figures';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, noise, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 09 — same valley, hours later. The fire is low, the sky is full, and the
 * camera keeps drifting upward until the ground leaves frame. Nothing to read:
 * the last line is carried by the voice.
 */
export const Y9: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: 0, py: 120, zoom: 1.06, rot: 0.2 },
    { at: D * 0.5, px: 0, py: -40, zoom: 1.02, rot: 0 },
    { at: D, px: 10, py: -420, zoom: 0.98, rot: -0.2 },
  ]);
  const cam = drift(base, frame, 9.4, 4);

  const fire = 0.7 + 0.3 * Math.abs(noise(frame / 11, 4)) + 0.08 * Math.sin(frame / 4.5);
  const fade = smooth(clamp01((frame - D * 0.965) / (D * 0.035)));

  return (
    <Stage cam={cam} background="#04060A">
      {/* ---- sky ---------------------------------------------------------- */}
      <Layer p={0.14} dof={1.6}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #03050A 0%, #071022 32%, #0C1A2C 56%, #16283A 74%, #1E2A32 86%, #0A0D10 100%)',
          }}
        />
        <Plane>
          <ellipse cx={420} cy={700} rx={560} ry={190} fill="#4C628F" opacity={0.09} style={{ filter: 'blur(46px)' }} transform="rotate(-14 420 700)" />
        </Plane>
        <Stars count={210} seed={23} from={-160} to={1240} twinkle={0.55} />
        <Stars count={54} seed={37} from={-80} to={760} twinkle={1} />
      </Layer>

      {/* ---- far hills ----------------------------------------------------- */}
      <Layer p={0.4} dof={2.4}>
        <Ridge seed={61} y={1310} amp={190} color="#101A24" peaks={3} jagged={0.8} />
        <Mist y={1200} height={260} opacity={0.18} tint="#7E97AC" />
      </Layer>

      {/* ---- hero: the fire and the figure --------------------------------- */}
      <Layer p={1}>
        <Dunes y={1520} amp={120} color="#0C1015" seed={9} ripples />
        <LanternFigure x={352} base={1566} height={196} glow={1.0 * fire} />
        <Plane>
          <ellipse cx={400} cy={1572} rx={240} ry={42} fill="#FFB45C" opacity={0.18 * fire} style={{ filter: 'blur(18px)' }} />
          <ellipse cx={396} cy={1568} rx={116} ry={21} fill="#FFD9A0" opacity={0.16 * fire} />
        </Plane>
        <Embers count={26} seed={13} origin={[400, 1556]} spread={150} rise={760} tint="#FFB35C" size={2.4} speed={0.9} />
        <Fireflies count={16} seed={29} area={[120, 1000, 800, 460]} />
      </Layer>

      {/* ---- foreground ----------------------------------------------------- */}
      <Layer p={1.55} dof={6}>
        <Dunes y={1800} amp={60} color="#06080B" seed={21} ripples={false} />
        <GrassTufts y={1810} count={26} seed={31} color="#04060A" scale={1} sway={1.5} />
        <Dust count={22} seed={101} width={1080} height={700} size={2} top={600} tint="#C9D8EA" speed={0.3} opacity={0.55} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.7} />
      <Captions narration="y9" lead={lead} voFrames={vo} />
      {/* final fade */}
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: fade * 0.86 }} />
    </Stage>
  );
};

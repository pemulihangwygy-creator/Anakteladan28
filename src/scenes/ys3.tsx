import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, camPath, drift } from '../stage/rig';
import { Dust, Embers, Mist } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Badge, Halation, Plate, rack } from '../stage/plate';
import { clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 03 — iron is forged in a star. The painted cutaway of a supergiant turns
 * slowly, then the core collapses: a second plate detonates through it in a
 * white-hot flare while embers are thrown out toward camera.
 */
export const Y3: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();

  const cam = drift(
    camPath(frame, [
      { at: 0, px: 0, py: 0, zoom: 1.06, rot: -0.2 },
      { at: D * 0.44, px: 0, py: -10, zoom: 1.14, rot: 0 },
      { at: D * 0.62, px: 0, py: 0, zoom: 1.2, rot: 0.2 },
      { at: D, px: 0, py: 8, zoom: 1.03, rot: 0 },
    ]),
    frame,
    2.2,
    3,
  );

  const boom = clamp01((frame - D * 0.44) / (D * 0.26));
  const nova = smooth(boom);
  const flash = Math.sin(Math.min(1, boom * 1.6) * Math.PI) * 0.55;
  const starFade = 1 - smooth(clamp01((frame - D * 0.44) / (D * 0.2))) * 0.85;
  const focus = rack(frame, 0, 2.2, D * 0.5, D * 0.8);

  return (
    <Stage cam={cam} background="#03040A">
      {/* the supergiant, its onion shells opened to the core */}
      <Plate
        scene="y3"
        name="star"
        p={0.95}
        dof={0.6}
        opacity={starFade}
        drift={{ zoom: 0.00035, rot: 0.004 }}
      />

      {/* the collapse */}
      {nova > 0.001 ? (
        <Plate
          scene="y3"
          name="nova"
          p={1.02}
          dof={focus}
          opacity={nova}
          drift={{ zoom: 0.0008 + boom * 0.0009 }}
          filter={`saturate(${1 + flash * 0.5}) brightness(${1 + flash * 0.24})`}
        />
      ) : null}

      {/* matter thrown outward, some of it straight at the lens */}
      <Embers count={54} seed={17} origin={[540, 880]} spread={620} rise={-900} tint="#FFB469" size={3.1} speed={1.5} />
      <Embers count={26} seed={23} origin={[540, 900]} spread={880} rise={-1500} tint="#FFE1B4" size={1.9} speed={2.1} />
      <Mist y={540} height={760} opacity={0.16 + nova * 0.12} tint="#7C6AA8" seed={9} />
      <Dust count={30} seed={41} width={1080} height={1200} size={1.7} tint="#CFD8FF" speed={0.22} top={100} opacity={0.5} />

      {/* the flare that motivates the cut into the mountain */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 46%, rgba(255,244,226,1) 0%, rgba(255,196,132,0.5) 34%, transparent 72%)',
          opacity: flash * 0.5,
          mixBlendMode: 'screen',
        }}
      />

      <Badge label="1957 · Nukleosintesis" sub="BINTANG MENEMPA BESI" side="right" top={230} at={D * 0.58} />
      <Halation amount={0.26 + flash * 0.4} tint="#FFC089" blur={30} />
      <CaptionScrim />
      <Vignette strength={0.4} />
      <Captions narration="y3" lead={lead} voFrames={vo} />
    </Stage>
  );
};

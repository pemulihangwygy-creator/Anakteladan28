import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, camPath, drift } from '../stage/rig';
import { Dust } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Badge, Halation, Plate, rack } from '../stage/plate';
import { clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 02 — the fingertip. A painted macro plate of the finger, then a second
 * plate of the true ridge whorl is revealed through a soft iris as the lens
 * racks in. The only drawn things are two forensic marker rings.
 */
export const Y2: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();

  const cam = drift(
    camPath(frame, [
      { at: 0, px: 0, py: 0, zoom: 1.05, rot: 0 },
      { at: D * 0.5, px: 0, py: -18, zoom: 1.16, rot: 0.1 },
      { at: D, px: 0, py: -34, zoom: 1.3, rot: 0 },
    ]),
    frame,
    1.8,
    3,
  );

  // the ridge plate opens out of the pad of the finger
  const reveal = smooth(clamp01((frame - D * 0.34) / (D * 0.3)));
  const iris = 6 + reveal * 138;
  const feather = 10 + reveal * 26;
  const ridgeFocus = rack(frame, 2.6, 0, D * 0.2, D * 0.46);
  const mark = smooth(clamp01((frame - D * 0.66) / 26));

  return (
    <Stage cam={cam} background="#0B0605">
      {/* the finger */}
      <Plate scene="y2" name="bg" p={0.94} dof={0.5} drift={{ y: -0.05, zoom: 0.00018 }} />

      {/* the ridges, revealed through an iris that is itself slightly soft */}
      <Plate
        scene="y2"
        name="fx"
        p={1.04}
        dof={ridgeFocus}
        drift={{ zoom: 0.00055, y: 0.08 }}
        style={{
          maskImage: `radial-gradient(circle at 50% 46%, #000 ${iris}%, rgba(0,0,0,${1 - reveal * 0.15}) ${irs(iris, feather)}%, transparent ${irs(iris, feather * 2)}%)`,
          WebkitMaskImage: `radial-gradient(circle at 50% 46%, #000 ${iris}%, rgba(0,0,0,${1 - reveal * 0.15}) ${irs(iris, feather)}%, transparent ${irs(iris, feather * 2)}%)`,
        }}
      />

      {/* forensic markers: hairline rings on two ridge features */}
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: mark, pointerEvents: 'none' }}>
        {[
          { x: 468, y: 852, r: 46 },
          { x: 622, y: 1010, r: 34 },
        ].map((m, i) => (
          <g key={i}>
            <circle cx={m.x} cy={m.y} r={m.r} fill="none" stroke="#FFD9A6" strokeOpacity={0.6} strokeWidth={1.6} />
            <circle cx={m.x} cy={m.y} r={m.r * 0.18} fill="#FFE9C6" opacity={0.72} />
            <path
              d={`M ${m.x + m.r * 0.7} ${m.y - m.r * 0.7} L ${m.x + m.r * 1.9} ${m.y - m.r * 1.6}`}
              stroke="#FFD9A6"
              strokeOpacity={0.34}
              strokeWidth={1.1}
            />
          </g>
        ))}
      </svg>

      <Dust count={22} seed={7} width={1080} height={1000} size={1.5} tint="#FFD9BE" speed={0.2} top={200} opacity={0.4} />
      <Badge label="≈ 1 : 64 miliar" sub="PELUANG SIDIK JARI IDENTIK" side="right" top={238} at={D * 0.74} />
      <Halation amount={0.16} tint="#FFB98A" blur={34} />
      <CaptionScrim />
      <Vignette strength={0.32} />
      <Captions narration="y2" lead={lead} voFrames={vo} />
    </Stage>
  );
};

/** iris helper: keeps the soft edge ahead of the hard one */
function irs(iris: number, feather: number): number {
  return Math.min(160, iris + feather);
}

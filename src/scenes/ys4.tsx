import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, camPath, drift } from '../stage/rig';
import { Dust, Mist } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Badge, Beam, Halation, Plate } from '../stage/plate';
import { clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 04 — one continuous descent. A single painted cross-section carries the
 * peak, the folded strata and the crustal root; the camera simply keeps falling
 * past the ground line, so there is no seam to see.
 */
export const Y4: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();

  const cam = drift(
    camPath(frame, [
      { at: 0, px: 0, py: -150, zoom: 1.08, rot: 0 },
      { at: D * 0.34, px: 0, py: -40, zoom: 1.12, rot: 0.15 },
      { at: D * 0.72, px: 0, py: 380, zoom: 1.16, rot: -0.1 },
      { at: D, px: 0, py: 560, zoom: 1.2, rot: 0 },
    ]),
    frame,
    2.4,
    3,
  );

  const arrows = smooth(clamp01((frame - D * 0.56) / 30));

  return (
    <Stage cam={cam} background="#070A10">
      <Plate scene="y4" name="plate" p={1} drift={{ y: 0.08, zoom: 0.0002 }} />

      {/* thin cold light in the upper air, warm heat bleeding up from below */}
      <Beam x={250} y={-60} w={300} h={900} rot={9} opacity={0.07} tint="#CFE2FF" />
      <Mist y={760} height={420} opacity={0.2} tint="#B9CBE6" seed={4} />
      <Mist y={1260} height={520} opacity={0.16} tint="#FFB26A" seed={11} />
      <Dust count={26} seed={19} width={1080} height={1400} size={1.8} tint="#FFE0BE" speed={0.16} top={500} opacity={0.42} />

      {/* buoyancy, drawn as two hairlines: the root is held, not floating */}
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: arrows, pointerEvents: 'none' }}>
        {[
          { x: 250, from: 1180, to: 1000, tint: '#FFC98A' },
          { x: 836, from: 1180, to: 1000, tint: '#FFC98A' },
          { x: 540, from: 1010, to: 1300, tint: '#9FB6D8' },
        ].map((a, i) => (
          <g key={i} opacity={0.5}>
            <line x1={a.x} y1={a.from} x2={a.x} y2={a.to} stroke={a.tint} strokeWidth={1.2} strokeDasharray="2 7" />
            <path
              d={
                a.to < a.from
                  ? `M ${a.x - 7} ${a.to + 12} L ${a.x} ${a.to} L ${a.x + 7} ${a.to + 12}`
                  : `M ${a.x - 7} ${a.to - 12} L ${a.x} ${a.to} L ${a.x + 7} ${a.to - 12}`
              }
              fill="none"
              stroke={a.tint}
              strokeOpacity={0.85}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
          </g>
        ))}
      </svg>

      <Badge label="Abad ke-19 · Isostasi" sub="AKAR GUNUNG DI DALAM BUMI" top={228} at={D * 0.6} />
      <Halation amount={0.14} tint="#FFB877" blur={40} />
      <CaptionScrim />
      <Vignette strength={0.36} />
      <Captions narration="y4" lead={lead} voFrames={vo} />
    </Stage>
  );
};

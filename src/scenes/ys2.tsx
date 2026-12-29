import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { Dust } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Badge, Halation } from '../stage/art/surface';
import { Fingertip, MinutiaRing, SkinPapillae } from '../stage/art/micro';
import { clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 02 — the pad of an index finger, close enough that the ridges are
 * landscape. The whorl is solved as a flow field and clipped inside the pad;
 * two forensic rings trace the minutiae the narration points at.
 */
export const Y2: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const cam = drift(
    camPath(frame, [
      { at: 0, px: 10, py: -14, zoom: 1.1, rot: 1.4 },
      { at: D * 0.5, px: 0, py: 6, zoom: 1.16, rot: 0 },
      { at: D, px: -16, py: 22, zoom: 1.24, rot: -1.1 },
    ]),
    frame,
    4.1,
    2.6,
  );

  const reveal = smooth(clamp01((frame - D * 0.16) / (D * 0.42)));
  const ringA = D * 0.32;
  const ringB = D * 0.52;

  return (
    <Stage cam={cam} background="#0A0705">
      {/* --- out-of-focus room behind the hand --------------------------- */}
      <Layer p={0.2} dof={14}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, filter: 'blur(24px)' }}>
          <rect width={1080} height={1920} fill="#140C08" />
          <ellipse cx={210} cy={420} rx={260} ry={320} fill="#3A2314" opacity={0.6} />
          <ellipse cx={880} cy={300} rx={300} ry={260} fill="#4A2C16" opacity={0.55} />
          <ellipse cx={700} cy={1500} rx={420} ry={340} fill="#2A170E" opacity={0.7} />
          <ellipse cx={120} cy={1200} rx={220} ry={280} fill="#412615" opacity={0.5} />
        </svg>
      </Layer>

      {/* --- the fingertip --------------------------------------------- */}
      <Layer p={1} dof={0.6}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <g transform="translate(520 1010) rotate(-6)">
            <Fingertip scale={1.72 + reveal * 0.06} ridgeDensity={44} frame={frame} sheen={1} poreReveal={reveal} />
          </g>
          <g transform="translate(520 1010) rotate(-6)">
            <SkinPapillae count={160} seed={5} opacity={0.16} />
          </g>
        </svg>
      </Layer>

      {/* --- forensic rings -------------------------------------------- */}
      <Layer p={1.05}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <MinutiaRing x={430} y={1020} r={86} at={ringA} frame={frame} label="BIFURKASI" />
          <MinutiaRing x={690} y={1180} r={62} at={ringB} frame={frame} label="TITIK AKHIR" tint="#BFE6EE" />
        </svg>
      </Layer>

      <Badge label="Peluang identik ≈ 1 : 64 miliar" sub="ESTIMASI MINUTIAE" side="right" top={250} at={D * 0.58} />
      <Halation x={520} y={880} r={700} color="#FFB877" strength={0.16} />
      <Layer p={1.35}>
        <Dust count={26} seed={31} width={1080} height={1700} size={2.4} tint="#FFD9AE" speed={0.5} top={120} opacity={0.35} />
      </Layer>
      <CaptionScrim />
      <Vignette strength={0.44} />
      <Captions narration="y2" lead={lead} voFrames={vo} />
    </Stage>
  );
};

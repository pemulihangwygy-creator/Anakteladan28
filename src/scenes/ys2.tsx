import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust, Shaft } from '../stage/atmosphere';
import { HandMacro } from '../stage/figures';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { clamp01, fbm, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 02 — macro. A fingertip under a desk lamp: skin, ridges, one bead of
 * moisture. The camera crawls along the ridge field and pushes into the print.
 */
export const Y2: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: -70, py: 30, zoom: 0.98, rot: 0.8 },
    { at: D * 0.4, px: -10, py: -10, zoom: 1.04, rot: 0.2 },
    { at: D * 0.75, px: 26, py: -26, zoom: 1.1, rot: -0.3 },
    { at: D, px: 44, py: -52, zoom: 1.18, rot: -0.5 },
  ]);
  const cam = drift(base, frame, 4.1, 3.5);

  // bokeh from the lamp behind the subject
  const bokeh = [
    { x: 190, y: 250, r: 56, o: 0.16 },
    { x: 900, y: 300, r: 74, o: 0.12 },
    { x: 972, y: 610, r: 44, o: 0.1 },
  ];

  // a single bead of moisture swells on the pad, then lets go
  const beadP = clamp01((frame - D * 0.34) / (D * 0.5));
  const bead = smooth(beadP);
  const wet = 0.55 + 0.45 * Math.sin((frame / 70) * Math.PI * 2) * 0.4;

  return (
    <Stage cam={cam} background="#070503">
      {/* ---- background: dark room, lamp bloom ------------------------- */}
      <Layer p={0.18} dof={9}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(120% 80% at 26% 8%, #3A2415 0%, #180F0A 38%, #070503 74%)',
          }}
        />
        <Plane>
          {bokeh.map((b, i) => (
            <g key={i}>
              <circle cx={b.x} cy={b.y} r={b.r} fill="#FFC98A" opacity={b.o} />
              <circle cx={b.x} cy={b.y} r={b.r * 1.5} fill="#FFB877" opacity={b.o * 0.35} />
            </g>
          ))}
        </Plane>
      </Layer>

      {/* ---- hero: the fingertip --------------------------------------- */}
      <Layer p={1}>
        <HandMacro ridged={1} bead={bead > 0 ? Math.min(1, bead * 2.2) : 0} />

      </Layer>

      {/* ---- atmosphere between skin and lens -------------------------- */}
      <Layer p={1.25} dof={3}>
        <Dust count={40} seed={21} width={1080} height={1300} size={3.4} top={240} tint="#FFD8A8" speed={0.55} />
        <Shaft x={-60} y={120} width={520} height={1300} angle={22} strength={0.16} seed={7} />
      </Layer>

      {/* ---- foreground: out-of-focus knuckle and table edge ------------ */}
      <Layer p={1.55} dof={11}>
        <Plane>
          <path d="M -100 1920 L -60 1180 Q 180 1080 340 1240 L 420 1920 Z" fill="#0A0605" />
          <path d="M 1180 1920 L 1160 1320 Q 980 1240 880 1400 L 840 1920 Z" fill="#080504" />
        </Plane>
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.7} />
      <Captions narration="y2" lead={lead} voFrames={vo} />
    </Stage>
  );
};

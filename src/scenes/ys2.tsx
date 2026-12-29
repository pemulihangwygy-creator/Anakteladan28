import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust, Shaft } from '../stage/atmosphere';
import { HandMacro } from '../stage/scenery';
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
    { at: 0, px: -90, py: 40, zoom: 1.06, rot: 0.9 },
    { at: D * 0.4, px: -20, py: -10, zoom: 1.14, rot: 0.2 },
    { at: D * 0.75, px: 30, py: -30, zoom: 1.24, rot: -0.3 },
    { at: D, px: 60, py: -70, zoom: 1.42, rot: -0.6 },
  ]);
  const cam = drift(base, frame, 4.1, 3.5);

  // bokeh from the lamp behind the subject
  const bokeh = [
    { x: 210, y: 300, r: 88, o: 0.22 },
    { x: 760, y: 210, r: 130, o: 0.16 },
    { x: 930, y: 520, r: 74, o: 0.13 },
    { x: 120, y: 700, r: 110, o: 0.1 },
    { x: 610, y: 430, r: 46, o: 0.18 },
  ];

  // a single bead of sweat sliding down the ridge crest
  const beadP = clamp01((frame - D * 0.3) / (D * 0.6));
  const beadY = 1180 + smooth(beadP) * 300;
  const beadX = 512 + Math.sin(beadP * 5) * 16;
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
        <HandMacro ridged={0.9} />
        <Plane>
          {/* wet sheen along the crest */}
          <path
            d="M 470 800 Q 520 764 582 800 Q 600 900 560 1010 Q 500 1080 452 1010 Q 432 890 470 800 Z"
            fill="#FFD9B0"
            opacity={0.05 * wet}
          />
          {/* the sliding bead */}
          <g opacity={beadP > 0 ? 0.95 : 0}>
            <ellipse cx={beadX} cy={beadY} rx={17} ry={21} fill="#E8C9A8" opacity={0.4} />
            <ellipse cx={beadX} cy={beadY} rx={13} ry={16} fill="#FBE6CE" opacity={0.55} />
            <ellipse cx={beadX - 4} cy={beadY - 6} rx={4.5} ry={5.5} fill="#FFF6E6" opacity={0.9} />
          </g>
        </Plane>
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

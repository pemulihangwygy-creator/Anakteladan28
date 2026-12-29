import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Beam, Badge, PALETTE } from '../stage/art/surface';
import { Audience, Figure, professorPose, shade } from '../stage/art/human';
import { curve, ribbon } from '../stage/art/ink';
import { clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/** An arched window with tracery, glass, and the palm silhouettes beyond it. */
const Window: React.FC<{ x: number; y: number; w: number; h: number; warm: number; seed: number }> = ({ x, y, w, h, warm, seed }) => {
  const uid = useId().replace(/[:]/g, '');
  const arch = curve(
    [
      [x - w / 2, y + h],
      [x - w / 2, y + h * 0.34],
      [x - w * 0.36, y + h * 0.06],
      [x, y],
      [x + w * 0.36, y + h * 0.06],
      [x + w / 2, y + h * 0.34],
      [x + w / 2, y + h],
    ],
    true,
  );
  return (
    <g>
      <defs>
        <linearGradient id={`gl${uid}`} x1="0%" y1="0%" x2="20%" y2="100%">
          <stop offset="0%" stopColor={`rgba(255,238,198,${0.95 * warm})`} />
          <stop offset="42%" stopColor={`rgba(255,214,150,${0.8 * warm})`} />
          <stop offset="100%" stopColor={`rgba(226,168,110,${0.55 * warm})`} />
        </linearGradient>
        <clipPath id={`wc${uid}`}>
          <path d={arch} />
        </clipPath>
      </defs>
      <path d={arch} fill={`url(#gl${uid})`} />
      <g clipPath={`url(#wc${uid})`}>
        {/* haze outside */}
        <ellipse cx={x} cy={y + h * 0.5} rx={w} ry={h * 0.6} fill="#FFF1CE" opacity={0.5} />
        {/* palm + courtyard beyond the glass */}
        <g opacity={0.5} filter="url(#paintFine)">
          {Array.from({ length: 5 }, (_, i) => {
            const px = x - w * 0.3 + i * w * 0.16;
            const py = y + h * (0.62 + (i % 2) * 0.06);
            return (
              <g key={i}>
                <path d={`M ${px} ${py} C ${px + 6} ${py - h * 0.14}, ${px - 4} ${py - h * 0.24}, ${px + 2} ${py - h * 0.34}`} stroke="#7A5A34" strokeWidth={3.4} fill="none" />
                {Array.from({ length: 6 }, (_, k) => {
                  const a = -Math.PI / 2 + (k - 2.5) * 0.42;
                  const len = w * (0.16 + ((k * 7 + seed) % 5) * 0.012);
                  const tx = px + Math.cos(a) * len;
                  const ty = py - h * 0.34 + Math.sin(a) * len;
                  return <path key={k} d={curve([[px, py - h * 0.34], [(px + tx) / 2, (py - h * 0.34 + ty) / 2 - 12], [tx, ty]], false)} stroke="#6B4E2C" strokeWidth={2.2} fill="none" />;
                })}
              </g>
            );
          })}
        </g>
        {/* tracery */}
        <g stroke="#3A2A18" strokeWidth={7} opacity={0.85}>
          <path d={`M ${x} ${y + 8} L ${x} ${y + h}`} />
          <path d={`M ${x - w / 2} ${y + h * 0.42} L ${x + w / 2} ${y + h * 0.42}`} />
          <path d={`M ${x - w / 2} ${y + h * 0.72} L ${x + w / 2} ${y + h * 0.72}`} />
          <path d={curve([[x - w / 2, y + h * 0.34], [x, y + h * 0.16], [x + w / 2, y + h * 0.34]], false)} />
        </g>
        <path d={arch} fill="none" stroke="#2B1D10" strokeWidth={13} opacity={0.7} />
      </g>
    </g>
  );
};

export const Y1: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const cam = drift(
    camPath(frame, [
      { at: 0, px: 0, py: 20, zoom: 1.0, rot: 0.12 },
      { at: D * 0.55, px: -18, py: -14, zoom: 1.07, rot: 0 },
      { at: D, px: -34, py: -40, zoom: 1.13, rot: -0.12 },
    ]),
    frame,
    2.6,
    3.4,
  );
  const breath = Math.sin(frame / 38) * 2.1;
  const gesture = 0.55 + 0.45 * smooth(clamp01((frame - D * 0.22) / (D * 0.3)));
  const pose = professorPose({ crown: [520, 780], height: 700, breath, gesture, facing: 1 });

  return (
    <Stage cam={cam} background="#0B0806">
      {/* --- back wall, windows, and the far balconies ------------------- */}
      <Layer p={0.28} dof={1.2}>
        <Plane>
          <rect width={1080} height={1920} fill="url(#wallGrad)" />
          <svg width="100%" height="100%" viewBox="0 0 1080 1920">
            <defs>
              <linearGradient id="wallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1A120B" />
                <stop offset="38%" stopColor="#2A1C12" />
                <stop offset="72%" stopColor="#3A2718" />
                <stop offset="100%" stopColor="#140D08" />
              </linearGradient>
            </defs>
            <Window x={300} y={170} w={250} h={520} warm={1} seed={3} />
            <Window x={640} y={140} w={300} h={580} warm={0.95} seed={7} />
            {/* panelled wall between the windows */}
            <path d={curve([[700, 700], [980, 690], [1010, 1180], [690, 1190]], true)} fill="#241811" opacity={0.9} />
            <path d={curve([[250, 720], [470, 712], [470, 1160], [250, 1170]], true)} fill="#1E140E" opacity={0.85} />
            {/* cornice */}
            <rect x={0} y={760} width={1080} height={26} fill="#3B2A1B" opacity={0.8} />
            <rect x={0} y={786} width={1080} height={10} fill="#150E09" opacity={0.9} />
          </svg>
        </Plane>
      </Layer>

      {/* --- the raked hall of doctors ----------------------------------- */}
      <Layer p={0.62} dof={2.2}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {/* upper balcony rail */}
          <path d={curve([[-40, 860], [540, 838], [1120, 862], [1120, 900], [-40, 900]], true)} fill="#2B1D13" />
          <Audience
            rows={[
              { y: 900, scale: 0.52, count: 15, seed: 4, haze: 0.5 },
              { y: 1010, scale: 0.62, count: 13, seed: 11, haze: 0.34 },
              { y: 1140, scale: 0.76, count: 11, seed: 19, haze: 0.2 },
              { y: 1300, scale: 0.9, count: 9, seed: 27, haze: 0.1 },
            ]}
            tint="#150E09"
          />
          {/* the riser steps that hold the rows */}
          {[960, 1078, 1216, 1382].map((y, i) => (
            <g key={i}>
              <rect x={-40} y={y} width={1160} height={26 + i * 6} fill="#33220F" opacity={0.9} />
              <rect x={-40} y={y + 26 + i * 6} width={1160} height={12} fill="#150E08" opacity={0.75} />
            </g>
          ))}
          {/* warm bounce off the window side */}
          <path d={curve([[-40, 900], [300, 880], [300, 1500], [-40, 1540]], true)} fill="#FFC078" opacity={0.05} />
        </svg>
      </Layer>

      {/* --- the aisle floor --------------------------------------------- */}
      <Layer p={0.86} dof={1.4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="floorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#160E08" />
              <stop offset="45%" stopColor="#241608" />
              <stop offset="100%" stopColor="#0C0705" />
            </linearGradient>
          </defs>
          <path d={curve([[-60, 1450], [520, 1470], [1140, 1452], [1140, 1980], [-60, 1980]], true)} fill="url(#floorGrad)" />
          {/* light pooling on the boards */}
          <path d={curve([[120, 1560], [560, 1544], [700, 1700], [140, 1720]], true)} fill="#FFB974" opacity={0.1} filter="url(#soft)" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M ${-60 + i * 140} 1500 L ${-160 + i * 160} 1920`} stroke="#0A0604" strokeWidth={2} opacity={0.5} />
          ))}
        </svg>
      </Layer>

      {/* --- lectern ------------------------------------------------------ */}
      <Layer p={1} dof={0.5}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="woodGrad" x1="0%" y1="0%" x2="100%" y2="10%">
              <stop offset="0%" stopColor="#3A2413" />
              <stop offset="40%" stopColor="#6B4522" />
              <stop offset="72%" stopColor="#8A5C2E" />
              <stop offset="100%" stopColor="#2E1C0E" />
            </linearGradient>
          </defs>
          <g>
            <path d={curve([[120, 1460], [300, 1470], [296, 1760], [130, 1752]], true)} fill="url(#woodGrad)" />
            <path d={curve([[112, 1436], [308, 1448], [316, 1478], [116, 1468]], true)} fill="#9B6A34" />
            <path d={curve([[126, 1500], [292, 1510], [288, 1560], [128, 1552]], true)} fill="#2A1A0C" opacity={0.55} />
            {/* books */}
            <path d={curve([[150, 1420], [246, 1428], [244, 1444], [148, 1438]], true)} fill="#7A2E24" />
            <path d={curve([[146, 1406], [238, 1414], [236, 1428], [144, 1422]], true)} fill="#26404F" />
            {/* gooseneck microphone */}
            <path d={ribbon([[300, 1452], [318, 1408], [330, 1382], [316, 1364]], [3.4, 3, 2.6, 2.2])} fill="#1A1A1E" />
            <path d={curve([[310, 1362], [322, 1356], [330, 1366], [318, 1374]], true)} fill="#3A3A42" />
          </g>
        </svg>
      </Layer>

      {/* --- the professor ------------------------------------------------ */}
      <Layer p={1} dof={0}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <ellipse cx={520} cy={1482} rx={120} ry={22} fill="#0A0603" opacity={0.55} filter="url(#soft)" />
          <Figure
            pose={pose}
            skin="#C89873"
            suit="#5A6270"
            shirt="#E4E0D6"
            hair="#C9C6C0"
            rim="#FFCB8E"
            rimSide={1}
            handPose="open"
            hairStyle="swept"
            glasses
            keyLight={1}
          />
        </svg>
      </Layer>

      {/* --- light: three shafts with dust in them ------------------------ */}
      <Layer p={0.4} blend="screen">
        <Beam from={[300, 150]} to={[110, 1400]} topWidth={120} bottomWidth={420} strength={0.3} />
        <Beam from={[640, 120]} to={[520, 1500]} topWidth={150} bottomWidth={520} strength={0.26} />
        <Beam from={[800, 160]} to={[980, 1450]} topWidth={90} bottomWidth={360} strength={0.18} />
        <Dust count={60} seed={12} width={1080} height={1500} size={2.1} tint="#FFE0B0" speed={0.22} top={140} opacity={0.5} />
      </Layer>

      <Badge label="Riyadh · Awal 1980-an" sub="KONFERENSI ANATOMI" at={26} top={250} />
      <CaptionScrim />
      <Vignette strength={0.5} />
      <Captions narration="y1" lead={lead} voFrames={vo} />
    </Stage>
  );
};

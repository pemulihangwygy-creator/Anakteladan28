import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { Dust } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Beam, Badge } from '../stage/art/surface';
import { Audience, Figure, professorPose, shade } from '../stage/art/human';
import { curve, ribbon } from '../stage/art/ink';
import { clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 01 — Riyadh, the early eighties. A lecture hall with three lit windows,
 * a raked floor of seated doctors, and one professor standing at the lectern.
 * Everything is drawn: architecture, crowd, figure, light and dust.
 */

const Window: React.FC<{ x: number; y: number; w: number; h: number; warm: number; seed: number }> = ({ x, y, w, h, warm, seed }) => {
  const uid = useId().replace(/[:]/g, '');
  const arch = curve(
    [
      [x - w / 2, y + h],
      [x - w / 2, y + h * 0.36],
      [x - w * 0.34, y + h * 0.07],
      [x, y + h * 0.02],
      [x + w * 0.34, y + h * 0.07],
      [x + w / 2, y + h * 0.36],
      [x + w / 2, y + h],
    ],
    true,
  );
  return (
    <g>
      <defs>
        <linearGradient id={`gl${uid}`} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor={`rgba(255,246,214,${0.98 * warm})`} />
          <stop offset="34%" stopColor={`rgba(255,226,168,${0.9 * warm})`} />
          <stop offset="72%" stopColor={`rgba(240,196,132,${0.7 * warm})`} />
          <stop offset="100%" stopColor={`rgba(198,150,96,${0.5 * warm})`} />
        </linearGradient>
        <linearGradient id={`rv${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#120C07" />
          <stop offset="55%" stopColor="#2E2013" />
          <stop offset="100%" stopColor="#0D0906" />
        </linearGradient>
        <clipPath id={`wc${uid}`}>
          <path d={arch} />
        </clipPath>
      </defs>
      {/* the reveal, so the window sits in a wall rather than on it */}
      <path
        d={curve(
          [
            [x - w * 0.62, y + h],
            [x - w * 0.62, y + h * 0.34],
            [x - w * 0.42, y + h * 0.02],
            [x, y - h * 0.04],
            [x + w * 0.42, y + h * 0.02],
            [x + w * 0.62, y + h * 0.34],
            [x + w * 0.62, y + h],
          ],
          true,
        )}
        fill={`url(#rv${uid})`}
      />
      <path d={arch} fill={`url(#gl${uid})`} />
      <g clipPath={`url(#wc${uid})`}>
        {/* courtyard beyond: palms, low wall, blazing sky */}
        <ellipse cx={x} cy={y + h * 0.34} rx={w * 0.8} ry={h * 0.4} fill="#FFFBE8" opacity={0.75} />
        <path d={`M ${x - w} ${y + h * 0.62} L ${x + w} ${y + h * 0.62} L ${x + w} ${y + h} L ${x - w} ${y + h} Z`} fill="#C79A62" opacity={0.5} />
        <g opacity={0.55} filter="url(#paintFine)">
          {Array.from({ length: 4 }, (_, i) => {
            const px = x - w * 0.34 + i * w * 0.23;
            const py = y + h * (0.6 + (i % 2) * 0.05);
            const th = h * (0.26 + ((i + seed) % 3) * 0.04);
            return (
              <g key={i}>
                <path d={`M ${px} ${py} C ${px + 5} ${py - th * 0.5}, ${px - 4} ${py - th * 0.8}, ${px + 2} ${py - th}`} stroke="#6E4E2A" strokeWidth={3} fill="none" />
                {Array.from({ length: 7 }, (_, k) => {
                  const a = -Math.PI / 2 + (k - 3) * 0.38;
                  const len = w * (0.13 + ((k * 3 + seed) % 4) * 0.014);
                  const tx = px + Math.cos(a) * len;
                  const ty = py - th + Math.sin(a) * len;
                  return (
                    <path
                      key={k}
                      d={curve([[px, py - th], [px + (tx - px) * 0.6, py - th + (ty - (py - th)) * 0.6 - 8], [tx, ty]], false)}
                      stroke="#6B4A26"
                      strokeWidth={2}
                      fill="none"
                    />
                  );
                })}
              </g>
            );
          })}
        </g>
        {/* mullions */}
        <g stroke="#241809" strokeWidth={9} opacity={0.9}>
          <path d={`M ${x} ${y} L ${x} ${y + h}`} />
          <path d={`M ${x - w / 2} ${y + h * 0.46} L ${x + w / 2} ${y + h * 0.46}`} />
          <path d={`M ${x - w / 2} ${y + h * 0.74} L ${x + w / 2} ${y + h * 0.74}`} />
        </g>
        <g stroke="#241809" strokeWidth={4} opacity={0.7}>
          {Array.from({ length: 5 }, (_, i) => (
            <path key={i} d={`M ${x - w / 2 + (i + 1) * (w / 6)} ${y + h * 0.12} L ${x - w / 2 + (i + 1) * (w / 6)} ${y + h}`} />
          ))}
        </g>
        <path d={arch} fill="none" stroke="#0E0906" strokeWidth={16} opacity={0.75} />
      </g>
      {/* spill on the wall */}
      <ellipse cx={x} cy={y + h * 0.55} rx={w * 1.5} ry={h * 0.95} fill="#FFC078" opacity={0.1 * warm} filter="url(#bloomSoft)" />
    </g>
  );
};

export const Y1: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const cam = drift(
    camPath(frame, [
      { at: 0, px: 0, py: 10, zoom: 1.0, rot: 0.1 },
      { at: D * 0.55, px: -10, py: -16, zoom: 1.09, rot: 0 },
      { at: D, px: -18, py: -46, zoom: 1.18, rot: -0.1 },
    ]),
    frame,
    2.6,
    3,
  );

  const breath = Math.sin(frame / 42) * 2.6;
  const gesture = 0.35 + 0.65 * smooth(clamp01((frame - D * 0.18) / (D * 0.34)));
  const pose = professorPose({ crown: [566, 792], height: 356, breath: breath * 0.32, gesture, facing: 1 });

  return (
    <Stage cam={cam} background="#0A0705">
      {/* --- back wall and windows --------------------------------------- */}
      <Layer p={0.24} dof={1.4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="wall1" x1="10%" y1="0%" x2="90%" y2="100%">
              <stop offset="0%" stopColor="#241A11" />
              <stop offset="34%" stopColor="#3A2A1B" />
              <stop offset="62%" stopColor="#2A1E14" />
              <stop offset="100%" stopColor="#140E09" />
            </linearGradient>
            <linearGradient id="panel1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2E2116" />
              <stop offset="100%" stopColor="#1A120C" />
            </linearGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#wall1)" />
          <Window x={196} y={150} w={250} h={520} warm={0.95} seed={3} />
          <Window x={540} y={112} w={286} h={580} warm={1} seed={7} />
          <Window x={884} y={168} w={230} h={500} warm={0.9} seed={5} />
          {/* pilasters between the bays */}
          {[352, 700].map((x, i) => (
            <g key={i}>
              <path d={curve([[x - 22, 60], [x + 22, 60], [x + 26, 1120], [x - 26, 1120]], true)} fill="url(#panel1)" />
              <path d={`M ${x + 18} 70 L ${x + 22} 1112`} stroke="#8A6A42" strokeWidth={2} opacity={0.35} />
            </g>
          ))}
          {/* cornice and dado */}
          <rect x={0} y={742} width={1080} height={20} fill="#412F1D" />
          <rect x={0} y={762} width={1080} height={9} fill="#100B07" opacity={0.9} />
          <rect x={0} y={1120} width={1080} height={26} fill="#2A1D12" />
          {/* wall sconces */}
          {[352, 700].map((x, i) => (
            <g key={`s${i}`}>
              <path d={`M ${x} 520 L ${x} 486`} stroke="#3A2A18" strokeWidth={3} />
              <path d={curve([[x - 26, 500], [x, 476], [x + 26, 500], [x, 512]], true)} fill="#5A4026" />
              <ellipse cx={x} cy={492} rx={44} ry={40} fill="#FFD9A0" opacity={0.18} filter="url(#bloomSoft)" />
            </g>
          ))}
        </svg>
      </Layer>

      {/* --- the hall ----------------------------------------------------- */}
      <Layer p={0.58} dof={2.2}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <rect x={-40} y={1140} width={1160} height={800} fill="#150F09" />
          <Audience
            rows={[
              { y: 900, scale: 0.46, count: 17, seed: 4, haze: 0.52 },
              { y: 990, scale: 0.54, count: 15, seed: 12, haze: 0.4 },
              { y: 1086, scale: 0.62, count: 13, seed: 21, haze: 0.28 },
              { y: 1190, scale: 0.7, count: 1, seed: 33, haze: 0.16 },
            ]}
          />
          {/* riser nosings between the rows */}
          {[984, 1078, 1194, 1342, 1512].map((y, i) => (
            <g key={i}>
              <rect x={-40} y={y} width={1160} height={12 + i * 2} fill="#2E1F0F" />
              <rect x={-40} y={y + 12 + i * 2} width={1160} height={9} fill="#0C0805" opacity={0.85} />
            </g>
          ))}
          {/* haze between the camera and the back rows */}
          <rect width={1080} height={1920} fill="#FFC078" opacity={0.05} />
        </svg>
      </Layer>

      {/* --- foreground aisle -------------------------------------------- */}
      <Layer p={0.94} dof={1.2}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="floor1" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1C130B" />
              <stop offset="40%" stopColor="#2A1B0E" />
              <stop offset="100%" stopColor="#0A0604" />
            </linearGradient>
          </defs>
          <path d={curve([[-60, 1470], [520, 1482], [1140, 1462], [1140, 1980], [-60, 1980]], true)} fill="url(#floor1)" />
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M ${-60 + i * 170} 1490 L ${-220 + i * 220} 1980`} stroke="#0A0604" strokeWidth={2.4} opacity={0.6} />
          ))}
          <path d={curve([[300, 1470], [780, 1470], [980, 1980], [90, 1980]], true)} fill="#1E150C" opacity={0.85} />
          <path d={curve([[300, 1470], [780, 1470], [980, 1980], [90, 1980]], true)} fill="none" stroke="#6A4A28" strokeWidth={3} opacity={0.35} />
          <ellipse cx={520} cy={1600} rx={360} ry={140} fill="#FFB877" opacity={0.12} filter="url(#bloomSoft)" />
          <ellipse cx={520} cy={1560} rx={190} ry={60} fill="#FFD9A8" opacity={0.08} filter="url(#soft)" />
        </svg>
      </Layer>

      {/* --- the professor ------------------------------------------------ */}
      <Layer p={1} dof={0}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <ellipse cx={566} cy={1010} rx={250} ry={330} fill="#FFC078" opacity={0.12} filter="url(#bloomSoft)" />
          <Figure
            pose={pose}
            skin="#7A5741"
            suit="#1E2229"
            shirt="#8E8778"
            hair="#2A2B2E"
            rim="#FFE4BC"
            rimSide={1}
            handPose="open"
            hairStyle="short"
            keyLight={1.9}
            groundY={1132}
          />
        </svg>
      </Layer>

      {/* --- lectern, in front of the speaker ----------------------------- */}
      <Layer p={1} dof={0.4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="wood1" x1="0%" y1="0%" x2="100%" y2="10%">
              <stop offset="0%" stopColor="#2A1A0E" />
              <stop offset="38%" stopColor="#6A4522" />
              <stop offset="72%" stopColor="#8A5C30" />
              <stop offset="100%" stopColor="#241407" />
            </linearGradient>
          </defs>
          <ellipse cx={566} cy={1222} rx={150} ry={26} fill="#080503" opacity={0.55} filter="url(#soft)" />
          <g transform="translate(474 517) scale(0.42)">
          <path d={curve([[96, 1290], [330, 1306], [322, 1668], [104, 1656]], true)} fill="url(#wood1)" />
          <path d={curve([[88, 1268], [338, 1284], [348, 1318], [94, 1302]], true)} fill="#9A6A36" />
          <path d={curve([[88, 1318], [348, 1332], [346, 1350], [90, 1336]], true)} fill="#1A1008" opacity={0.6} />
          {/* books */}
          <path d={curve([[128, 1252], [232, 1260], [230, 1280], [126, 1272]], true)} fill="#7A2E24" />
          <path d={curve([[124, 1236], [222, 1244], [220, 1258], [122, 1250]], true)} fill="#26404F" />
          {/* microphone */}
          <path d={ribbon([[318, 1290], [336, 1246], [344, 1216], [328, 1198]], [4, 3.4, 3, 2.4])} fill="#17171B" />
          <path d={curve([[322, 1196], [336, 1190], [344, 1202], [330, 1210]], true)} fill="#3A3A42" />
          </g>
        </svg>
      </Layer>

      {/* --- the row we are standing behind -------------------------------- */}
      <Layer p={1.55} dof={7}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <g opacity={0.92}>
            <Audience
              rows={[
                { y: 1500, scale: 1.15, count: 5, seed: 71, haze: 0.02 },
                { y: 1740, scale: 1.5, count: 4, seed: 83, haze: 0 },
              ]}
              tint="#0B0806"
              silhouette
            />
            <rect width={1080} height={1920} fill="#0A0705" opacity={0.62} />
            <rect x={0} y={0} width={1080} height={900} fill="#FFB877" opacity={0.05} />
          </g>
        </svg>
      </Layer>

      {/* --- light -------------------------------------------------------- */}
      <Layer p={0.36} blend="screen">
        <Beam from={[196, 190]} to={[40, 1500]} topWidth={130} bottomWidth={420} strength={0.24} />
        <Beam from={[540, 150]} to={[470, 1560]} topWidth={160} bottomWidth={560} strength={0.28} />
        <Beam from={[884, 210]} to={[1010, 1480]} topWidth={100} bottomWidth={380} strength={0.18} />
        <Dust count={54} seed={12} width={1080} height={1500} size={2.2} tint="#FFE0B0" speed={0.2} top={150} opacity={0.55} />
      </Layer>

      <Badge label="Riyadh · Awal 1980-an" sub="KONFERENSI ANATOMI" at={26} top={250} />
      <CaptionScrim />
      <Vignette strength={0.5} />
      <Captions narration="y1" lead={lead} voFrames={vo} />
    </Stage>
  );
};

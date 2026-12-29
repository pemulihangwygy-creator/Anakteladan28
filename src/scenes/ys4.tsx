import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { Dust, Mist } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Badge, Halation } from '../stage/art/surface';
import { MountainWall, Pines, peakProfile, strataPath, StrataLayer } from '../stage/art/nature';
import { curve, Pt, ribbon } from '../stage/art/ink';
import { seeded, clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 04 — isostasy, as one cutaway.
 *
 * Above the ground line: three ranges with snow computed from elevation and
 * clipped to each ridge. Below it: the same continent, folded strata and a root
 * floating in the mantle. The mountain mass overlaps the cutaway by 60 px so no
 * seam can appear at the ground line.
 */
export const Y4: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const cam = drift(
    camPath(frame, [
      { at: 0, px: 0, py: -80, zoom: 1.2, rot: 0.18 },
      { at: D * 0.45, px: 0, py: 20, zoom: 1.1, rot: 0 },
      { at: D, px: 10, py: 210, zoom: 1.02, rot: -0.16 },
    ]),
    frame,
    5.2,
    2.2,
  );

  const GROUND = 1096;
  const farProfile = peakProfile({
    seed: 5,
    peaks: [
      { x: 40, h: 250, w: 300 },
      { x: 400, h: 330, w: 280 },
      { x: 780, h: 290, w: 290 },
      { x: 1060, h: 320, w: 260 },
    ],
    rough: 1.3,
  });
  const midProfile = peakProfile({
    seed: 11,
    peaks: [
      { x: 150, h: 400, w: 240 },
      { x: 520, h: 520, w: 220 },
      { x: 880, h: 430, w: 240 },
    ],
    rough: 1.05,
  });

  /** The continent: the ground line, the flanks, and the root keel. */
  const crust = useMemo(() => {
    const top: Pt[] = [];
    for (let x = -100; x <= 1180; x += 40) top.push([x, GROUND + 30 + Math.sin(x * 0.005) * 10]);
    const root = curve([
      [1180, GROUND + 30],
      [1000, GROUND + 250],
      [860, GROUND + 470],
      [700, GROUND + 640],
      [540, GROUND + 745],
      [390, GROUND + 630],
      [230, GROUND + 440],
      [90, GROUND + 240],
      [-100, GROUND + 30],
    ]);
    return `${curve(top)} L ${top[top.length - 1][0]} ${top[top.length - 1][1]} ${root.replace(/^M/, 'L')} Z`;
  }, []);

  const layers: StrataLayer[] = useMemo(
    () => [
      { y: 34, thickness: 40, tint: ['#A38455', '#C6A874'], fold: 30, seed: 1 },
      { y: 82, thickness: 54, tint: ['#6E5236', '#9C7C52'], fold: 40, seed: 2.4 },
      { y: 146, thickness: 46, tint: ['#513A28', '#7C5E3E'], fold: 48, seed: 3.7 },
      { y: 200, thickness: 66, tint: ['#8A6C48', '#B49468'], fold: 56, seed: 5.1 },
      { y: 276, thickness: 52, tint: ['#40301F', '#5E4830'], fold: 62, seed: 6.3 },
      { y: 338, thickness: 80, tint: ['#5E4630', '#8E6E4A'], fold: 70, seed: 7.9 },
      { y: 428, thickness: 88, tint: ['#332419', '#4E3A28'], fold: 78, seed: 9.2 },
      { y: 526, thickness: 120, tint: ['#241A12', '#3A2A1C'], fold: 84, seed: 10.6 },
    ],
    [],
  );

  const convection = useMemo(() => {
    const rnd = seeded(41);
    return Array.from({ length: 14 }, () => ({
      x: rnd() * 1080,
      y: GROUND + 520 + rnd() * 300,
      r: 80 + rnd() * 180,
      o: 0.06 + rnd() * 0.16,
    }));
  }, []);

  const arrowT = smooth(clamp01((frame - D * 0.34) / 26));

  return (
    <Stage cam={cam} background="#0B0D14">
      {/* --- sky --------------------------------------------------------- */}
      <Layer p={0.14} dof={2.6}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="sky4" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0A1424" />
              <stop offset="30%" stopColor="#1C2A40" />
              <stop offset="58%" stopColor="#4A5266" />
              <stop offset="80%" stopColor="#8E7B6C" />
              <stop offset="100%" stopColor="#C9976A" />
            </linearGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#sky4)" />
          <ellipse cx={210} cy={520} rx={460} ry={200} fill="#FFD9A8" opacity={0.18} filter="url(#bloomSoft)" />
        </svg>
      </Layer>

      {/* --- far range ---------------------------------------------------- */}
      <Layer p={0.3} dof={2.4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <MountainWall from={-100} to={1180} base={GROUND - 4} profile={farProfile} rock={['#3E4658', '#5E6A80', '#8794A8']} snow={0.28} haze="#A8B6C8" hazeAmount={0.62} seed={6} detail={0.6} />
        </svg>
      </Layer>

      {/* --- near range --------------------------------------------------- */}
      <Layer p={0.58} dof={1.4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <MountainWall from={-100} to={1180} base={GROUND + 40} profile={midProfile} rock={['#2C3242', '#49505F', '#6E7889']} snow={0.92} haze="#C6CFDC" hazeAmount={0.2} seed={13} detail={1} />
        </svg>
      </Layer>

      {/* --- the cutaway --------------------------------------------------- */}
      <Layer p={1} dof={0.2}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <clipPath id="crustClip">
              <path d={crust} />
            </clipPath>
            <linearGradient id="mantleG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2A1208" />
              <stop offset="24%" stopColor="#5E2A10" />
              <stop offset="54%" stopColor="#B45A1C" />
              <stop offset="78%" stopColor="#E07A2A" />
              <stop offset="100%" stopColor="#5E2A10" />
            </linearGradient>
            <radialGradient id="mantleGlow" cx="50%" cy="58%" r="52%">
              <stop offset="0%" stopColor="#FFB968" stopOpacity={0.6} />
              <stop offset="52%" stopColor="#E87828" stopOpacity={0.24} />
              <stop offset="100%" stopColor="#E87828" stopOpacity={0} />
            </radialGradient>
            <linearGradient id="crustG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7A5F40" />
              <stop offset="30%" stopColor="#4E3927" />
              <stop offset="70%" stopColor="#2C1E15" />
              <stop offset="100%" stopColor="#170F0A" />
            </linearGradient>
          </defs>

          {/* mantle */}
          <rect x={-100} y={GROUND} width={1280} height={1000} fill="url(#mantleG)" />
          <rect x={-100} y={GROUND} width={1280} height={1000} fill="url(#mantleGlow)" />
          {convection.map((c, i) => (
            <ellipse key={i} cx={c.x + Math.sin(frame / 120 + i) * 16} cy={c.y} rx={c.r} ry={c.r * 0.44} fill="#FFC27A" opacity={c.o} filter="url(#soft)" />
          ))}
          {/* the crust: one solid mass, heat-rimmed */}
          <path d={crust} fill="url(#crustG)" />
          <path d={crust} fill="none" stroke="#FFB066" strokeWidth={22} opacity={0.4} filter="url(#soft)" />
          <g clipPath="url(#crustClip)">
            {layers.map((l, i) => (
              <path key={i} d={strataPath(l, -100, 1180, GROUND, 16)} fill={l.tint[0]} opacity={0.96} filter="url(#paintFine)" />
            ))}
            {layers.map((l, i) => (
              <path key={`h${i}`} d={strataPath({ ...l, y: l.y + 4, thickness: 5 }, -100, 1180, GROUND, 16)} fill={l.tint[1]} opacity={0.55} />
            ))}
            <ellipse cx={540} cy={GROUND + 700} rx={330} ry={210} fill="#FF9A4A" opacity={0.26} filter="url(#bloomSoft)" />
          </g>
          <path d={crust} fill="none" stroke="#0B0704" strokeWidth={2.5} opacity={0.5} />
          {/* turf line, broken by rocks, so the cutaway has a lip instead of a ruled edge */}
          <path d={curve([[-100, GROUND + 32], [240, GROUND + 22], [560, GROUND + 40], [860, GROUND + 24], [1180, GROUND + 36]], false)} stroke="#1B2416" strokeWidth={20} fill="none" opacity={0.9} />
          <path d={curve([[-100, GROUND + 26], [240, GROUND + 16], [560, GROUND + 34], [860, GROUND + 18], [1180, GROUND + 30]], false)} stroke="#3A4A2A" strokeWidth={7} fill="none" opacity={0.6} />
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse key={i} cx={60 + i * 92} cy={GROUND + 40 + (i % 3) * 9} rx={16 + (i % 4) * 7} ry={7 + (i % 3) * 3} fill="#20281A" opacity={0.7} />
          ))}

          {/* buoyancy vectors */}
          {[-190, 0, 190].map((dx, i) => (
            <g key={i} opacity={0.45 * smooth(clamp01((arrowT - i * 0.15) / 0.6))}>
              <path d={`M ${540 + dx} ${GROUND + 150} L ${540 + dx} ${GROUND + 690}`} stroke="#9FE6E0" strokeWidth={2.2} strokeDasharray="13 11" fill="none" />
              <path d={ribbon([[540 + dx, GROUND + 690], [540 + dx, GROUND + 730]], [8, 1.4])} fill="#9FE6E0" />
            </g>
          ))}
        </svg>
      </Layer>

      {/* --- foreground pines and mist ----------------------------------- */}
      <Layer p={1.28} dof={4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <Pines count={16} seed={31} y={GROUND + 44} spread={1160} height={150} color="#0A1118" opacity={0.98} />
        </svg>
        <Mist y={GROUND - 90} height={260} opacity={0.24} tint="#AFC0D0" />
        <Dust count={26} seed={29} width={1080} height={860} size={2} tint="#E8D4BC" speed={0.28} top={240} opacity={0.3} />
      </Layer>

      <Badge label="Abad ke-19 · Isostasi" sub="AKAR BENUA DALAM MANTEL" at={D * 0.2} top={250} />
      <Halation x={540} y={GROUND + 620} r={700} color="#FF9A4A" strength={0.16} />
      <CaptionScrim />
      <Vignette strength={0.44} />
      <Captions narration="y4" lead={lead} voFrames={vo} />
    </Stage>
  );
};

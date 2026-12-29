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
 * Shot 04 — isostasy. One unbroken cross-section: the peaks, the strata folding
 * under them, the crustal root, and the mantle it floats in. Snow is computed
 * from elevation and clipped to the ridge; the root is the same mass as the
 * mountain, so nothing can shear at the ground line.
 */
export const Y4: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const fall = smooth(clamp01(frame / D));
  const cam = drift(
    camPath(frame, [
      { at: 0, px: 0, py: -170, zoom: 1.22, rot: 0.25 },
      { at: D * 0.42, px: 0, py: -40, zoom: 1.12, rot: 0 },
      { at: D, px: 12, py: 150, zoom: 1.04, rot: -0.2 },
    ]),
    frame,
    5.2,
    2.4,
  );

  const HORIZON = 1160;
  const farProfile = peakProfile({
    seed: 5,
    peaks: [
      { x: 60, h: 300, w: 320 },
      { x: 420, h: 420, w: 300 },
      { x: 760, h: 350, w: 300 },
      { x: 1040, h: 380, w: 280 },
    ],
    rough: 1.4,
  });
  const midProfile = peakProfile({
    seed: 11,
    peaks: [
      { x: 180, h: 470, w: 260 },
      { x: 560, h: 620, w: 230 },
      { x: 900, h: 500, w: 250 },
    ],
    rough: 1.1,
  });

  // the crust: everything under the horizon, including the buoyant root
  const crust = useMemo(() => {
    const top: Pt[] = [];
    for (let x = -80; x <= 1160; x += 40) top.push([x, HORIZON + Math.sin(x * 0.006) * 8]);
    const root = curve([
      [1160, HORIZON],
      [980, 1300],
      [860, 1500],
      [700, 1660],
      [560, 1780],
      [430, 1660],
      [280, 1480],
      [140, 1300],
      [-80, HORIZON],
    ]);
    return `${curve(top)} L ${top[top.length - 1][0]} ${top[top.length - 1][1]} ${root.replace(/^M/, 'L')} Z`;
  }, []);

  const layers: StrataLayer[] = useMemo(
    () => [
      { y: 22, thickness: 44, tint: ['#9A7E52', '#C6AA78'], fold: 26, seed: 1 },
      { y: 84, thickness: 62, tint: ['#6A4F35', '#9A7A50'], fold: 34, seed: 2.4 },
      { y: 152, thickness: 54, tint: ['#4E3A28', '#7A5C3C'], fold: 42, seed: 3.7 },
      { y: 214, thickness: 74, tint: ['#7C6142', '#B08F62'], fold: 50, seed: 5.1 },
      { y: 296, thickness: 60, tint: ['#3E2E22', '#5E4630'], fold: 58, seed: 6.3 },
      { y: 364, thickness: 88, tint: ['#5A4430', '#8A6B48'], fold: 62, seed: 7.9 },
      { y: 462, thickness: 96, tint: ['#33251B', '#4E3A2A'], fold: 70, seed: 9.2 },
      { y: 566, thickness: 120, tint: ['#241A14', '#3A2A1E'], fold: 76, seed: 10.6 },
    ],
    [],
  );

  const arrows = useMemo(() => {
    const out: string[] = [];
    [-180, 0, 180].forEach((dx) => {
      const x = 560 + dx;
      const y0 = HORIZON + 120;
      const y1 = 1690;
      out.push(`M ${x} ${y0} L ${x} ${y1}`);
    });
    return out;
  }, []);

  const convection = useMemo(() => {
    const rnd = seeded(41);
    return Array.from({ length: 16 }, () => ({
      x: rnd() * 1080,
      y: 1600 + rnd() * 320,
      r: 60 + rnd() * 160,
      o: 0.05 + rnd() * 0.15,
    }));
  }, []);

  return (
    <Stage cam={cam} background="#0B0D14">
      {/* --- sky --------------------------------------------------------- */}
      <Layer p={0.16} dof={2.6}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="sky4" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0C1524" />
              <stop offset="34%" stopColor="#1E2C42" />
              <stop offset="64%" stopColor="#4C5468" />
              <stop offset="84%" stopColor="#8E7E74" />
              <stop offset="100%" stopColor="#C2946A" />
            </linearGradient>
          </defs>
          <rect width={1080} height={HORIZON + 60} fill="url(#sky4)" />
          <ellipse cx={180} cy={520} rx={420} ry={180} fill="#FFD9A8" opacity={0.16} filter="url(#bloomSoft)" />
          <ellipse cx={860} cy={680} rx={360} ry={130} fill="#D9C4C0" opacity={0.12} filter="url(#bloomSoft)" />
        </svg>
      </Layer>

      {/* --- far range --------------------------------------------------- */}
      <Layer p={0.34} dof={2.2}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <MountainWall from={-80} to={1160} base={HORIZON - 30} profile={farProfile} rock={['#3A4256', '#5A657C', '#8090A8']} snow={0.9} haze="#A8B6C8" hazeAmount={0.5} seed={6} detail={0.7} />
          <Pines count={26} seed={9} y={HORIZON - 26} spread={1160} height={40} color="#2A3444" opacity={0.9} />
        </svg>
      </Layer>

      {/* --- middle range ------------------------------------------------ */}
      <Layer p={0.62} dof={1.4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <MountainWall from={-80} to={1160} base={HORIZON - 6} profile={midProfile} rock={['#2E3444', '#4A5164', '#6E7A8E']} snow={1} haze="#C6CFDC" hazeAmount={0.28} seed={13} detail={1} />
          <Pines count={30} seed={17} y={HORIZON - 4} spread={1160} height={62} color="#16202A" />
        </svg>
      </Layer>

      {/* --- the cutaway: crust, strata, root, mantle -------------------- */}
      <Layer p={1} dof={0.3}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <clipPath id="crustClip">
              <path d={crust} />
            </clipPath>
            <linearGradient id="mantleG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3A1E12" />
              <stop offset="28%" stopColor="#7A3A16" />
              <stop offset="58%" stopColor="#C4641F" />
              <stop offset="82%" stopColor="#8A3A14" />
              <stop offset="100%" stopColor="#2A1208" />
            </linearGradient>
            <linearGradient id="crustG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6A5238" />
              <stop offset="26%" stopColor="#4A3626" />
              <stop offset="64%" stopColor="#2E2018" />
              <stop offset="100%" stopColor="#1A120C" />
            </linearGradient>
            <radialGradient id="mantleGlow" cx="50%" cy="62%" r="60%">
              <stop offset="0%" stopColor="#FFB25C" stopOpacity={0.55} />
              <stop offset="60%" stopColor="#E07A2A" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#E07A2A" stopOpacity={0} />
            </radialGradient>
          </defs>

          {/* mantle bath: crushed to near-black just under the crust so the
              silhouette of the continent reads before any warm detail */}
          <rect x={-80} y={HORIZON - 40} width={1240} height={1100} fill="url(#mantleG)" />
          <rect x={-80} y={HORIZON - 40} width={1240} height={1100} fill="url(#mantleGlow)" />
          <rect x={-80} y={HORIZON - 40} width={1240} height={210} fill="#12080A" opacity={0.55} />
          {convection.map((c, i) => (
            <ellipse key={i} cx={c.x} cy={c.y + Math.sin(frame / 90 + i) * 14} rx={c.r} ry={c.r * 0.5} fill="#FFC27A" opacity={c.o * 0.8} filter="url(#soft)" />
          ))}

          {/* the continent: crust, folded strata, and the root that floats in the mantle */}
          <path d={crust} fill="url(#crustG)" />
          <path d={crust} fill="none" stroke="#FFB066" strokeWidth={26} opacity={0.35} filter="url(#soft)" />
          <g clipPath="url(#crustClip)">
            {layers.map((l, i) => (
              <path
                key={i}
                d={strataPath(l, -80, 1160, HORIZON, 16)}
                fill={l.tint[0]}
                opacity={0.94}
                filter="url(#paintFine)"
              />
            ))}
            {/* strata highlights so the fold reads in depth */}
            {layers.map((l, i) => (
              <path
                key={`h${i}`}
                d={strataPath({ ...l, y: l.y + 3, thickness: 4 }, -80, 1160, HORIZON, 16)}
                fill={l.tint[1]}
                opacity={0.5}
              />
            ))}
            {/* heat bleeds into the deepest part of the root */}
            <ellipse cx={560} cy={1690} rx={300} ry={190} fill="#FF9A4A" opacity={0.28} filter="url(#bloomSoft)" />
            {/* surface vegetation line stays inside the crust */}
            <path d={curve([[-80, HORIZON - 30], [300, HORIZON - 26], [700, HORIZON - 34], [1160, HORIZON - 26]], false)} stroke="#16202A" strokeWidth={16} fill="none" />
          </g>
          <path d={crust} fill="none" stroke="#0B0805" strokeWidth={3} opacity={0.55} />

          {/* buoyancy: dashed vectors, drawn as tapered ribbons so they are not hairlines */}
          {arrows.map((d, i) => (
            <g key={i} opacity={0.5 * smooth(clamp01((frame - D * 0.3 - i * 8) / 24))}>
              <path d={d} stroke="#9FE6E0" strokeWidth={2.4} strokeDasharray="14 12" fill="none" />
            </g>
          ))}
          {[-180, 0, 180].map((dx, i) => (
            <path
              key={i}
              d={ribbon([[560 + dx, 1680], [560 + dx, 1720]], [9, 1.6])}
              fill="#9FE6E0"
              opacity={0.5 * smooth(clamp01((frame - D * 0.34 - i * 8) / 24))}
            />
          ))}
        </svg>
      </Layer>

      {/* --- foreground ridge, romantic framing -------------------------- */}
      <Layer p={1.3} dof={5}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <Pines count={12} seed={31} y={1290} spread={1160} height={150} color="#0A1118" opacity={0.98} />
        </svg>
        <Mist y={1120} height={220} opacity={0.2} tint="#AFC0D0" />
        <Dust count={26} seed={29} width={1080} height={900} size={2} tint="#E8D4BC" speed={0.3} top={300} opacity={0.28} />
      </Layer>

      <Badge label="Abad ke-19 · Isostasi" sub="AKAR BENUA DALAM MANTEL" at={D * 0.2} top={250} />
      <Halation x={560} y={1560} r={620} color="#FF9A4A" strength={0.14} />
      <CaptionScrim />
      <Vignette strength={0.42} />
      <Captions narration="y4" lead={lead} voFrames={vo} />
    </Stage>
  );
};

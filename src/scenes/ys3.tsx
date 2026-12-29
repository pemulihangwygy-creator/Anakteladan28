import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { Dust, Embers } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Beam, Badge, Halation } from '../stage/art/surface';
import { StarCutaway, Supernova, Meteor } from '../stage/art/cosmos';
import { blob, curve } from '../stage/art/ink';
import { seeded, clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 03 — a supergiant in cutaway, shell by shell down to iron, then the
 * collapse and the shockwave that seeds the meteors falling on the planet.
 */
export const Y3: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const cam = drift(
    camPath(frame, [
      { at: 0, px: -24, py: 10, zoom: 1.04, rot: -0.4 },
      { at: D * 0.52, px: 6, py: -18, zoom: 1.12, rot: 0 },
      { at: D, px: 24, py: 30, zoom: 1.2, rot: 0.5 },
    ]),
    frame,
    3.2,
    3,
  );

  const boom = D * 0.46;
  const before = smooth(clamp01((frame - D * 0.04) / (D * 0.3)));
  const blast = smooth(clamp01((frame - boom) / (D * 0.34)));
  const starScale = 1 - 0.35 * clamp01((frame - (boom - D * 0.1)) / (D * 0.1));
  const starFade = 1 - clamp01((frame - boom) / (D * 0.1));

  const meteors = useMemo(() => {
    const rnd = seeded(23);
    return Array.from({ length: 7 }, (_, i) => ({
      from: [180 + rnd() * 700, 240 + rnd() * 520] as [number, number],
      to: [320 + rnd() * 640, 1180 + rnd() * 380] as [number, number],
      bow: 60 + rnd() * 180,
      w: 3.2 + rnd() * 4.2,
      delay: i * 5,
      dur: 46 + rnd() * 40,
      hot: i % 3 === 0 ? '#FFE7C4' : '#FFC287',
    }));
  }, []);

  return (
    <Stage cam={cam} background="#05060C">
      {/* --- deep field ------------------------------------------------- */}
      <Layer p={0.14} dof={2}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <radialGradient id="neb1" cx="30%" cy="18%" r="70%">
              <stop offset="0%" stopColor="#26396B" stopOpacity={0.55} />
              <stop offset="60%" stopColor="#131E3A" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#05060C" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="neb2" cx="76%" cy="72%" r="66%">
              <stop offset="0%" stopColor="#5A2A44" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#05060C" stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect width={1080} height={1920} fill="#05060C" />
          <rect width={1080} height={1920} fill="url(#neb1)" />
          <rect width={1080} height={1920} fill="url(#neb2)" />
          <g opacity={0.9}>
            {Array.from({ length: 240 }, (_, i) => {
              const rnd = seeded(i + 3);
              const x = rnd() * 1080;
              const y = rnd() * 1920;
              const r = 0.7 + rnd() * 1.8;
              return <circle key={i} cx={x} cy={y} r={r} fill={i % 7 === 0 ? '#FFD9B0' : '#DCE7FF'} opacity={0.25 + rnd() * 0.6} />;
            })}
          </g>
        </svg>
      </Layer>

      {/* --- the star / the blast --------------------------------------- */}
      <Layer p={1} dof={0}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {starFade > 0.001 ? (
            <g opacity={starFade} transform={`translate(540 860) scale(${starScale}) translate(-540 -860)`}>
              <StarCutaway cx={540} cy={860} r={430} frame={frame} reveal={0.35 + before * 0.65} />
            </g>
          ) : null}
          {blast > 0.001 ? (
            <g opacity={clamp01(blast * 1.6)}>
              <Supernova cx={540} cy={880} r={880} t={blast} />
            </g>
          ) : null}
          {/* the flash that carries the cut */}
          <defs>
            <radialGradient id="flashG">
              <stop offset="0%" stopColor="#FFFDF4" stopOpacity={1} />
              <stop offset="38%" stopColor="#FFF0CE" stopOpacity={0.72} />
              <stop offset="72%" stopColor="#FFD2A0" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#FFB877" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={540} cy={880} r={180 + 980 * blast} fill="url(#flashG)" opacity={Math.max(0, 0.92 - blast * 1.9) * (frame > boom - 4 ? 1 : 0)} />
        </svg>
      </Layer>

      {/* --- the planet limb and the falling meteors --------------------- */}
      <Layer p={1.18} dof={1.2}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <radialGradient id="planetG" cx="50%" cy="8%" r="80%">
              <stop offset="0%" stopColor="#3B2A2A" stopOpacity={0} />
              <stop offset="62%" stopColor="#1A1620" stopOpacity={0.86} />
              <stop offset="100%" stopColor="#080A12" stopOpacity={1} />
            </radialGradient>
          </defs>
          <path d={curve([[-120, 1860], [240, 1700], [700, 1680], [1200, 1780], [1200, 2000], [-120, 2000]], true)} fill="url(#planetG)" />
          <path
            d={curve([[-120, 1860], [240, 1700], [700, 1680], [1200, 1780]], false)}
            stroke="#8FB6D8"
            strokeWidth={3}
            fill="none"
            opacity={0.35}
          />
          <path
            d={curve([[-120, 1840], [240, 1682], [700, 1662], [1200, 1760]], false)}
            stroke="#C6E4F2"
            strokeWidth={20}
            fill="none"
            opacity={0.07}
          />
          {meteors.map((m, i) => {
            const t = clamp01((frame - boom - m.delay * 3) / m.dur);
            if (t <= 0) return null;
            return (
              <Meteor
                key={i}
                from={m.from}
                to={[m.from[0] + (m.to[0] - m.from[0]) * t, m.from[1] + (m.to[1] - m.from[1]) * t]}
                bow={m.bow}
                width={m.w}
                heat={m.hot}
                opacity={0.85}
              />
            );
          })}
        </svg>
      </Layer>

      <Layer p={0.9} blend="screen">
        <Beam from={[540, 880]} to={[540, 1700]} topWidth={220} bottomWidth={700} color="#FFD0A0" strength={0.14 * blast} />
        <Embers count={34} seed={19} origin={[540, 900]} spread={720} rise={-560} tint="#FFD2A0" size={2.2} speed={1.2} />
      </Layer>

      <Badge label="1957 · Nukleosintesis" sub="BINTANG YANG MENEMPA BESI" side="right" top={250} at={D * 0.56} />
      <Halation x={540} y={880} r={760} color="#FFC48E" strength={0.22 + blast * 0.2} />
      <Dust count={30} seed={7} width={1080} height={1800} size={1.8} tint="#DCE7FF" speed={0.16} top={0} opacity={0.3} />
      <CaptionScrim />
      <Vignette strength={0.46} />
      <Captions narration="y3" lead={lead} voFrames={vo} />
    </Stage>
  );
};

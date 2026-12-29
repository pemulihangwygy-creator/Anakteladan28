import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { Dust } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Badge, Halation } from '../stage/art/surface';
import { Dunes } from '../stage/art/nature';
import { Observer } from '../stage/art/human';
import { ExpandingGrid, Galaxy } from '../stage/art/cosmos';
import { clamp01, seeded, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 06 — the desert, 1929. A cloaked observer and a brass lantern under a
 * sky that is visibly becoming larger: a projected lattice sweeps outward while
 * spiral galaxies drift away from us and slide from blue-white into amber.
 */
export const Y6: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const lift = smooth(clamp01(frame / D));
  const cam = drift(
    camPath(frame, [
      { at: 0, px: 0, py: 210, zoom: 1.16, rot: 0.2 },
      { at: D * 0.4, px: -10, py: 60, zoom: 1.06, rot: 0 },
      { at: D, px: -22, py: -170, zoom: 0.98, rot: -0.3 },
    ]),
    frame,
    6.1,
    3,
  );

  const flicker = 0.86 + 0.14 * Math.abs(Math.sin(frame / 7.3)) + 0.05 * Math.sin(frame / 2.1);
  const galaxies = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const rnd = seeded(i + 12);
        return {
          x: 160 + rnd() * 780,
          y: 300 + rnd() * 620,
          r: 46 + rnd() * 54,
          delay: 0.16 + i * 0.13,
          rot: rnd() * 360,
          drift: 26 + rnd() * 40,
        };
      }),
    [],
  );

  return (
    <Stage cam={cam} background="#04060C">
      {/* --- sky --------------------------------------------------------- */}
      <Layer p={0.1} dof={1.6}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="sky6" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#04070F" />
              <stop offset="34%" stopColor="#0A1120" />
              <stop offset="62%" stopColor="#152134" />
              <stop offset="82%" stopColor="#2C2A30" />
              <stop offset="100%" stopColor="#181418" />
            </linearGradient>
            <radialGradient id="mw" cx="34%" cy="42%" r="52%">
              <stop offset="0%" stopColor="#7E93C8" stopOpacity={0.3} />
              <stop offset="60%" stopColor="#4C5E8E" stopOpacity={0.12} />
              <stop offset="100%" stopColor="#4C5E8E" stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#sky6)" />
          <ellipse cx={380} cy={720} rx={560} ry={260} fill="url(#mw)" transform="rotate(-14 380 720)" />
          {/* stars: three depths, each with its own expansion rate */}
          <g>
            {Array.from({ length: 260 }, (_, i) => {
              const rnd = seeded(i + 5);
              const depth = 0.4 + rnd() * 0.9;
              const a = rnd() * Math.PI * 2;
              const r0 = 40 + rnd() * 760;
              const r = r0 * (1 + lift * 0.22 * depth);
              const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / (18 + depth * 30) + i));
              return (
                <circle
                  key={i}
                  cx={540 + Math.cos(a) * r}
                  cy={780 + Math.sin(a) * r * 0.9}
                  r={0.8 + rnd() * 1.9}
                  fill={i % 9 === 0 ? '#FFD6AE' : '#E4ECFF'}
                  opacity={tw * (0.3 + rnd() * 0.6)}
                />
              );
            })}
          </g>
        </svg>
      </Layer>

      {/* --- the expanding lattice -------------------------------------- */}
      <Layer p={0.2} dof={1.2}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: 0.32 + lift * 0.4 }}>
          <ExpandingGrid cx={540} cy={760} frame={frame} cols={13} rows={13} spacing={1} scale={300} tint="#8FB8E8" opacity={0.5} />
        </svg>
      </Layer>

      {/* --- galaxies receding into the red ----------------------------- */}
      <Layer p={0.26} dof={0.8}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {galaxies.map((g, i) => {
            const born = smooth(clamp01((frame / D - g.delay) / 0.3));
            if (born <= 0.001) return null;
            const shift = clamp01((frame / D - g.delay) / 0.5);
            const tint: [string, string] =
              shift < 0.5
                ? ['#DCE9FF', '#A9C4F2']
                : i % 2 === 0
                  ? ['#FFE2C0', '#E08A5A']
                  : ['#FFD3B0', '#C9703F'];
            return (
              <g key={i} opacity={born * 0.9} transform={`translate(${-g.drift * shift * 0.4} ${-g.drift * shift * 0.6})`}>
                <Galaxy x={g.x} y={g.y} r={g.r * (1 + shift * 0.3)} rot={g.rot + frame * 0.02} tint={tint} seed={i + 3} />
              </g>
            );
          })}
        </svg>
      </Layer>

      {/* --- dunes ------------------------------------------------------ */}
      <Layer p={0.5} dof={2.2}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <Dunes y={1420} amp={130} seed={8} tint={['#141420', '#262436']} frame={frame} />
        </svg>
      </Layer>

      {/* --- the observer ----------------------------------------------- */}
      <Layer p={1} dof={0.4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <Dunes y={1560} amp={96} seed={3} tint={['#0C0C12', '#1A1822']} frame={frame} />
          {/* lantern light on the sand */}
          <ellipse cx={664} cy={1552} rx={210} ry={44} fill="#FFB45C" opacity={0.2 * flicker} filter="url(#soft)" />
          <ellipse cx={664} cy={1548} rx={96} ry={20} fill="#FFD9A0" opacity={0.16 * flicker} filter="url(#soft)" />
          <Observer x={540} base={1548} height={330} lantern={flicker} />
        </svg>
      </Layer>

      {/* --- foreground ------------------------------------------------- */}
      <Layer p={1.45} dof={6}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <Dunes y={1830} amp={64} seed={11} tint={['#06060A', '#0E0E14']} ripples={false} />
        </svg>
        <Dust count={30} seed={61} width={1080} height={760} size={2} tint="#C9D6F0" speed={0.24} top={980} opacity={0.5} />
      </Layer>

      <Badge label="1929 · Edwin Hubble" sub="LANGIT YANG MENGEMBANG" side="right" top={250} at={D * 0.62} />
      <Halation x={664} y={1500} r={420} color="#FFB877" strength={0.2 * flicker} />
      <CaptionScrim />
      <Vignette strength={0.52} />
      <Captions narration="y6" lead={lead} voFrames={vo} />
    </Stage>
  );
};

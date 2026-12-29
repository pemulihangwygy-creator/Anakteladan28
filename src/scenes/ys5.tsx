import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, camPath, drift } from '../stage/rig';
import { Dust, Bubbles } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Badge, Halation, Plate, Subject, rack } from '../stage/plate';
import { clamp01, seeded, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 05 — the strait. A painted cross-section of two water masses; the fish
 * are cut-out plates on constrained paths that turn away from the density front
 * instead of swimming through it. Their swim cycle alternates two painted poses.
 */

const SCHOOLS = [
  { count: 8, seed: 3, cx: 268, cy: 1010, ax: 120, ay: 120, size: 36, side: -1 as const, speed: 0.5 },
  { count: 6, seed: 8, cx: 812, cy: 1210, ax: 104, ay: 150, size: 32, side: 1 as const, speed: 0.42 },
  { count: 5, seed: 14, cx: 330, cy: 700, ax: 150, ay: 90, size: 25, side: -1 as const, speed: 0.62 },
];

export const Y5: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();

  const cam = drift(
    camPath(frame, [
      { at: 0, px: -20, py: 10, zoom: 1.06, rot: 0.12 },
      { at: D * 0.5, px: 10, py: -6, zoom: 1.12, rot: 0 },
      { at: D, px: 34, py: -22, zoom: 1.18, rot: -0.12 },
    ]),
    frame,
    2.4,
    3,
  );

  const t = frame / 60;
  const focus = rack(frame, 2.4, 0.3, D * 0.1, D * 0.36);

  // the front is not vertical: it leans back as it descends
  const front = (y: number) => 470 + (y - 300) * 0.11;

  return (
    <Stage cam={cam} background="#04141A">
      <Plate scene="y5" name="plate" p={0.96} dof={focus} drift={{ x: 0.1, y: -0.04, zoom: 0.00025 }} />

      {/* suspended sediment, heaviest along the boundary */}
      <Dust count={38} seed={22} width={1080} height={1500} size={1.7} tint="#BFE6EE" speed={0.18} top={200} opacity={0.34} />
      <Bubbles count={14} seed={5} area={[80, 1300, 900, 520]} tint="#CFEFF6" />

      {SCHOOLS.map((school, si) => {
        const rnd = seeded(school.seed);
        const fish = Array.from({ length: school.count }, (_, i) => ({
          ph: rnd() * Math.PI * 2,
          amp: 0.6 + rnd() * 0.7,
          off: (rnd() - 0.5) * 120,
          bob: rnd() * 40,
          scale: 0.72 + rnd() * 0.55,
          lag: rnd() * 2.4,
        }));
        return (
          <React.Fragment key={si}>
            {fish.map((f, i) => {
              const phase = t * school.speed + f.ph;
              const x = school.cx + Math.sin(phase) * school.ax * f.amp + f.off * 0.5;
              const y = school.cy + Math.sin(phase * 0.7 + f.ph * 1.3) * school.ay * f.amp * 0.6 + f.bob;
              // steering: they are held inside their own mass, and ease off the front
              const limit = front(y) - 46 * school.side;
              const held = school.side < 0 ? Math.min(x, limit) : Math.max(x, limit);
              const squeeze = clamp01((Math.abs(held - limit) - 20) / 60);
              const drift2 = school.side * (1 - squeeze) * 26;
              const px = Math.min(1010, Math.max(70, held + drift2));
              const dx = Math.cos(phase) * school.ax * f.amp;
              const flip = dx + drift2 > 0 ? 1 : -1;
              const stroke = Math.floor((phase * 2.4) % 2) === 0;
              const wave = Math.sin(phase * 3.1 + f.lag) * 4.2;
              const size = school.size * f.scale;
              return (
                <Subject
                  key={i}
                  scene="y5"
                  name={stroke ? 'fish_a' : 'fish_b'}
                  x={px}
                  y={y}
                  height={size}
                  anchorX={0.5}
                  anchorY={0.5}
                  p={0.99 + i * 0.004}
                  dof={0.5}
                  rot={wave + (flip > 0 ? 0 : 180) + Math.sin(phase) * 3}
                  flip={flip < 0}
                  opacity={0.94}
                  filter="drop-shadow(0 6px 14px rgba(0,12,16,0.55))"
                />
              );
            })}
          </React.Fragment>
        );
      })}

      {/* the hero fish, nearer the lens and slightly ahead of the school */}
      {(() => {
        const phase = t * 0.55 + 1.2;
        const x = 430 + Math.sin(phase) * 150;
        const y = 1130 + Math.sin(phase * 0.7) * 60;
        const flip = Math.cos(phase) > 0 ? 1 : -1;
        return (
          <Subject
            scene="y5"
            name={Math.floor((phase * 2.4) % 2) === 0 ? 'fish_a' : 'fish_b'}
            x={x}
            y={y}
            height={92}
            p={1.08}
            dof={1.2}
            rot={Math.sin(phase * 3.1) * 3}
            flip={flip < 0}
            filter="drop-shadow(0 10px 20px rgba(0,10,14,0.6))"
          />
        );
      })()}

      <Badge label="1873 · Challenger" sub="EKSPEDISI PENGUKURAN LAUT" side="right" top={232} at={D * 0.62} />
      <Halation amount={0.12} tint="#9FD8E4" blur={40} />
      <CaptionScrim />
      <Vignette strength={0.34} />
      <Captions narration="y5" lead={lead} voFrames={vo} />
    </Stage>
  );
};

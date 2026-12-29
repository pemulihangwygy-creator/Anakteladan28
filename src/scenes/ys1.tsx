import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, camPath, drift } from '../stage/rig';
import { Dust } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Badge, Beam, Halation, Plate, Subject, rack } from '../stage/plate';
import { clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 01 — Riyadh, 1983. A painted auditorium plate holds the whole hall; the
 * professor is a separate cut-out plate so he can breathe, shift his weight and
 * catch the window light. Nothing here is drawn in code except light and dust.
 */
export const Y1: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();

  // a slow, deliberate push down the aisle, then a settle
  const cam = drift(
    camPath(frame, [
      { at: 0, px: 0, py: 0, zoom: 1.03, rot: 0.15 },
      { at: D * 0.55, px: -14, py: -26, zoom: 1.1, rot: 0 },
      { at: D, px: -30, py: -48, zoom: 1.16, rot: -0.15 },
    ]),
    frame,
    2.6,
    4,
  );

  // focus pulls in on the figure over the first second, then holds him sharp
  const focus = rack(frame, 3.4, 0, 0, 34);
  const breath = Math.sin(frame / 34) * 1.6;
  const settle = smooth(clamp01((frame - D * 0.5) / (D * 0.4)));

  return (
    <Stage cam={cam} background="#0A0705">
      {/* the hall itself — deepest plane */}
      <Plate scene="y1" name="bg" p={0.92} dof={0.4} drift={{ zoom: -0.00035, x: 0.06 }} />

      {/* window light: a real shaft that breathes with the dust in it */}
      <Beam x={560} y={-40} w={430} h={1500} rot={13} opacity={0.13} tint="#FFD08A" />
      <Beam x={300} y={-40} w={250} h={1250} rot={16} opacity={0.08} tint="#FFC477" />

      {/* the professor, cut from its own plate */}
      <Subject
        scene="y1"
        name="fg"
        x={432}
        y={1704 + breath * 0.4}
        height={786}
        p={1}
        dof={focus}
        rot={-0.4 + settle * 0.6 + Math.sin(frame / 52) * 0.25}
        shadow={{ rx: 118, ry: 22, opacity: 0.56 }}
      />

      {/* air between camera and subject */}
      <Dust count={34} seed={12} width={1080} height={900} size={2.1} tint="#FFD9A8" speed={0.28} top={120} opacity={0.55} />
      <Dust count={18} seed={31} width={1080} height={700} size={1.4} tint="#FFF0DC" speed={0.45} top={420} opacity={0.4} />

      <Badge label="Riyadh · 1983" sub="KONFERENSI ANATOMI" top={232} at={lead + 26} />

      <Halation amount={0.2} tint="#FFC27A" />
      <CaptionScrim />
      <Vignette strength={0.34} />
      <Captions narration="y1" lead={lead} voFrames={vo} />
    </Stage>
  );
};

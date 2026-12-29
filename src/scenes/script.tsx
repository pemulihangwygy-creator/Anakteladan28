import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { Soundtrack } from '../audio/soundtrack';
import { FPS, SceneId, scenes, TOTAL_FRAMES } from '../score';
import { FilmGrain, Watermark } from '../stage/chrome';
import { ArtDefs } from '../stage/art/surface';
import { smooth } from '../stage/motion';
import { Y1 } from './ys1';
import { Y2 } from './ys2';
import { Y3 } from './ys3';
import { Y4 } from './ys4';
import { Y5 } from './ys5';
import { Y6 } from './ys6';
import { Y7 } from './ys7';
import { Y8 } from './ys8';
import { Y9 } from './ys9';

/* ------------------------------------------------------------------------- */
/* Shot registry                                                              */
/* ------------------------------------------------------------------------- */

const SHOTS: Record<SceneId, React.FC<{ lead: number; vo: number; D: number }>> = {
  y1: Y1,
  y2: Y2,
  y3: Y3,
  y4: Y4,
  y5: Y5,
  y6: Y6,
  y7: Y7,
  y8: Y8,
  y9: Y9,
};

/** Frames of overlap between neighbouring shots. */
const DISSOLVE = 18;

/* ------------------------------------------------------------------------- */
/* Transitions                                                                */
/* ------------------------------------------------------------------------- */

/**
 * Shots do not cut. Each one dissolves into the next over 18 frames while the
 * incoming camera is already moving, so the change reads as a continuation of
 * the same world rather than a new slide.
 */
const Dissolve: React.FC<{
  head: number;
  tail: number;
  total: number;
  children: React.ReactNode;
}> = ({ head, tail, total, children }) => {
  const frame = useCurrentFrame();
  const inOpacity = head > 0 ? smooth(frame / head) : 1;
  const outOpacity = tail > 0 ? 1 - smooth((frame - (total - tail)) / tail) : 1;
  return (
    <AbsoluteFill style={{ opacity: Math.min(inOpacity, outOpacity), backgroundColor: '#04050A' }}>
      {children}
    </AbsoluteFill>
  );
};

const ShotSlot: React.FC<{ id: SceneId; index: number }> = ({ id, index }) => {
  const shot = scenes.find((s) => s.id === id);
  if (!shot) return null;
  const Shot = SHOTS[id];
  const isLast = index === scenes.length - 1;
  const tail = isLast ? 0 : DISSOLVE;
  const total = shot.durationInFrames + tail;
  const head = index === 0 ? 0 : DISSOLVE;
  return (
    <Sequence
      from={shot.from}
      durationInFrames={total}
      name={`${id.toUpperCase()} · ${shot.label}`}
      layout="none"
    >
      <Dissolve head={head} tail={tail} total={total}>
        <Shot lead={shot.leadFrames} vo={shot.voFrames} D={shot.durationInFrames} />
      </Dissolve>
    </Sequence>
  );
};

/* ------------------------------------------------------------------------- */
/* Composition                                                                */
/* ------------------------------------------------------------------------- */

export const Main: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#04050A', filter: 'contrast(1.06) saturate(1.07)' }}>
    <ArtDefs />
    {scenes.map((s) => (
      <ShotSlot key={s.id} id={s.id} index={s.index} />
    ))}
    {/* a single grade over the whole film: warm in the lights, teal in the shadows */}
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(178deg, rgba(18,34,58,0.16) 0%, rgba(10,14,22,0) 38%, rgba(255,168,96,0.07) 78%, rgba(255,138,58,0.12) 100%)',
        mixBlendMode: 'soft-light',
        pointerEvents: 'none',
      }}
    />
    <AbsoluteFill
      style={{
        background: 'radial-gradient(120% 80% at 50% 44%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.28) 100%)',
        pointerEvents: 'none',
      }}
    />
    <Watermark />
    <FilmGrain opacity={0.055} />
  </AbsoluteFill>
);

export const __meta = {
  totalFrames: TOTAL_FRAMES,
  fps: FPS,
  shots: scenes.map((s) => ({ id: s.id, from: s.from, durationInFrames: s.durationInFrames })),
};

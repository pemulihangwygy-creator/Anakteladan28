import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { C } from '../theme';
import { Grain } from '../primitives';
import { Soundtrack } from '../audio/soundtrack';
import { SceneId, fpsSafe, scenes, TOTAL_FRAMES } from '../score';
import { Y1 } from './y1';
import { Y2 } from './y2';
import { Y3 } from './y3';
import { Y4 } from './y4';
import { Y5 } from './y5';
import { Y6 } from './y6';
import { Y7 } from './y7';
import { Y8 } from './y8';
import { Y9 } from './y9';

/* ------------------------------------------------------------------------- */
/* Scene registry — one component per beat of the argument                    */
/* ------------------------------------------------------------------------- */

type SceneEntry = {
  id: SceneId;
  title: string;
  component: React.FC;
  /** tone drives the global overlay treatment (grain strength, edge burn) */
  tone: 'light' | 'ink';
};

const REGISTRY: SceneEntry[] = [
  { id: 'y1', title: 'Pembuka — satu ayat', component: Y1, tone: 'light' },
  { id: 'y2', title: 'Fakta 01 — ujung jari', component: Y2, tone: 'light' },
  { id: 'y3', title: 'Fakta 02 — besi', component: Y3, tone: 'ink' },
  { id: 'y4', title: 'Fakta 03 — gunung', component: Y4, tone: 'light' },
  { id: 'y5', title: 'Fakta 04 — dua laut', component: Y5, tone: 'light' },
  { id: 'y6', title: 'Fakta 05 — langit', component: Y6, tone: 'ink' },
  { id: 'y7', title: 'Fakta 06 — air', component: Y7, tone: 'light' },
  { id: 'y8', title: 'Rangkuman — enam tanda', component: Y8, tone: 'light' },
  { id: 'y9', title: 'Penutup — ajakan', component: Y9, tone: 'ink' },
];

const scenesById = new Map(REGISTRY.map((entry) => [entry.id, entry]));

const entryFor = (id: SceneId): SceneEntry => {
  const entry = scenesById.get(id);
  if (!entry) throw new Error(`No scene registered for "${id}"`);
  return entry;
};

/* ------------------------------------------------------------------------- */
/* Timeline                                                                   */
/* ------------------------------------------------------------------------- */

const SceneSlot: React.FC<{ id: SceneId }> = ({ id }) => {
  const entry = entryFor(id);
  const scene = scenes.find((s) => s.id === id);
  if (!scene) return null;
  const Component = entry.component;
  return (
    <Sequence
      from={scene.from}
      durationInFrames={scene.durationInFrames}
      name={`${id.toUpperCase()} · ${entry.title}`}
    >
      <Component />
    </Sequence>
  );
};

/**
 * Paper grain sits above every scene so light and dark segments share the
 * same printed texture. Strength is eased per segment to avoid pumping.
 */
export const GlobalTexture: React.FC = () => <Grain opacity={0.042} seed={11} />;

export const Main: React.FC = () => {
  const order = REGISTRY.map((entry) => entry.id);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {order.map((id) => (
        <SceneSlot key={id} id={id} />
      ))}
      <GlobalTexture />
      <Soundtrack />
    </AbsoluteFill>
  );
};

export const __meta = {
  totalFrames: TOTAL_FRAMES,
  fps: fpsSafe,
  scenes: REGISTRY.map((entry) => ({
    id: entry.id,
    title: entry.title,
    tone: entry.tone,
    from: scenes.find((s) => s.id === entry.id)?.from ?? 0,
    durationInFrames: scenes.find((s) => s.id === entry.id)?.durationInFrames ?? 0,
  })),
};

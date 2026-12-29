import React from 'react';
import { Composition } from 'remotion';
import { Main } from './scenes/script';
import { FPS, H, TOTAL_FRAMES, W } from './score';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Anakteladan28"
    component={Main}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={W}
    height={H}
  />
);

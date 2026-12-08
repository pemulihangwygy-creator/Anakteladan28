import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Episode, totalFrames} from '../scenes/subuh_khaibar.mjs';

const Root = () => React.createElement(Composition, {
  id: 'SubuhKhaibar',
  component: Episode,
  durationInFrames: totalFrames,
  fps: 30,
  width: 1080,
  height: 1920,
});
registerRoot(Root);

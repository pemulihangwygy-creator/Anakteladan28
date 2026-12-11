import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {
  Episode,
  Thumbnail,
  totalFrames,
} from '../scenes/subuh_terlewat_khaibar.mjs';

const h = React.createElement;

function StudioRoot() {
  return h(
    React.Fragment,
    null,
    h(Composition, {
      id: 'Anakteladan28Subuh',
      component: Episode,
      durationInFrames: totalFrames,
      fps: 30,
      width: 1080,
      height: 1920,
    }),
    h(Composition, {
      id: 'Anakteladan28Thumbnail',
      component: Thumbnail,
      durationInFrames: 60,
      fps: 30,
      width: 1280,
      height: 720,
    }),
  );
}

registerRoot(StudioRoot);

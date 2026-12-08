import y1 from './y1.mjs';
import y2 from './y2.mjs';
import y3 from './y3.mjs';
import y4 from './y4.mjs';
import y5 from './y5.mjs';
import y6 from './y6.mjs';
import y7 from './y7.mjs';
import y8 from './y8.mjs';
import y9 from './y9.mjs';
export const scenes = [y1, y2, y3, y4, y5, y6, y7, y8, y9];
export const sceneFrames = (scene) => Math.round(scene.duration * 30);
export const totalFrames = scenes.reduce((n, scene) => n + sceneFrames(scene), 0);
// Estimated captions only; silence intervals do not provide word-level alignment.
export const captionCues = (scene) => {
  const words = scene.text.split(/\s+/);
  const parts = [];
  for (let i = 0; i < words.length; i += 5) parts.push(words.slice(i, i + 5).join(' '));
  const first = scene.pauses[0]?.[1] || 0;
  const last = scene.pauses.at(-1)?.[0] || scene.duration;
  const weight = parts.reduce((n, p) => n + p.length, 0);
  let t = first;
  return parts.map((text) => {
    const start = t;
    t += (last - first) * text.length / weight;
    return {start, end: t, text};
  });
};

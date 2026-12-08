import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, readFileSync} from 'node:fs';
const aligned = JSON.parse(readFileSync('scenes/alignment.json', 'utf8'));
const serveUrl = await bundle({entryPoint: './src/index.mjs'});
const chromiumOptions = {gl: 'swangle'};
const composition = await selectComposition({serveUrl, id:'SubuhKhaibar', chromiumOptions});
mkdirSync('preview', {recursive:true});
let start = 0;
for (const scene of aligned) {
  const duration = Math.ceil(scene.duration * 30);
  const frame = start + Math.min(duration - 1, Math.round(duration * .45));
  await renderStill({composition, serveUrl, frame, output:`preview/scene-${scene.index}.jpg`, imageFormat:'jpeg', chromiumOptions});
  start += duration;
}

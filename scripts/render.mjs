import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {mkdirSync, readFileSync} from 'node:fs';

const brain = JSON.parse(readFileSync('memory/studio-brain.json', 'utf8'));
const editorial = JSON.parse(readFileSync('memory/editorial-review.json', 'utf8'));
if (!editorial.renderApproved) {
  throw new Error('Full render blocked until GitHub-rendered stills are inspected and renderApproved=true');
}

mkdirSync('out', {recursive: true});
const chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: './src/index.mjs'});
const composition = await selectComposition({
  serveUrl,
  id: brain.currentEpisode.compositionId,
  chromiumOptions,
});
let lastBucket = -1;
await renderMedia({
  composition,
  serveUrl,
  codec: 'h264',
  audioCodec: 'aac',
  outputLocation: 'out/raw.mp4',
  chromiumOptions,
  concurrency: Number(process.env.REMOTION_CONCURRENCY ?? 2),
  crf: 18,
  x264Preset: 'medium',
  pixelFormat: 'yuv420p',
  imageFormat: 'jpeg',
  jpegQuality: 92,
  timeoutInMilliseconds: 120000,
  onProgress: ({progress, renderedFrames}) => {
    const bucket = Math.floor(progress * 20);
    if (bucket !== lastBucket) {
      lastBucket = bucket;
      console.log(`Remotion render ${Math.round(progress * 100)}% (${renderedFrames}/${composition.durationInFrames} frames)`, flush);
    }
  },
});
console.log('Remotion raw render complete: out/raw.mp4', flush);

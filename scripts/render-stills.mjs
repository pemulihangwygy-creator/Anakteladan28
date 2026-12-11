import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, writeFileSync} from 'node:fs';
import {activeCaption, scenes} from '../scenes/timeline.mjs';
import {FPS} from '../skills/motion.mjs';

const chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: './src/index.mjs'});
const brain = (await import('node:fs')).readFileSync('memory/studio-brain.json', 'utf8');
const config = JSON.parse(brain);
const composition = await selectComposition({
  serveUrl,
  id: config.currentEpisode.compositionId,
  chromiumOptions,
});
const thumbnail = await selectComposition({
  serveUrl,
  id: config.currentEpisode.thumbnailId,
  chromiumOptions,
});

mkdirSync('out/review', {recursive: true});
const manifest = [];
for (const scene of scenes) {
  const picks = [
    scene.cues[0],
    scene.cues[Math.floor((scene.cues.length - 1) / 2)],
    scene.cues[scene.cues.length - 1],
  ];
  const labels = ['early', 'middle', 'late'];
  for (let index = 0; index < picks.length; index += 1) {
    const cue = picks[index];
    const localSeconds = Math.min(
      scene.duration - 0.12,
      cue.start + Math.max(0.16, (cue.end - cue.start) * 0.62),
    );
    const localFrame = Math.min(scene.durationInFrames - 1, Math.round(localSeconds * FPS));
    const frame = scene.startFrame + localFrame;
    const output = `out/review/scene-${String(scene.index).padStart(2, '0')}-${labels[index]}.jpg`;
    await renderStill({
      composition,
      serveUrl,
      frame,
      output,
      imageFormat: 'jpeg',
      jpegQuality: 90,
      chromiumOptions,
      overwrite: true,
    });
    const active = activeCaption(scene, localFrame / FPS);
    manifest.push({
      scene: scene.index,
      heading: scene.heading,
      phase: labels[index],
      frame,
      localSeconds: Number((localFrame / FPS).toFixed(3)),
      file: output,
      caption: active?.lines ?? [],
      anchors: scene.resolvedAnchors,
    });
    console.log(`Still ${output} @ frame ${frame}: ${active?.lines?.join(' / ') ?? 'no caption'}`);
  }
}

const extraBeats = [
  {scene: 3, seconds: 9.7, label: 's3-asleep'},
  {scene: 7, seconds: 2.85, label: 's7-wudu-macro'},
  {scene: 9, seconds: 6.15, label: 's9-diptych'},
];
for (const beat of extraBeats) {
  const scene = scenes[beat.scene - 1];
  const localFrame = Math.round(beat.seconds * FPS);
  const output = `out/review/beat-${beat.label}.jpg`;
  await renderStill({
    composition,
    serveUrl,
    frame: scene.startFrame + localFrame,
    output,
    imageFormat: 'jpeg',
    jpegQuality: 90,
    chromiumOptions,
    overwrite: true,
  });
  console.log(`Beat still ${output}`);
}

await renderStill({
  composition: thumbnail,
  serveUrl,
  frame: 45,
  output: 'out/thumbnail.jpg',
  imageFormat: 'jpeg',
  jpegQuality: 93,
  chromiumOptions,
  overwrite: true,
});
writeFileSync('out/review/manifest.json', `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Rendered ${manifest.length} review stills + code-drawn thumbnail.`);

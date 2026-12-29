/**
 * Final master audio: mixes every cue from src/audio/cues.json with ffmpeg,
 * then normalises to -14 LUFS. Mirrors the Studio playback exactly.
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const cues = JSON.parse(fs.readFileSync('src/audio/cues.json', 'utf8'));
const { TOTAL_FRAMES, FPS } = await import('../out/score.mjs');
const totalSeconds = (TOTAL_FRAMES / FPS).toFixed(3);
if (!cues.length) {
  console.error('No cues. Run tools/audio.mjs first.');
  process.exit(1);
}

const args = ['-y', '-hide_banner', '-loglevel', 'error'];
cues.forEach((c) => args.push('-i', `public/${c.file}`));

const parts = cues.map((c, i) => {
  const ms = Math.round((c.atFrame / 60) * 1000);
  const tempo = c.rate && c.rate !== 1 ? `atempo=${c.rate},` : '';
  return `[${i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,${tempo}volume=${c.gain},adelay=${ms}|${ms}[a${i}]`;
});
const mixInputs = cues.map((_, i) => `[a${i}]`).join('');
const graph = `${parts.join(';')};${mixInputs}amix=inputs=${cues.length}:normalize=0:dropout_transition=0:duration=longest[mixed];[mixed]loudnorm=I=-14:TP=-1.5:LRA=9[out]`;

args.push('-filter_complex', graph, '-map', '[out]', '-t', totalSeconds, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', 'out/mix.m4a');
execFileSync('ffmpeg', args, { stdio: 'inherit' });
console.log('master audio ready: out/mix.m4a');

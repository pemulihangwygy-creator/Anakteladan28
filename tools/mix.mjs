/**
 * Final master audio: mixes every cue from src/audio/cues.json with ffmpeg,
 * then normalises to -14 LUFS / -1.5 dBTP with a measured two-pass loudnorm.
 * Mirrors the Studio playback exactly.
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const cues = JSON.parse(fs.readFileSync('src/audio/cues.json', 'utf8'));
if (!cues.length) {
  console.error('No cues. Run tools/audio.mjs first.');
  process.exit(1);
}
const { TOTAL_FRAMES, FPS } = await import('../out/score.mjs');
const totalSeconds = (TOTAL_FRAMES / FPS).toFixed(3);

const args = ['-y', '-hide_banner', '-loglevel', 'error'];
cues.forEach((c) => args.push('-i', `public/${c.file}`));

const parts = cues.map((c, i) => {
  const ms = Math.round((c.atFrame / 60) * 1000);
  const tempo = c.rate && c.rate !== 1 ? `atempo=${c.rate},` : '';
  return `[${i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,${tempo}volume=${c.gain},adelay=${ms}|${ms}[a${i}]`;
});
const mixInputs = cues.map((_, i) => `[a${i}]`).join('');
const graph = `${parts.join(';')};${mixInputs}amix=inputs=${cues.length}:normalize=0:dropout_transition=0:duration=longest,atrim=0:${totalSeconds}[mixed]`;

// ---- pass 1: render the flat mix, unnormalised -------------------------------
execFileSync(
  'ffmpeg',
  [...args, '-filter_complex', graph, '-map', '[mixed]', '-c:a', 'pcm_f32le', '-ar', '48000', 'out/premix.wav'],
  { stdio: 'inherit' },
);

// ---- measure ----------------------------------------------------------------
const measured = execFileSync(
  'ffmpeg',
  ['-hide_banner', '-nostats', '-i', 'out/premix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
  { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
);
let report = measured;
try {
  const probe = execFileSync(
    'ffmpeg',
    ['-hide_banner', '-nostats', '-i', 'out/premix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
  report = probe;
} catch (err) {
  report = `${err.stdout || ''}${err.stderr || ''}`;
}
const json = JSON.parse(report.slice(report.indexOf('{'), report.lastIndexOf('}') + 1));
console.log('measured:', json.input_i, 'LUFS /', json.input_tp, 'dBTP');

// ---- pass 2: linear normalisation to the target ------------------------------
const norm =
  `loudnorm=I=-14:TP=-1.5:LRA=11:linear=true` +
  `:measured_I=${json.input_i}:measured_TP=${json.input_tp}` +
  `:measured_LRA=${json.input_lra}:measured_thresh=${json.input_thresh}` +
  `:offset=${json.target_offset}`;

execFileSync(
  'ffmpeg',
  ['-y', '-hide_banner', '-loglevel', 'error', '-i', 'out/premix.wav', '-af', norm,
    '-t', totalSeconds, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', 'out/mix.m4a'],
  { stdio: 'inherit' },
);

// ---- verify -----------------------------------------------------------------
let check = '';
try {
  check = execFileSync(
    'ffmpeg',
    ['-hide_banner', '-nostats', '-i', 'out/mix.m4a', '-af', 'loudnorm=print_format=summary', '-f', 'null', '-'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
} catch (err) {
  check = `${err.stdout || ''}${err.stderr || ''}`;
}
console.log(
  (check.match(/Input Integrated:[^\n]*/) || ['Input Integrated: ?'])[0],
  '|',
  (check.match(/Input True Peak:[^\n]*/) || ['Input True Peak: ?'])[0],
);
console.log('master audio ready: out/mix.m4a');

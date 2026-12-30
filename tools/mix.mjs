/**
 * Master mix — five stems, no synthesised effects.
 *
 *   1. VO        public/vo/*.mp3, de-essed, high-passed, gently compressed
 *   2. Ambience  assets/sfx/amb_<key>.wav, J-cut 0.9 s before each scene
 *   3. Foley     assets/sfx/fx_<key>.wav, locked to src/audio/sfx_manifest.json
 *   4. Music     public/audio/bed.mp3, carved out of the VO's pocket
 *   5. Master    sidechain ducking, two-pass loudnorm to -14 LUFS / -1.0 dBTP
 *
 * A slot whose recording is missing is simply silent — nothing is substituted.
 */
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const cues = JSON.parse(fs.readFileSync('src/audio/cues.json', 'utf8'));
const plan = fs.existsSync('src/audio/sfx_manifest.json')
  ? JSON.parse(fs.readFileSync('src/audio/sfx_manifest.json', 'utf8'))
  : [];
const { TOTAL_FRAMES, FPS } = await import('../out/score.mjs');
const totalSeconds = (TOTAL_FRAMES / FPS).toFixed(3);
const has = (file) => fs.existsSync(file);

const run = (bin, argv) => {
  const r = spawnSync(bin, argv, { encoding: 'utf8', maxBuffer: 96 * 1024 * 1024 });
  return `${r.stdout || ''}${r.stderr || ''}`;
};

const inputs = [];
const filters = [];
let idx = 0;

/* ---- 1. voice over ------------------------------------------------------ */
const voCues = cues.filter((c) => c.kind === 'vo');
const voLabels = [];
const voStemInputs = [];
const voStemFilters = [];
let stemIdx = 0;
voCues.forEach((c) => {
  const file = `public/${c.file}`;
  if (!has(file)) return;
  inputs.push('-i', file);
  const ms = Math.round((c.atFrame / 60) * 1000);
  const tempo = c.rate && c.rate !== 1 ? `atempo=${c.rate},` : '';
  const voice =
    `${tempo}aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,` +
    `highpass=f=80,equalizer=f=7000:t=q:w=1.6:g=-2.4,equalizer=f=2600:t=q:w=1.4:g=1.8,` +
    `acompressor=threshold=-18dB:ratio=3:attack=12:release=180:makeup=2,volume=${c.gain}`;
  filters.push(`[${idx}:a]${voice},adelay=${ms}|${ms}[v${idx}]`);
  // the same chain, timeline-accurate, for the standalone VO stem
  voStemInputs.push('-i', file);
  voStemFilters.push(`[${stemIdx}:a]${voice},adelay=${ms}|${ms},apad=whole_dur=${totalSeconds}[s${stemIdx}]`);
  voLabels.push(`v${idx}`);
  stemIdx += 1;
  idx += 1;
});
if (!voLabels.length) {
  console.error('no narration found in public/vo');
  process.exit(1);
}
filters.push(`${voLabels.map((l) => `[${l}]`).join('')}amix=inputs=${voLabels.length}:normalize=0:dropout_transition=0[vo]`);

/* ---- 2. ambience beds --------------------------------------------------- */
const ambLabels = [];
plan
  .filter((p) => p.kind === 'ambience' && has(p.file))
  .forEach((p) => {
    inputs.push('-i', p.file);
    const ms = Math.round((p.atFrame / 60) * 1000);
    const dur = p.frames / 60;
    filters.push(
      `[${idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,` +
        `highpass=f=70,equalizer=f=1800:t=q:w=1.1:g=-2.5,` + // clear the VO pocket
        `afade=t=in:st=0:d=${p.fadeIn},afade=t=out:st=${Math.max(0, dur - p.fadeOut)}:d=${p.fadeOut},` +
        `atrim=0:${dur},volume=${p.gain},adelay=${ms}|${ms}[a${idx}]`,
    );
    ambLabels.push(`a${idx}`);
    idx += 1;
  });
if (ambLabels.length) {
  filters.push(`${ambLabels.map((l) => `[${l}]`).join('')}amix=inputs=${ambLabels.length}:normalize=0:dropout_transition=0[amb]`);
}

/* ---- 3. foley ----------------------------------------------------------- */
const fxLabels = [];
plan
  .filter((p) => p.kind === 'foley' && has(p.file))
  .forEach((p) => {
    inputs.push('-i', p.file);
    const ms = Math.round((p.atFrame / 60) * 1000);
    filters.push(
      `[${idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,` +
        `volume=${p.gain},adelay=${ms}|${ms}[f${idx}]`,
    );
    fxLabels.push(`f${idx}`);
    idx += 1;
  });
if (fxLabels.length) {
  filters.push(`${fxLabels.map((l) => `[${l}]`).join('')}amix=inputs=${fxLabels.length}:normalize=0:dropout_transition=0[fx]`);
}

/* ---- 4. music ----------------------------------------------------------- */
const bed = 'public/audio/bed.mp3';
if (!has(bed)) {
  console.error('missing public/audio/bed.mp3');
  process.exit(1);
}
inputs.push('-i', bed);
const bedIdx = idx;
idx += 1;
const musicGain = cues.find((c) => c.kind === 'music')?.gain ?? 0.3;
filters.push(
  `[${bedIdx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,` +
    `highpass=f=90,equalizer=f=1600:t=q:w=1.0:g=-2.8,atrim=0:${totalSeconds},volume=${musicGain}[mus]`,
);

/* ---- 5. ducking and sum ------------------------------------------------- */
// sidechaincompress: the narration pushes both beds out of its own way
filters.push(`[mus][vo]sidechaincompress=threshold=0.05:ratio=6:attack=120:release=450:makeup=1[musd]`);
let mixIn = '[musd][vo]';
if (ambLabels.length) {
  filters.push(`[amb][vo]sidechaincompress=threshold=0.05:ratio=5:attack=120:release=450:makeup=1[ambd]`);
  mixIn += '[ambd]';
}
if (fxLabels.length) mixIn += '[fx]';
filters.push(
  `${mixIn}amix=inputs=${mixIn.match(/\[/g)?.length ?? 2}:normalize=0:dropout_transition=0:duration=longest,` +
    `atrim=0:${totalSeconds},alimiter=limit=0.90:level=false[premix]`,
);

execFileSync(
  'ffmpeg',
  ['-y', '-hide_banner', '-loglevel', 'error', ...inputs, '-filter_complex', filters.join(';'),
    '-map', '[premix]', '-c:a', 'pcm_f32le', '-ar', '48000', 'out/premix.wav'],
  { stdio: 'inherit' },
);

/* ---- 5b. voice-over stem, for verification and for the VO master ------- */
// The build must be able to prove the narration never drops out, so the voice
// is rendered on its own: out/stems/vo.wav for measurement, and one continuous
// build/audio/vo_full.m4a in timeline position.
if (!voStemFilters.length) {
  console.error('no narration rendered into the stem');
  process.exit(1);
}
fs.mkdirSync('out/stems', { recursive: true });
fs.mkdirSync('build/audio', { recursive: true });
const voStemGraph = [
  ...voStemFilters,
  `${voStemFilters.map((_, i) => `[s${i}]`).join('')}amix=inputs=${voStemFilters.length}:normalize=0:dropout_transition=0:duration=longest,` +
    `atrim=0:${totalSeconds},aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=stereo[stem]`,
].join(';');
execFileSync(
  'ffmpeg',
  ['-y', '-hide_banner', '-loglevel', 'error', ...voStemInputs, '-filter_complex', voStemGraph,
    '-map', '[stem]', '-c:a', 'pcm_s16le', 'out/stems/vo.wav'],
  { stdio: 'inherit' },
);
execFileSync(
  'ffmpeg',
  ['-y', '-hide_banner', '-loglevel', 'error', '-i', 'out/stems/vo.wav',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', 'build/audio/vo_full.m4a'],
  { stdio: 'inherit' },
);
{
  const probe = run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'build/audio/vo_full.m4a']);
  console.log('vo stem:', probe.trim(), 's -> build/audio/vo_full.m4a');
}

/* ---- 6. measure and normalise ------------------------------------------ */
const report = run('ffmpeg', [
  '-hide_banner', '-nostats', '-i', 'out/premix.wav',
  '-af', 'loudnorm=I=-14:TP=-1.6:LRA=11:print_format=json', '-f', 'null', '-',
]);
const json = JSON.parse(report.slice(report.indexOf('{'), report.lastIndexOf('}') + 1));
console.log('measured:', json.input_i, 'LUFS /', json.input_tp, 'dBTP');

const norm =
  'loudnorm=I=-14:TP=-1.6:LRA=11:linear=true' +
  `:measured_I=${json.input_i}:measured_TP=${json.input_tp}` +
  `:measured_LRA=${json.input_lra}:measured_thresh=${json.input_thresh}` +
  `:offset=${json.target_offset}`;

execFileSync(
  'ffmpeg',
  ['-y', '-hide_banner', '-loglevel', 'error', '-i', 'out/premix.wav', '-af', norm,
    '-t', totalSeconds, '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', 'out/mix.m4a'],
  { stdio: 'inherit' },
);

const check = run('ffmpeg', [
  '-hide_banner', '-nostats', '-i', 'out/mix.m4a', '-af', 'loudnorm=print_format=summary', '-f', 'null', '-',
]);
console.log((check.match(/Input Integrated:[^\n]*/) || ['Input Integrated: ?'])[0]);
console.log((check.match(/Input True Peak:[^\n]*/) || ['Input True Peak: ?'])[0]);
// a slot with no recording stays silent, and says so
const missing = plan.filter((p) => !has(p.file));
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync(
  'out/sfx-missing.json',
  JSON.stringify(
    {
      note: 'No recording was found for these slots: they are silent by design. Drop a cleared 48 kHz / 24-bit WAV at the path to fill one.',
      slots: missing.map((p) => ({ file: p.file, kind: p.kind, scene: p.scene, atFrame: p.atFrame, atSeconds: +(p.atFrame / 60).toFixed(3), request: p.label })),
    },
    null,
    2,
  ) + '\n',
);
if (missing.length) {
  console.log(`missing recordings: ${missing.length} slots left silent`);
  console.log(`report: out/sfx-missing.json`);
}
console.log('master audio ready: out/mix.m4a');

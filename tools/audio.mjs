/**
 * Builds the episode audio plan:
 *   1. the composed score bed, written to public/audio/bed.mp3
 *   2. a picture-locked sound plan of *slots* (ambience beds + foley hits) that
 *      tools/mix.mjs fills from real recordings in assets/sfx/
 *   3. src/audio/cues.json  — vo + music only, for Studio playback
 *      src/audio/sfx_manifest.json — every ambience/foley slot with its exact frame
 *
 * No sound effect is synthesised here. A slot with no recording stays empty.
 *
 * Run: node tools/audio.mjs   (needs out/score.mjs from `npm run score`)
 */
import fs from 'node:fs';
import path from 'node:path';
import lamejs from '@breezystack/lamejs';
import {
  SR,
  airBed,
  bell,
  buf,
  expDecay,
  fadeEdges,
  gainAll,
  mixInto,
  normalize,
  osc,
  onePoleHp,
  onePoleLp,
  pad,
  pluck,
  reverb,
  rng,
  softClip,
  subPulse,
  svf,
  tome,
} from './dsp.mjs';

const { scenes, TOTAL_FRAMES, FPS, VO_RATE } = await import('../out/score.mjs');

const OUT = 'public/audio';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync('src/audio', { recursive: true });

/* ---------------------------------------------------------------- encoding */

const encode = (b, bitrate = 192) => {
  const enc = new lamejs.Mp3Encoder(2, SR, bitrate);
  const left = new Int16Array(b.n);
  const right = new Int16Array(b.n);
  for (let i = 0; i < b.n; i += 1) {
    left[i] = Math.max(-32768, Math.min(32767, Math.round(b.data[0][i] * 32767)));
    right[i] = Math.max(-32768, Math.min(32767, Math.round(b.data[Math.min(1, b.channels - 1)][i] * 32767)));
  }
  const chunks = [];
  const block = 1152;
  for (let i = 0; i < b.n; i += block) {
    const l = left.subarray(i, Math.min(i + block, b.n));
    const r = right.subarray(i, Math.min(i + block, b.n));
    const piece = enc.encodeBuffer(l, r);
    if (piece.length > 0) chunks.push(Buffer.from(piece));
  }
  const tail = enc.flush();
  if (tail.length > 0) chunks.push(Buffer.from(tail));
  return Buffer.concat(chunks);
};

const write = (name, b, bitrate = 192) => {
  const file = path.join(OUT, name);
  fs.writeFileSync(file, encode(b, bitrate));
  return file;
};

const secondsOf = (frames) => frames / FPS;

/* ------------------------------------------------------------------ music */

const totalSeconds = secondsOf(TOTAL_FRAMES) + 1.4;
const BPM = 66;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

const PROG = [
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['Bb2', 'D3', 'F3', 'A3', 'C4'],
  ['F2', 'A2', 'C3', 'E3', 'G3'],
  ['C3', 'E3', 'G3', 'B3', 'D4'],
];

const sceneAt = (sec) => scenes.find((s) => sec >= s.from / FPS && sec < (s.from + s.durationInFrames) / FPS);

const bed = buf(totalSeconds);
const bars = Math.ceil(totalSeconds / BAR);

/*
 * Warm pad only. The old bed carried a metallophone figure, a heartbeat pulse
 * and a closing bell: an unchanging loop under a documentary voice. What is
 * left is a slow harmonic swell that breathes with the edit, an air layer, and
 * nothing that can be mistaken for a chime or a whoosh.
 */
for (let bar = 0; bar < bars; bar += 1) {
  const t0 = bar * BAR;
  const scene = sceneAt(t0 + 0.05) ?? scenes[scenes.length - 1];
  const chord = PROG[bar % PROG.length];
  const freqs = chord.map(tome);
  const idx = scenes.indexOf(scene);
  const opening = idx === 0;
  const closing = idx === scenes.length - 1;
  // one arc across the whole film, peaking around the middle chapters
  const arc = 0.55 + 0.45 * Math.sin((bar / Math.max(1, bars - 1)) * Math.PI);
  const padLevel = 0.13 * arc * (opening ? 1.05 : closing ? 0.9 : 1);
  const cutoff = (opening ? 640 : closing ? 700 : 860) + 40 * Math.sin(bar * 0.7);

  const chordPad = pad(freqs, Math.min(BAR + 1.1, Math.max(0.5, totalSeconds - t0)), {
    attack: 1.5,
    release: 2.1,
    level: padLevel,
    cutoff,
  });
  mixInto(bed, chordPad, Math.floor(t0 * SR));

  // a slow open fifth an octave down, only through the body of the film
  if (!opening && !closing && bar % 2 === 1) {
    const low = pad([tome('D2'), tome('A2')], Math.min(BAR * 2, Math.max(0.6, totalSeconds - t0)), {
      attack: 2.2,
      release: 3.2,
      level: 0.07 * arc,
      cutoff: 380,
    });
    mixInto(bed, low, Math.floor(t0 * SR));
  }
}

// air under everything: no notes, no transients, just a room
mixInto(bed, airBed(totalSeconds, { level: 0.011, cutoff: 1600 }), 0);

const bedTail = fadeEdges(reverb(bed, { mix: 0.26, room: 0.74 }), 0.6, 2.4);
softClip(bedTail, 1.15);
normalize(bedTail, 0.62);
write('bed.mp3', bedTail, 192);

/* -------------------------------------------------------------------- sfx */

const sfxDir = OUT;

/* ------------------------------------------------------------- cue sheet */

const F = (sec) => Math.round(sec * FPS);
const cues = [];
const plan = [];

/** Ambience beds, cut in on the move rather than on a whoosh. */
const AMBIENCE = {
  y1: { key: 'hall', label: 'large 1980s lecture hall room tone' },
  y2: { key: 'quiet-room', label: 'intimate quiet room air, faint lens hum' },
  y3: { key: 'cosmos', label: 'deep organic cosmic sub drone + distant rumble' },
  y4: { key: 'altitude', label: 'high altitude wind over low tectonic rumble' },
  y5: { key: 'hydrophone', label: 'underwater hydrophone, current, sparse bubbles' },
  y6: { key: 'desert-night', label: 'night desert breeze' },
  y7: { key: 'rain', label: 'field-recorded rain, distant thunder, stream' },
  y8: { key: 'room-warm', label: 'quiet warm room, paper handling' },
  y9: { key: 'dawn', label: 'still dawn air, very soft water' },
};

scenes.forEach((s) => {
  const startSec = s.from / FPS;
  const durSec = s.durationInFrames / FPS;
  const amb = AMBIENCE[s.id];

  // one ambience slot per scene, 0.9 s pre-roll so the bed is already there
  plan.push({
    kind: 'ambience',
    key: amb.key,
    label: amb.label,
    scene: s.id,
    atFrame: Math.max(0, F(s.from) - F(0.9)),
    frames: F(durSec + 1.8),
    fadeIn: 0.9,
    fadeOut: 1.1,
    gain: 0.7,
    file: `assets/sfx/amb_${amb.key}.wav`,
  });

  // foley: only where a physical action actually happens on screen
  const foley = (key, atSec, gain, label) =>
    plan.push({
      kind: 'foley',
      key,
      label,
      scene: s.id,
      atFrame: F(atSec),
      fadeIn: 0.02,
      fadeOut: 0.12,
      gain,
      file: `assets/sfx/fx_${key}.wav`,
    });

  if (s.id === 'y1') {
    foley('room-shift', startSec + durSec * 0.18, 0.24, 'audience settles');
    foley('paper-turn', startSec + durSec * 0.64, 0.2, 'notes on the lectern');
    foley('badge-click', startSec + F(26) / FPS, 0.16, 'badge lands');
  }
  if (s.id === 'y2') {
    foley('focus-motor', startSec + durSec * 0.3, 0.18, 'lens racks in');
    foley('badge-click', startSec + durSec * 0.74, 0.14, 'stat appears');
  }
  if (s.id === 'y3') {
    foley('ember-hiss', startSec + durSec * 0.44, 0.26, 'core collapses');
    foley('sub-thud', startSec + durSec * 0.46, 0.3, 'shockwave body');
    foley('badge-click', startSec + durSec * 0.58, 0.14, 'badge lands');
  }
  if (s.id === 'y4') {
    foley('stone-rumble', startSec + durSec * 0.5, 0.26, 'the root settles');
    foley('badge-click', startSec + durSec * 0.6, 0.14, 'badge lands');
  }
  if (s.id === 'y5') {
    foley('water-muffle', startSec + durSec * 0.12, 0.2, 'entering the water');
    foley('bubble-run', startSec + durSec * 0.46, 0.16, 'fish pass the front');
  }
  if (s.id === 'y6') foley('cloth-move', startSec + durSec * 0.5, 0.14, 'the observer shifts');
  if (s.id === 'y7') {
    foley('rain-surge', startSec + durSec * 0.36, 0.2, 'the squall arrives');
    foley('stream', startSec + durSec * 0.7, 0.16, 'water in the channel');
  }
  if (s.id === 'y8') for (let i = 0; i < 6; i += 1) foley('card-slide', startSec + 0.42 + i * 0.62, 0.12, `recap card ${i + 1}`);
  if (s.id === 'y9') foley('lantern', startSec + durSec * 0.6, 0.14, 'wick settles');

  // voice over
  cues.push({
    file: `vo/${s.vo}.mp3`,
    atFrame: s.voStart,
    frames: s.voFrames,
    gain: 1,
    rate: VO_RATE,
    kind: 'vo',
    label: `${s.id} vo`,
  });
});

cues.push({
  file: 'audio/bed.mp3',
  atFrame: 0,
  frames: Math.round(totalSeconds * FPS),
  gain: 0.3,
  kind: 'music',
  label: 'score bed',
});

cues.sort((a, b) => a.atFrame - b.atFrame);
fs.writeFileSync('src/audio/cues.json', JSON.stringify(cues, null, 2) + '\n');
plan.sort((a, b) => a.atFrame - b.atFrame);
fs.writeFileSync('src/audio/sfx_manifest.json', JSON.stringify(plan, null, 2) + '\n');

const ambCount = plan.filter((p2) => p2.kind === 'ambience').length;
const fxCount = plan.filter((p2) => p2.kind === 'foley').length;
const have = new Set(
  fs.existsSync('assets/sfx') ? fs.readdirSync('assets/sfx').map((f) => `assets/sfx/${f}`) : [],
);
const missing = Array.from(new Set(plan.map((p2) => p2.file))).filter((f) => !have.has(f));
console.log(`music bed: ${totalSeconds.toFixed(2)}s, ${bars} bars @ ${BPM}bpm`);
console.log(`plan: ${ambCount} ambience beds, ${fxCount} foley hits`);
console.log(`recordings present: ${plan.length - missing.length}/${plan.length} slots`);
if (missing.length) console.log(`missing recordings:\n  ${missing.slice(0, 14).join('\n  ')}${missing.length > 14 ? '\n  …' : ''}`);

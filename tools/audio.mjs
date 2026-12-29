/**
 * Builds the full sound design for the episode:
 *   1. a cue-sheet driven music bed (composed to the picture)
 *   2. hand-designed sound effects
 *   3. src/audio/cues.json — one source of truth for Studio and for the master mix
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
const rand = rng(20241229);

for (let bar = 0; bar < bars; bar += 1) {
  const t0 = bar * BAR;
  const scene = sceneAt(t0 + 0.05) ?? scenes[scenes.length - 1];
  const chord = PROG[bar % PROG.length];
  const freqs = chord.map(tome);
  const idx = scenes.indexOf(scene);
  const opening = idx === 0;
  const closing = idx === scenes.length - 1;
  const isIdea = idx >= 1 && idx <= 6;

  // pad: quieter at the edges, fuller through the body
  const padLevel = opening ? 0.17 : closing ? 0.15 : isIdea ? 0.13 : 0.16;
  const cutoff = opening ? 620 : closing ? 700 : 900 + (bar % 4) * 60;
  const chordPad = pad(freqs, Math.min(BAR + 0.5, totalSeconds - t0), {
    attack: 1.1,
    release: 1.6,
    level: padLevel,
    cutoff,
  });
  mixInto(bed, chordPad, Math.floor(t0 * SR));

  // metallophone motif from fact 01 onwards
  if (!opening) {
    const pattern = [0, 1.5, 3, 5, 6.5];
    pattern.forEach((beatPos, k) => {
      if (rand() > (isIdea ? 0.78 : 0.6)) return;
      const noteIdx = (k * 2 + bar) % chord.length;
      const octaveUp = chord[noteIdx].replace(/\d$/, (d) => String(Math.min(6, Number(d) + 1)));
      const at = t0 + beatPos * BEAT + (rand() - 0.5) * 0.02;
      if (at > totalSeconds - 2) return;
      const vel = 0.1 + rand() * 0.1 + (isIdea ? 0.03 : 0);
      const note = pluck(tome(octaveUp), 2.1, { level: vel, bright: 0.8 + rand() * 0.5 });
      mixInto(bed, note, Math.floor(at * SR), 1, (rand() - 0.5) * 0.4);
    });
  }

  // low heartbeat pulse through the middle chapters only
  if (isIdea && idx >= 2) {
    [0, 2].forEach((b) => {
      const pulse = subPulse(bar % 8 === 7 ? 49 : 55, 1.1, 0.32);
      mixInto(bed, pulse, Math.floor((t0 + b * BEAT) * SR));
    });
  }

  // closing: one sustained low cello-ish note
  if (closing && bar % 2 === 0) {
    const low = pad([tome('D2'), tome('A2')], Math.min(BAR * 2, totalSeconds - t0), {
      attack: 1.6,
      release: 3,
      level: 0.16,
      cutoff: 420,
    });
    mixInto(bed, low, Math.floor(t0 * SR));
  }
}

// air texture and a single resolving bell at the end card
mixInto(bed, airBed(totalSeconds, { level: 0.014, cutoff: 1800 }), 0);
const lastScene = scenes[scenes.length - 1];
const endBell = bell(tome('D4'), 4.2, { level: 0.26 });
mixInto(bed, endBell, Math.floor(secondsOf(lastScene.from + Math.round(lastScene.durationInFrames * 0.32)) * SR), 1, -0.1);

const bedTail = fadeEdges(reverb(bed, { mix: 0.26, room: 0.74 }), 0.6, 2.4);
softClip(bedTail, 1.15);
normalize(bedTail, 0.62);
write('bed.mp3', bedTail, 192);

/* -------------------------------------------------------------------- sfx */

const sfxDir = OUT;

const design = {
  swell: () => {
    const s = buf(2.2);
    const r = rng(11);
    const bp = svf(700, 0.9, 'bp');
    for (let i = 0; i < s.n; i += 1) {
      const t = i / SR;
      const p = t / 2.2;
      const env = Math.pow(p, 1.7) * (1 - Math.pow(p, 6));
      const cut = 180 + p * 1500;
      const n = bp((r() - 0.5) * 2) * env;
      const tone = Math.sin(2 * Math.PI * (cut * 0.9) * t) * 0.05 * env;
      s.data[0][i] += (n + tone) * 0.5;
      s.data[1][i] += (n + tone) * 0.48;
    }
    return reverb(s, { mix: 0.3, room: 0.6 });
  },
  whoosh: () => {
    const s = buf(0.85);
    const r = rng(23);
    let phase = 0;
    for (let i = 0; i < s.n; i += 1) {
      const t = i / SR;
      const p = t / 0.85;
      const cut = 2600 * Math.pow(1 - p, 2.1) + 320;
      const bp = svf(cut, 0.7, 'bp');
      phase += 1;
      const env = Math.sin(Math.PI * Math.pow(p, 0.7)) * (1 - p * 0.3);
      const v = bp((r() - 0.5) * 2) * env;
      s.data[0][i] += v * 0.62;
      s.data[1][i] += v * 0.55;
    }
    return reverb(s, { mix: 0.2, room: 0.5 });
  },
  marker: () => {
    const s = buf(0.34);
    for (let i = 0; i < s.n; i += 1) {
      const t = i / SR;
      const env = expDecay(t, 0.045) * Math.min(1, t / 0.0012);
      const v = Math.sin(2 * Math.PI * 838 * t) * 0.55 + Math.sin(2 * Math.PI * 1651 * t) * 0.3 + Math.sin(2 * Math.PI * 241 * t) * 0.2;
      s.data[0][i] += v * env * 0.42;
      s.data[1][i] += v * env * 0.4;
    }
    return s;
  },
  tick: () => {
    const s = buf(0.14);
    const r = rng(31);
    for (let i = 0; i < s.n; i += 1) {
      const t = i / SR;
      const env = expDecay(t, 0.018);
      const click = (r() - 0.5) * 2 * expDecay(t, 0.004);
      const v = Math.sin(2 * Math.PI * 1320 * t) * 0.35 + click * 0.5;
      s.data[0][i] += v * env * 0.34;
      s.data[1][i] += v * env * 0.32;
    }
    return s;
  },
  thud: () => {
    const s = buf(0.7);
    for (let i = 0; i < s.n; i += 1) {
      const t = i / SR;
      const f = 96 * Math.pow(0.55, t * 6);
      const env = expDecay(t, 0.11) * Math.min(1, t / 0.004);
      const v = Math.sin(2 * Math.PI * f * t) * env + Math.sin(2 * Math.PI * 48 * t) * expDecay(t, 0.22) * 0.5;
      s.data[0][i] += v * 0.5;
      s.data[1][i] += v * 0.47;
    }
    return s;
  },
  scratch: () => {
    const s = buf(0.5);
    const r = rng(47);
    const bp = svf(2500, 1.2, 'bp');
    for (let i = 0; i < s.n; i += 1) {
      const t = i / SR;
      const trem = 0.5 + 0.5 * Math.sin(2 * Math.PI * 26 * t);
      const env = Math.min(1, t / 0.04) * Math.max(0, 1 - t / 0.5);
      const v = bp((r() - 0.5) * 2) * env * trem;
      s.data[0][i] += v * 0.3;
      s.data[1][i] += v * 0.26;
    }
    return s;
  },
  drop: () => {
    const s = buf(0.55);
    const r = rng(53);
    for (let i = 0; i < s.n; i += 1) {
      const t = i / SR;
      const f = 560 + 900 * Math.min(1, t / 0.06) - 240 * Math.max(0, t - 0.06);
      const env = expDecay(t, 0.09) * Math.min(1, t / 0.002);
      const v = Math.sin(2 * Math.PI * f * t) * env;
      const splash = (r() - 0.5) * 2 * expDecay(t, 0.05) * 0.25 * Math.min(1, t / 0.01);
      s.data[0][i] += (v + splash) * 0.34;
      s.data[1][i] += (v + splash) * 0.3;
    }
    return reverb(s, { mix: 0.24, room: 0.5 });
  },
  paper: () => {
    const s = buf(0.62);
    const r = rng(67);
    const bp = svf(1400, 0.9, 'bp');
    for (let i = 0; i < s.n; i += 1) {
      const t = i / SR;
      const a = Math.exp(-Math.pow((t - 0.08) / 0.05, 2));
      const b = Math.exp(-Math.pow((t - 0.3) / 0.07, 2)) * 0.7;
      const v = bp((r() - 0.5) * 2) * (a + b);
      s.data[0][i] += v * 0.3;
      s.data[1][i] += v * 0.34;
    }
    return s;
  },
  bell: () => bell(tome('A4'), 2.8, { level: 0.34 }),
};

const sfxBuffers = {};
Object.keys(design).forEach((name) => {
  const b = normalize(fadeEdges(design[name](), 0.004, 0.12), 0.8);
  sfxBuffers[name] = b;
  write(`sfx-${name}.mp3`, b, 160);
});

/* ------------------------------------------------------------- cue sheet */

const F = (sec) => Math.round(sec * FPS);
const cues = [];

scenes.forEach((s) => {
  const startSec = s.from / FPS;
  const durSec = s.durationInFrames / FPS;
  const push = (file, atSec, gain, kind, label) => {
    const b = kind === 'sfx' ? sfxBuffers[file.replace('audio/sfx-', '').replace('.mp3', '')] : null;
    const frames = kind === 'vo' ? s.voFrames : b ? Math.ceil(b.n / SR * FPS) : F(0.5);
    cues.push({
      file,
      atFrame: F(atSec),
      frames: frames || F(0.5),
      gain,
      kind,
      label: label ?? file,
    });
  };

  // entrance
  push('audio/sfx-swell.mp3', startSec + 0.02, 0.3, 'sfx', `${s.id} swell`);
  push('audio/sfx-marker.mp3', startSec + 0.18, 0.24, 'sfx', `${s.id} marker`);

  // artwork reveal
  push('audio/sfx-whoosh.mp3', startSec + durSec * 0.2, 0.26, 'sfx', `${s.id} whoosh`);

  // citation bell lands with the verse plate
  push('audio/sfx-bell.mp3', (s.voStart + Math.round(s.voFrames * 0.74)) / FPS, 0.2, 'sfx', `${s.id} bell`);

  if (s.id === 'y1') {
    push('audio/sfx-tick.mp3', startSec + durSec * 0.06, 0.2, 'sfx', 'hook tick');
    push('audio/sfx-bell.mp3', startSec + durSec * 0.8, 0.26, 'sfx', 'title bell');
  }
  if (s.id === 'y2') {
    push('audio/sfx-scratch.mp3', startSec + durSec * 0.32, 0.22, 'sfx', 'ridge draw');
    push('audio/sfx-tick.mp3', startSec + durSec * 0.62, 0.18, 'sfx', 'chronology');
  }
  if (s.id === 'y3') push('audio/sfx-thud.mp3', startSec + durSec * 0.24, 0.3, 'sfx', 'supernova');
  if (s.id === 'y4') {
    push('audio/sfx-thud.mp3', startSec + durSec * 0.34, 0.26, 'sfx', 'root drop');
    push('audio/sfx-marker.mp3', startSec + durSec * 0.6, 0.2, 'sfx', 'dimension');
  }
  if (s.id === 'y5') {
    push('audio/sfx-drop.mp3', startSec + durSec * 0.26, 0.24, 'sfx', 'surface');
    push('audio/sfx-drop.mp3', startSec + durSec * 0.52, 0.2, 'sfx', 'barrier');
  }
  if (s.id === 'y6') push('audio/sfx-swell.mp3', startSec + durSec * 0.45, 0.16, 'sfx', 'expansion');
  if (s.id === 'y7') {
    push('audio/sfx-drop.mp3', startSec + durSec * 0.2, 0.2, 'sfx', 'evaporation');
    push('audio/sfx-drop.mp3', startSec + durSec * 0.42, 0.16, 'sfx', 'condensation');
    push('audio/sfx-paper.mp3', startSec + durSec * 0.62, 0.18, 'sfx', 'steps');
  }
  if (s.id === 'y8') {
    for (let i = 0; i < 6; i += 1) {
      push('audio/sfx-tick.mp3', startSec + (6 + i * 9) / FPS + 0.12, 0.16, 'sfx', `ledger ${i + 1}`);
    }
    push('audio/sfx-thud.mp3', startSec + durSec * 0.72, 0.2, 'sfx', '1400 years');
  }
  if (s.id === 'y9') {
    push('audio/sfx-bell.mp3', startSec + durSec * 0.42, 0.22, 'sfx', 'cta bell');
    push('audio/sfx-swell.mp3', startSec + durSec * 0.78, 0.14, 'sfx', 'outro swell');
  }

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
  gain: 0.34,
  kind: 'music',
  label: 'score bed',
});

cues.sort((a, b) => a.atFrame - b.atFrame);
fs.writeFileSync('src/audio/cues.json', JSON.stringify(cues, null, 2) + '\n');

const sfxBytes = Object.keys(design).length;
console.log(`music bed: ${totalSeconds.toFixed(2)}s, ${bars} bars @ ${BPM}bpm`);
console.log(`sfx designed: ${sfxBytes}`);
console.log(`cues: ${cues.length}`);

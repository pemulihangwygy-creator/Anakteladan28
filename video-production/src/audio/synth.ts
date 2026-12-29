// ---------------------------------------------------------------------------
// synth.ts — procedural music bed + sound effects (no samples, no AI voices)
// ---------------------------------------------------------------------------
import fs from 'fs';
import path from 'path';

export const SR = 44100;
const TBL = 4096;
const sine = new Float32Array(TBL + 1);
const saw = new Float32Array(TBL + 1);
for (let i = 0; i <= TBL; i++) {
  const p = i / TBL;
  sine[i] = Math.sin(p * Math.PI * 2);
  // band-limited-ish saw (sum of first 24 harmonics)
  let s = 0;
  for (let k = 1; k <= 24; k++) s += Math.sin(p * Math.PI * 2 * k) / k;
  saw[i] = (s * 2) / Math.PI;
}
const tri = new Float32Array(TBL + 1);
for (let i = 0; i <= TBL; i++) {
  const p = i / TBL;
  tri[i] = (2 / Math.PI) * Math.asin(Math.sin(p * Math.PI * 2));
}

type Tbl = Float32Array;
const TABLES: Record<string, Tbl> = { sine, saw, tri };

function osc(tbl: Tbl, phase: number) {
  const p = phase - Math.floor(phase);
  const x = p * TBL;
  const i = x | 0;
  const f = x - i;
  return tbl[i] * (1 - f) + tbl[i + 1] * f;
}

let noiseState = 1234567;
function noise() {
  // xorshift-ish deterministic white noise
  noiseState ^= noiseState << 13;
  noiseState ^= noiseState >>> 17;
  noiseState ^= noiseState << 5;
  return ((noiseState >>> 0) / 4294967296) * 2 - 1;
}
function seedNoise(s: number) {
  noiseState = s >>> 0 || 1;
}

const note = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function save(samples: Float32Array, file: string) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE((v * 32767) | 0, 44 + i * 2);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
}

// =================================================================== MUSIC ==
export interface MusicSection {
  t: number;
  percussion: boolean;
  pluck: boolean;
  full: boolean;
}

/** Chord progression in MIDI roots + qualities (reflective lo-fi). */
const PROG: { root: number; chord: number[] }[] = [
  { root: 50, chord: [62, 65, 69, 72] }, // Dm9
  { root: 46, chord: [58, 62, 65, 69] }, // Bbmaj7
  { root: 41, chord: [53, 57, 60, 64] }, // Fmaj7
  { root: 48, chord: [55, 60, 64, 67] }, // Cadd9-ish (G C E G)
];

export function renderMusic(duration: number, sections: MusicSection[], file: string) {
  const N = Math.ceil(duration * SR);
  const out = new Float32Array(N);
  const bpm = 78;
  const beat = 60 / bpm;
  const bar = beat * 4;

  // ---- pad voices ---------------------------------------------------------
  const padGain = new Float32Array(N);
  const padCut = new Float32Array(N);
  const barCount = Math.ceil(duration / bar) + 1;
  for (let b = 0; b < barCount; b++) {
    const t0 = b * bar;
    const ch = PROG[b % PROG.length];
    const sec = sectionAt(sections, t0);
    const g = sec.full ? 0.085 : 0.06;
    for (const m of ch.chord) {
      const f = note(m);
      for (const det of [-4, 3]) {
        const inc = f / SR;
        let ph = Math.random() * 10;
        let lp = 0;
        const start = Math.floor(t0 * SR);
        const end = Math.min(N, Math.floor((t0 + bar + 1.5) * SR));
        for (let i = start; i < end; i++) {
          const tt = (i - start) / SR;
          const atk = Math.min(1, tt / 0.9);
          const rel = Math.min(1, Math.max(0, (bar + 1.2 - tt) / 1.4));
          const lfo = 0.62 + 0.38 * Math.sin(tt * 0.7 + m);
          const target = 900 * lfo;
          lp += (target - lp) * 0.0008;
          const a = g * atk * rel * (det === -4 ? 1 : 0.85);
          const s = osc(saw, ph) * 0.5 + osc(sine, ph * 1.002) * 0.5;
          out[i] += s * a * 0.16;
          ph += inc * (1 + det / 10000);
        }
      }
    }
  }

  // ---- sub bass -----------------------------------------------------------
  for (let b = 0; b < barCount; b++) {
    const t0 = b * bar;
    const sec = sectionAt(sections, t0);
    if (!sec.full && !sec.pluck) continue;
    const ch = PROG[b % PROG.length];
    const f = note(ch.root - 12);
    const inc = f / SR;
    let ph = 0;
    const start = Math.floor(t0 * SR);
    const end = Math.min(N, Math.floor((t0 + bar) * SR));
    for (let i = start; i < end; i++) {
      const tt = (i - start) / SR;
      const a = 0.20 * Math.min(1, tt / 0.25) * Math.min(1, (bar - tt) / 0.5);
      out[i] += osc(sine, ph) * a;
      ph += inc;
    }
  }

  // ---- pluck motif --------------------------------------------------------
  const motif = [0, 7, 4, 9, 7, 4, 12, 9];
  for (let b = 0; b < barCount; b++) {
    const t0 = b * bar;
    const sec = sectionAt(sections, t0);
    if (!sec.pluck) continue;
    const ch = PROG[b % PROG.length];
    for (let k = 0; k < 4; k++) {
      const bt = t0 + k * beat + (k % 2 ? beat * 0.5 : 0);
      const m = ch.chord[motif[(b * 4 + k) % motif.length] % ch.chord.length] + 12;
      const f = note(m);
      const inc = f / SR;
      let ph = 0;
      const start = Math.floor(bt * SR);
      const len = Math.floor(0.5 * SR);
      for (let i = start; i < Math.min(N, start + len); i++) {
        const tt = (i - start) / SR;
        const a = 0.10 * Math.exp(-tt * 7) * Math.min(1, tt / 0.004);
        out[i] += (osc(sine, ph) * 0.85 + osc(sine, ph * 2.01) * 0.15) * a;
        ph += inc;
      }
    }
  }

  // ---- percussion ---------------------------------------------------------
  for (let b = 0; b < barCount; b++) {
    const t0 = b * bar;
    const sec = sectionAt(sections, t0);
    if (!sec.percussion) continue;
    // kick on 1 & 3
    for (const kb of [0, 2]) {
      const kt = t0 + kb * beat;
      const start = Math.floor(kt * SR);
      let ph = 0;
      const len = Math.floor(0.22 * SR);
      for (let i = start; i < Math.min(N, start + len); i++) {
        const tt = (i - start) / SR;
        const f = 92 * Math.exp(-tt * 16) + 42;
        ph += f / SR;
        const a = 0.30 * Math.exp(-tt * 14) * Math.min(1, tt / 0.003);
        out[i] += osc(sine, ph) * a;
      }
    }
    // hats / shaker on 8ths
    seedNoise(9000 + b);
    for (let k = 0; k < 8; k++) {
      const ht = t0 + k * beat * 0.5 + beat * 0.25;
      const start = Math.floor(ht * SR);
      const len = Math.floor(0.05 * SR);
      let lp = 0;
      for (let i = start; i < Math.min(N, start + len); i++) {
        const tt = (i - start) / SR;
        const n = noise();
        lp += (n - lp) * 0.55;
        const hp = n - lp;
        const a = (k % 2 ? 0.035 : 0.06) * Math.exp(-tt * 55);
        out[i] += hp * a;
      }
    }
    // soft snare on 2 & 4
    for (const sb of [1, 3]) {
      const st = t0 + sb * beat;
      const start = Math.floor(st * SR);
      const len = Math.floor(0.14 * SR);
      seedNoise(500 + b * 7 + sb);
      let lp = 0;
      for (let i = start; i < Math.min(N, start + len); i++) {
        const tt = (i - start) / SR;
        const n = noise();
        lp += (n - lp) * 0.25;
        const a = 0.09 * Math.exp(-tt * 26);
        out[i] += (n * 0.6 + lp * 0.4) * a;
      }
    }
  }

  // ---- vinyl / tape bed ---------------------------------------------------
  seedNoise(4242);
  let lp = 0;
  for (let i = 0; i < N; i++) {
    const n = noise();
    lp += (n - lp) * 0.06;
    out[i] += lp * 0.028;
    // crackle
    if (i % 97 === 0 && Math.random() < 0.35) {
      const amp = 0.05 + Math.random() * 0.06;
      const len = 90 + ((Math.random() * 160) | 0);
      for (let k = 0; k < len && i + k < N; k++) {
        out[i + k] += (Math.random() * 2 - 1) * amp * Math.exp(-k / 26);
      }
    }
  }

  // ---- sidechain-ish duck on pad (already mixed) — apply gentle bus taper --
  const bus = new Float32Array(N);
  for (let i = 0; i < N; i++) bus[i] = out[i];
  // soft clip
  for (let i = 0; i < N; i++) out[i] = Math.tanh(out[i] * 1.05) * 0.92;
  // fade in/out
  const fade = Math.floor(1.2 * SR);
  for (let i = 0; i < fade && i < N; i++) out[i] *= i / fade;
  for (let i = 0; i < fade && i < N; i++) out[N - 1 - i] *= i / fade;

  save(out, file);
  return file;
}

function sectionAt(sections: MusicSection[], t: number) {
  let s = sections[0];
  for (const x of sections) if (t >= x.t) s = x;
  return s;
}

// ===================================================================== SFX ==
export type SfxKind = 'whoosh' | 'pop' | 'chime' | 'riser' | 'impact' | 'swish' | 'tick' | 'shimmer';

export function renderSfx(kind: SfxKind, file: string) {
  const dur = { whoosh: 0.6, pop: 0.18, chime: 1.1, riser: 1.1, impact: 0.5, swish: 0.26, tick: 0.09, shimmer: 1.6 }[kind];
  const N = Math.ceil(dur * SR);
  const out = new Float32Array(N);
  seedNoise(kind.length * 977 + 13);

  if (kind === 'whoosh') {
    let bp = 0;
    let ph = 0;
    for (let i = 0; i < N; i++) {
      const tt = i / SR;
      const p = tt / dur;
      const n = noise();
      bp += (n - bp) * (0.10 + p * 0.5);
      const hp = n - bp;
      const a = Math.sin(Math.PI * Math.min(1, p)) ** 1.4 * 0.30;
      out[i] += hp * a;
      ph += (180 + p * 900) / SR;
      out[i] += osc(sine, ph) * a * 0.22;
    }
  } else if (kind === 'pop') {
    let ph = 0;
    for (let i = 0; i < N; i++) {
      const tt = i / SR;
      const f = 340 * Math.exp(-tt * 26) + 120;
      ph += f / SR;
      const a = Math.exp(-tt * 30) * 0.5;
      out[i] += osc(sine, ph) * a + noise() * Math.exp(-tt * 220) * 0.12;
    }
  } else if (kind === 'chime') {
    const bells: [number, number][] = [
      [note(76), 0],
      [note(83), 0.16],
    ];
    for (const [f, off] of bells) {
      const start = Math.floor(off * SR);
      for (let i = start; i < N; i++) {
        const tt = (i - start) / SR;
        const mod = 1 + 0.6 * Math.exp(-tt * 9);
        const a = Math.exp(-tt * 4.2) * 0.22 * Math.min(1, tt / 0.004);
        out[i] += (osc(sine, (f * tt) / 1) * 0.8 + osc(sine, f * 2.01 * tt) * 0.2) * a * (1 + 0.2 * Math.sin(tt * 6));
        void mod;
      }
    }
  } else if (kind === 'riser') {
    let ph = 0;
    let bp = 0;
    for (let i = 0; i < N; i++) {
      const tt = i / SR;
      const p = tt / dur;
      const n = noise();
      bp += (n - bp) * (0.06 + p * 0.35);
      ph += (160 + p * 760) / SR;
      const a = Math.pow(p, 1.6) * 0.22;
      out[i] += (n - bp) * a * 0.7 + osc(sine, ph) * a * 0.5;
    }
  } else if (kind === 'impact') {
    let ph = 0;
    for (let i = 0; i < N; i++) {
      const tt = i / SR;
      const f = 74 * Math.exp(-tt * 10) + 36;
      ph += f / SR;
      const a = Math.exp(-tt * 7) * 0.62;
      out[i] += osc(sine, ph) * a;
      out[i] += noise() * Math.exp(-tt * 60) * 0.16;
      out[i] += osc(sine, ph * 2.7) * Math.exp(-tt * 22) * 0.10;
    }
  } else if (kind === 'swish') {
    let lp = 0;
    let hp = 0;
    for (let i = 0; i < N; i++) {
      const tt = i / SR;
      const n = noise();
      lp += (n - lp) * 0.4;
      hp += (n - hp) * 0.9;
      const a = Math.sin(Math.PI * (tt / dur)) ** 1.2 * 0.20;
      out[i] += (n - lp) * a * 0.8 + hp * a * 0.3;
    }
  } else if (kind === 'tick') {
    let ph = 0;
    for (let i = 0; i < N; i++) {
      const tt = i / SR;
      ph += (1200 - tt * 2000) / SR;
      out[i] += osc(sine, ph) * Math.exp(-tt * 90) * 0.3 + noise() * Math.exp(-tt * 300) * 0.12;
    }
  } else {
    // shimmer
    const fs = [note(76), note(79), note(83), note(88)];
    for (let i = 0; i < N; i++) {
      const tt = i / SR;
      const p = tt / dur;
      const a = Math.sin(Math.PI * p) ** 1.5 * 0.14;
      let s = 0;
      for (let k = 0; k < fs.length; k++) s += osc(sine, fs[k] * tt * (1 + k * 0.0007));
      out[i] += (s / fs.length) * a;
      out[i] += noise() * Math.exp(-tt * 6) * 0.03;
    }
  }

  for (let i = 0; i < N; i++) out[i] = Math.tanh(out[i]) * 0.95;
  save(out, file);
  return file;
}

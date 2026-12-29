/**
 * Soundtrack engine — every sound synthesized from oscillators + shaped noise.
 * Warm documentary score (D minor pads, sub bass, plucked arps, echo) plus
 * designed SFX (sweeps, booms, ticks, chimes, riser). 48 kHz stereo.
 * If audio/vo.mp3 exists it is decoded, mixed, and the bed auto-ducks.
 */
import { spawnSync } from 'child_process';
import { existsSync, writeFileSync } from 'fs';

export const SR = 48000;

const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function freq(n: string): number {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(n)!;
  let semi = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  const oct = parseInt(m[3], 10);
  return 440 * Math.pow(2, (semi - 9) / 12 + (oct - 4));
}

class Bus {
  L: Float32Array; R: Float32Array;
  constructor(public n: number) { this.L = new Float32Array(n); this.R = new Float32Array(n); }
  add(i: number, l: number, r: number) {
    if (i >= 0 && i < this.n) { this.L[i] += l; this.R[i] += r; }
  }
}

interface ToneOpts {
  f0: number; f1?: number; gain: number;
  a?: number; h?: number; d?: number;           // attack, hold, decay(sec) — exp decay
  pan?: number; detune?: number; partials?: [number, number][]; // [mul, amp]
  vib?: [number, number];                        // rate Hz, depth ratio
  lpStart?: number; lpEnd?: number;              // one-pole lowpass sweep on source
  noise?: boolean; echo?: [number, number];      // delaySec, feedbackGain
}

function tone(bus: Bus, t0: number, dur: number, o: ToneOpts) {
  const n0 = Math.round(t0 * SR), n1 = Math.min(bus.n, Math.round((t0 + dur) * SR));
  const a = o.a ?? 0.01, d = o.d ?? 0.3;
  const hold = o.h ?? 0;
  const pan = o.pan ?? 0;
  const gl = o.gain * (1 - Math.max(0, pan)) , gr = o.gain * (1 + Math.min(0, pan));
  const [vibR, vibD] = o.vib ?? [0, 0];
  const partials = o.partials ?? [[1, 1]];
  let lpZ = 0, hpZ = 0, nz = 0.5;
  let phase = Math.random() * 0;
  const detune = o.detune ?? 0;
  // echo buffer
  const echoN = o.echo ? Math.round(o.echo[0] * SR) : 0;
  for (let i = n0; i < n1; i++) {
    const tt = (i - n0) / SR;
    // envelope: attack -> hold -> exponential decay
    let env: number;
    if (tt < a) env = tt / a;
    else if (tt < a + hold) env = 1;
    else env = Math.exp(-(tt - a - hold) / Math.max(d, 0.02));
    // frequency sweep / vibrato
    const sw = o.f1 ? (o.f0 + (o.f1 - o.f0) * Math.min(1, tt / dur)) : o.f0;
    const f = sw * (1 + (vibD ? vibD * Math.sin(2 * Math.PI * vibR * tt) : 0));
    let s = 0;
    if (o.noise) {
      nz = nz * 0.98 + (Math.random() * 2 - 1) * 0.02;          // filtered noise core
      s = nz * 3;
    } else {
      phase += 2 * Math.PI * f / SR;
      const ph = phase + detune * Math.sin(2 * Math.PI * 0.7 * tt);
      for (const [mul, amp] of partials) s += amp * Math.sin(ph * mul);
      s *= 0.72;
    }
    // one-pole lowpass sweep
    if (o.lpStart !== undefined) {
      const k = tt / dur;
      const fc = o.lpStart + (o.lpEnd ?? o.lpStart) * k;
      const al = Math.exp(-2 * Math.PI * fc / SR);
      lpZ = al * lpZ + (1 - al) * s;
      s = lpZ;
    }
    const L = s * env * gl, R = s * env * gr;
    bus.add(i, L, R);
    if (echoN && i + echoN < bus.n) {
      bus.add(i + echoN, L * o.echo![1], R * o.echo![1]);
    }
  }
}

function sweep(bus: Bus, t0: number, dur: number, gain: number, up: boolean, pan = 0) {
  tone(bus, t0, dur, {
    noise: true, gain,
    f0: 0, a: up ? dur * 0.55 : dur * 0.25, h: 0, d: dur * (up ? 0.3 : 0.6),
    lpStart: up ? 320 : 3800, lpEnd: up ? 4200 : 300, pan,
  });
}

function boom(bus: Bus, t0: number, gain = 0.5) {
  tone(bus, t0, 2.0, { f0: 120, f1: 42, gain, a: 0.008, h: 0, d: 1.1, partials: [[1, 1], [2.01, 0.18]] });
  tone(bus, t0, 1.2, { noise: true, f0: 0, gain: gain * 0.35, a: 0.004, h: 0, d: 0.35, lpStart: 900, lpEnd: 90 });
}

function tick(bus: Bus, t0: number, gain = 0.13, f = 1900) {
  tone(bus, t0, 0.07, { f0: f, gain, a: 0.002, h: 0, d: 0.03, partials: [[1, 1], [2.7, 0.2]] });
}

function chime(bus: Bus, t0: number, gain = 0.15, base = 1320) {
  tone(bus, t0, 1.1, { f0: base, gain, a: 0.004, h: 0, d: 0.5, partials: [[1, 1], [1.5, 0.35], [2.02, 0.22]] });
  tone(bus, t0 + 0.02, 1.0, { f0: base * 1.5, gain: gain * 0.6, a: 0.004, h: 0, d: 0.45 });
}

function bell(bus: Bus, t0: number, gain = 0.18) {
  tone(bus, t0, 2.6, { f0: 880, gain, a: 0.006, h: 0, d: 1.6, partials: [[1, 1], [2.0, 0.4], [2.98, 0.18]] });
}

const CHORDS = [
  { root: 'D2', notes: ['D3', 'F3', 'A3', 'D4'] },
  { root: 'Bb1', notes: ['Bb2', 'D3', 'F3', 'Bb3'] },
  { root: 'F2', notes: ['F3', 'A3', 'C4', 'F4'] },
  { root: 'C2', notes: ['C3', 'E3', 'G3', 'C4'] },
];
const CHORD_LEN = 8.5;

const ARPP = [
  ['D4', 'F4', 'A4', 'C5'], ['Bb3', 'D4', 'F4', 'A4'],
  ['A3', 'C4', 'F4', 'A4'], ['G3', 'C4', 'E4', 'G4'],
];

export function renderScore(totalSec: number, voPath?: string | null) {
  const n = Math.round(totalSec * SR);
  const bus = new Bus(n);
  const r = (() => { let s = 987654321; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; })();

  /* ---- pads: soft chord bed with slow attack ---- */
  for (let t = 0, ci = 0; t < totalSec; t += CHORD_LEN, ci++) {
    const ch = CHORDS[ci % 4];
    for (const note of ch.notes) {
      tone(bus, t, CHORD_LEN + 2.5, {
        f0: freq(note), gain: 0.042, a: 2.2, h: CHORD_LEN - 2.4, d: 2.6,
        partials: [[1, 1], [2, 0.28], [3, 0.10]], vib: [0.18, 0.004],
        detune: (r() - 0.5) * 0.012, pan: (r() - 0.5) * 0.6,
      });
      tone(bus, t, CHORD_LEN + 2.5, {          // detuned double for width
        f0: freq(note) * 1.0035, gain: 0.030, a: 2.6, h: CHORD_LEN - 3.0, d: 2.8,
        partials: [[1, 1]], pan: (r() - 0.5) * 0.8,
      });
    }
    tone(bus, t, CHORD_LEN, {                   // sub root
      f0: freq(ch.root), gain: 0.11, a: 0.6, h: CHORD_LEN - 1.6, d: 1.8,
      partials: [[1, 1], [2, 0.06]],
    });
    /* plucked arp on chord tones, sparse + echo */
    const arp = ARPP[ci % 4];
    for (let k = 0; k < CHORD_LEN; k += 0.5) {
      if (r() < 0.42) {
        const note = arp[Math.floor(r() * arp.length)];
        tone(bus, t + k, 1.6, {
          f0: freq(note), gain: 0.055, a: 0.004, h: 0, d: 0.5,
          partials: [[1, 1], [2, 0.22]], pan: (r() - 0.5) * 1.1,
          echo: [0.375, 0.34],
        });
      }
    }
  }

  /* ---- scene transition sweeps ---- */
  for (const ts of [8.5, 20, 47, 76, 105, 133, 153]) sweep(bus, ts - 0.9, 1.5, 0.20, false);
  for (const ts of [8.2, 19.6, 46.6, 75.6, 104.6, 132.6, 152.6]) sweep(bus, ts, 0.9, 0.10, true, 0.25);

  /* ---- hero reveal booms (locked to v2 timeline) ---- */
  for (const ts of [10.6, 25.4, 53.6, 110.6, 118.0, 140.5, 158.2]) boom(bus, ts, ts === 118 ? 0.62 : 0.46);

  /* ---- counter ticks ---- */
  for (let i = 0; i < 9; i++) tick(bus, 29.8 + i * 0.22, 0.10, 1700 + i * 60);   // 380.000 counter
  for (let i = 0; i < 11; i++) tick(bus, 61.6 + i * 0.2, 0.11, 1500 + i * 90);   // 13.8 miliar counter
  [80.6, 82.8, 85.0, 87.2, 89.4, 91.6].forEach(ts => tick(bus, ts, 0.10, 2100));  // ladder rows

  /* ---- fact-chip chimes ---- */
  [121.2, 123.6, 126.0].forEach(ts => chime(bus, ts, 0.13));
  [80.6, 82.8, 85.0, 87.2, 89.4, 91.6].forEach(ts => chime(bus, ts, 0.05, 1980));

  /* ---- riser into finale + closing bell ---- */
  sweep(bus, 136.6, 3.8, 0.16, true);
  tone(bus, 137.2, 3.6, { f0: 220, f1: 440, gain: 0.07, a: 3.0, h: 0, d: 0.8, partials: [[1, 1], [2, 0.3]] });
  [158.0, 166.0].forEach((ts, i) => bell(bus, ts, i === 0 ? 0.16 : 0.12));
  chime(bus, 140.6, 0.10, 1180);   // ayat card reveal

  /* ---- final outro swell ---- */
  for (const note of ['D3', 'A3', 'D4', 'F4']) {
    tone(bus, 162, 12, { f0: freq(note), gain: 0.05, a: 2.5, h: 6, d: 3.5, partials: [[1, 1], [2, 0.2]] });
  }

  /* ---- optional VO mix with bed ducking ---- */
  let vo = decodeVO(voPath, n);
  if (vo) {
    // smoothed |vo| envelope (120 ms window) -> duck bed up to -8 dB
    const win = Math.round(0.12 * SR);
    const env = new Float32Array(n);
    let acc = 0;
    for (let i = 0; i < n; i++) {
      acc = Math.max(acc * 0.9992, Math.abs(vo[i * 2]) + Math.abs(vo[i * 2 + 1]));
      env[i] = Math.min(1, acc * 3.2);
    }
    const duck = new Float32Array(n);
    const k = Math.round(0.25 * SR);
    for (let i = 0; i < n; i++) {
      const target = 1 - 0.62 * Math.min(1, env[i]);
      duck[i] = i === 0 ? target : duck[i - 1] + (target - duck[i - 1]) / k;
    }
    for (let i = 0; i < n; i++) {
      bus.L[i] *= duck[i]; bus.R[i] *= duck[i];
      bus.L[i] += vo[i * 2]; bus.R[i] += vo[i * 2 + 1];
    }
  }

  /* ---- master: soft-clip + normalize to -1.2 dBFS ---- */
  let peak = 0;
  for (let i = 0; i < n; i++) {
    bus.L[i] = Math.tanh(bus.L[i] * 1.1) ;
    bus.R[i] = Math.tanh(bus.R[i] * 1.1);
    peak = Math.max(peak, Math.abs(bus.L[i]), Math.abs(bus.R[i]));
  }
  const g = peak > 0 ? 0.872 / peak : 1;
  for (let i = 0; i < n; i++) { bus.L[i] *= g; bus.R[i] *= g; }
  return bus;
}

/** decode any audio file to interleaved stereo f32 via bundled ffmpeg */
function decodeVO(path: string | null | undefined, n: number): Float32Array | null {
  if (!path || !existsSync(path)) return null;
  const ff = process.env.FFMPEG_BIN!;
  const res = spawnSync(ff, ['-v', 'error', '-i', path, '-f', 'f32le', '-acodec', 'pcm_f32le',
    '-ac', '2', '-ar', String(SR), 'pipe:1'], { maxBuffer: 1 << 30, encoding: null });
  if (res.status !== 0 || !res.stdout) throw new Error('VO decode failed: ' + res.stderr);
  const raw = new Float32Array(res.stdout.buffer, res.stdout.byteOffset,
    Math.min(Math.floor(res.stdout.length / 4), n * 2));
  const out = new Float32Array(n * 2);
  out.set(raw);
  return out;
}

/** 16-bit stereo WAV */
export function writeWav(path: string, bus: Bus) {
  const n = bus.n;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(bus.L[i] * 32767))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(bus.R[i] * 32767))), 46 + i * 4);
  }
  writeFileSync(path, buf);
}

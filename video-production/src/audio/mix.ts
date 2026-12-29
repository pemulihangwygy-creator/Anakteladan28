// ---------------------------------------------------------------------------
// mix.ts — mix VO + procedural music + SFX into one mastered audio track
// ---------------------------------------------------------------------------
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { SR } from './synth';
import { Timeline } from '../engine/render';

const FFMPEG = path.resolve(process.cwd(), 'node_modules/@ffmpeg-installer/linux-x64/ffmpeg');

export function ffmpegBin() {
  return FFMPEG;
}

export function runFfmpeg(args: string[], quiet = true) {
  const r = spawnSync(FFMPEG, args, { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error('ffmpeg failed: ' + args.join(' ') + '\n' + (r.stderr || '').toString().slice(-1500));
  return r.stdout;
}

export function probeDuration(file: string): number {
  const r = spawnSync(FFMPEG, ['-i', file], { encoding: 'utf8' });
  const m = /Duration: (\d+):(\d+):(\d+\.\d+)/.exec(r.stderr || '');
  if (!m) return 0;
  return +m[1] * 3600 + +m[2] * 60 + +m[3];
}

export function decodeToWav(src: string, dst: string) {
  runFfmpeg(['-y', '-i', src, '-vn', '-ac', '1', '-ar', String(SR), '-c:a', 'pcm_s16le', dst]);
  return dst;
}

export function readWavPcm16(file: string): Float32Array {
  const buf = fs.readFileSync(file);
  const off = 44;
  const n = Math.floor((buf.length - off) / 2);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = buf.readInt16LE(off + i * 2) / 32768;
  return out;
}

export interface MixOpts {
  voFiles: { file: string; at: number }[];
  music: string;
  sfx: { kind: string; file: string; at: number; gain: number }[];
  duration: number;
  outWav: string;
  outM4a: string;
  musicGain?: number;
  voGain?: number;
  sfxGain?: number;
  targetLufs?: number;
}

function rms(a: Float32Array) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * a[i];
  return Math.sqrt(s / Math.max(1, a.length));
}
function peak(a: Float32Array) {
  let p = 0;
  for (let i = 0; i < a.length; i++) p = Math.max(p, Math.abs(a[i]));
  return p;
}

export function mix(o: MixOpts) {
  const N = Math.ceil(o.duration * SR);
  const master = new Float32Array(N);

  // --- VO ---
  let voPeak = 0;
  const voBufs: { b: Float32Array; at: number }[] = [];
  for (const v of o.voFiles) {
    const wav = path.join(path.dirname(v.file), '_dec_' + path.basename(v.file, '.mp3') + '.wav');
    if (!fs.existsSync(wav)) decodeToWav(v.file, wav);
    const b = readWavPcm16(wav);
    voPeak = Math.max(voPeak, peak(b));
    voBufs.push({ b, at: v.at });
  }
  const vScale = voPeak > 0 ? 0.94 / voPeak : 1;
  const vGain = (o.voGain ?? 1) * vScale;
  for (const { b, at } of voBufs) {
    const s0 = Math.floor(at * SR);
    for (let i = 0; i < b.length && s0 + i < N; i++) master[s0 + i] += b[i] * vGain;
  }

  // --- music ---
  if (o.music && fs.existsSync(o.music)) {
    const mb = readWavPcm16(o.music);
    const g = o.musicGain ?? 0.30;
    for (let i = 0; i < mb.length && i < N; i++) master[i] += mb[i] * g;
  }

  // --- sfx ---
  for (const s of o.sfx) {
    if (!fs.existsSync(s.file)) continue;
    const b = readWavPcm16(s.file);
    const s0 = Math.floor(s.at * SR);
    const g = (o.sfxGain ?? 1) * s.gain;
    for (let i = 0; i < b.length && s0 + i < N; i++) master[s0 + i] += b[i] * g;
  }

  // --- master bus: gentle high-shelf-less tanh glue + loudness ----------
  let pk = peak(master);
  const norm = pk > 0 ? 0.96 / pk : 1;
  for (let i = 0; i < N; i++) master[i] = Math.tanh(master[i] * norm * 1.02);

  // loudnorm pass (EBU R128) to hit the target integrated loudness
  fs.mkdirSync(path.dirname(o.outWav), { recursive: true });
  writeWav(o.outWav, master);
  const target = o.targetLufs ?? -15;
  runFfmpeg([
    '-y', '-i', o.outWav,
    '-af', `loudnorm=I=${target}:TP=-1.5:LRA=11`,
    '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', o.outM4a,
  ]);
  return { peak: pk, rms: rms(master) };
}

export function writeWav(file: string, samples: Float32Array) {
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

export function sceneStarts(tl: Timeline) {
  const factStarts: number[] = [];
  let acc = tl.hook + tl.intro;
  for (const f of tl.facts) {
    factStarts.push(acc);
    acc += f;
  }
  return { factStarts, outroStart: acc };
}

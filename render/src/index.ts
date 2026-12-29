/**
 * Orchestrator: renders 1080x1920@60fps frames headlessly and pipes raw RGBA
 * straight into ffmpeg (libx264 + AAC). Probe mode writes sample PNGs.
 *
 * Usage:
 *   node dist/index.js --probe                       # sample frames -> build/probe_*.png
 *   node dist/index.js --pipe --out build/ep.mp4     # full render + soundtrack
 */
import { createCanvas, GlobalFonts, type Canvas } from '@napi-rs/canvas';
import { spawn, spawnSync } from 'child_process';
import { mkdirSync, existsSync, writeFileSync } from 'fs';
import path from 'path';
import { T, watermark, vignette, grain, drawStars, spaceBase } from './core';
import { SCENES, STAR_LAYERS, CAM } from './scenes';
import { renderScore, writeWav } from './audio';

const W = 1080, H = 1920, FPS = 60;
const ROOT = path.resolve(__dirname, '..');

function findFfmpeg(): string {
  if (process.env.FFMPEG_BIN && existsSync(process.env.FFMPEG_BIN)) return process.env.FFMPEG_BIN;
  const r = spawnSync('python3', ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())']);
  const p = r.stdout?.toString().trim();
  if (p && existsSync(p)) return p;
  throw new Error('ffmpeg binary not found');
}

function registerFonts() {
  const reg = (p: string, name: string) => {
    const full = path.join(ROOT, p);
    if (!existsSync(full)) throw new Error('font missing: ' + full);
    GlobalFonts.registerFromPath(full, name);
  };
  const B = 'node_modules/@expo-google-fonts';
  reg(`${B}/plus-jakarta-sans/400Regular/PlusJakartaSans_400Regular.ttf`, 'PJS400');
  reg(`${B}/plus-jakarta-sans/500Medium/PlusJakartaSans_500Medium.ttf`, 'PJS500');
  reg(`${B}/plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf`, 'PJS600');
  reg(`${B}/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf`, 'PJS700');
  reg(`${B}/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf`, 'PJS800');
  reg(`${B}/inter/400Regular/Inter_400Regular.ttf`, 'IN400');
  reg(`${B}/inter/500Medium/Inter_500Medium.ttf`, 'IN500');
  reg(`${B}/inter/600SemiBold/Inter_600SemiBold.ttf`, 'IN600');
  reg(`${B}/amiri/400Regular/Amiri_400Regular.ttf`, 'AM400');
}

function sceneAt(t: number): { si: number; tl: number } {
  let acc = 0;
  for (let i = 0; i < SCENES.length; i++) {
    if (t < acc + SCENES[i].dur || i === SCENES.length - 1) return { si: i, tl: t - acc };
    acc += SCENES[i].dur;
  }
  return { si: 0, tl: 0 };
}

function renderFrame(canvas: Canvas, t: number, frameIdx: number) {
  const x = canvas.getContext('2d');
  x.save();
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, W, H);
  const { si, tl } = sceneAt(t);
  const sc = SCENES[si];
  // per-scene camera push
  const [z0, z1] = CAM[si];
  const z = z0 + (z1 - z0) * (tl / sc.dur);
  x.translate(W / 2, H / 2); x.scale(z, z); x.translate(-W / 2, -H / 2);
  // background
  spaceBase(x, t);
  for (const layer of STAR_LAYERS) drawStars(x, layer.stars, t, t * layer.drift, layer.alpha);
  // scene content
  sc.draw({ x, t }, tl);
  // global chrome
  watermark(x);
  x.restore();
  vignette(x);
  grain(x, frameIdx);
}

async function main() {
  registerFonts();
  const total = SCENES.reduce((s, sc) => s + sc.dur, 0);
  const frames = Math.round(total * FPS);
  mkdirSync(path.join(ROOT, 'build'), { recursive: true });

  if (process.argv.includes('--probe')) {
    const canvas = createCanvas(W, H);
    const times = [3.5, 6.5, 15.0, 30.0, 43.0, 60.0, 79.0, 100.0, 120.0, 126.5, 145.0, 160.0, 168.0];
    for (const tt of times) {
      renderFrame(canvas, tt, Math.round(tt * FPS));
      writeFileSync(path.join(ROOT, `build/probe_${tt.toFixed(1).replace('.', '_')}.png`), canvas.toBuffer('image/png'));
      console.log('probe frame t=' + tt);
    }
    console.log('probe done');
    return;
  }

  /* ---- soundtrack ---- */
  const ff = findFfmpeg();
  const voPath = path.join(ROOT, 'audio', 'vo.mp3');
  console.log('synthesizing soundtrack', total.toFixed(1) + 's',
    existsSync(voPath) ? '(with VO from audio/vo.mp3)' : '(score only)');
  const bus = renderScore(total, existsSync(voPath) ? voPath : null);
  const wavPath = path.join(ROOT, 'build', 'score.wav');
  writeWav(wavPath, bus);
  console.log('score written:', wavPath);

  /* ---- full render: pipe RGBA -> ffmpeg ---- */
  const out = process.argv[process.argv.indexOf('--out') + 1] || 'build/episode.mp4';
  const outFile = path.isAbsolute(out) ? out : path.join(ROOT, out);
  console.log('rendering', frames, 'frames ->', outFile);
  const args = [
    '-y',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', 'pipe:0',
    '-i', wavPath,
    '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-profile:v', 'high', '-level', '4.2', '-g', '120',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
    '-shortest', '-movflags', '+faststart',
    outFile,
  ];
  const proc = spawn(ff, args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const stdin = proc.stdin!;
  const canvas = createCanvas(W, H);
  const t0 = Date.now();
  for (let i = 0; i < frames; i++) {
    const t = i / FPS;
    renderFrame(canvas, t, i);
    const data = canvas.getContext('2d').getImageData(0, 0, W, H).data;
    const buf = Buffer.from(data.buffer, data.byteOffset, data.byteLength);
    if (!stdin.write(buf)) await new Promise<void>(res => stdin.once('drain', res));
    if (i % 600 === 0) {
      const el = (Date.now() - t0) / 1000;
      const eta = el / Math.max(1, i + 1) * (frames - i - 1);
      console.log(`frame ${i}/${frames} (${(100 * i / frames).toFixed(1)}%) elapsed ${el.toFixed(0)}s eta ${eta.toFixed(0)}s`);
    }
  }
  await new Promise<void>(res => stdin.end(res));
  await new Promise<void>(res => proc.on('close', () => res()));
  console.log('DONE', outFile, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}

main().catch(e => { console.error(e); process.exit(1); });

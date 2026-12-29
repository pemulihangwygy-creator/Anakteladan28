// ---------------------------------------------------------------------------
// render.ts — frame renderer + ffmpeg pipe (1080x1920 @ 60fps H.264/AAC)
// ---------------------------------------------------------------------------
import { createCanvas } from '@napi-rs/canvas';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { W, H, FPS, clamp, lerp, easeInOutCubic } from './util';
import { registerFonts } from './fonts';
import { makeGrainTile } from './grain';
import { drawOp } from './op';
import { PAL } from '../content';
import { buildScenes, watermark, grainOverlay, vignette, curtain, SceneDef } from '../scenes/scenes';

export interface Timeline {
  hook: number;
  intro: number;
  facts: number[];
  outro: number;
}

export interface RenderOpts {
  out: string;
  audio?: string;
  scale?: number;
  fps?: number;
  crf?: number;
  preset?: string;
  maxFrames?: number;
  onProgress?: (f: number, total: number) => void;
  silent?: boolean;
}

export function totalDuration(tl: Timeline) {
  return tl.hook + tl.intro + tl.facts.reduce((a, b) => a + b, 0) + tl.outro;
}

function ffmpegBin() {
  const p = path.resolve(process.cwd(), 'node_modules/@ffmpeg-installer/linux-x64/ffmpeg');
  if (!fs.existsSync(p)) throw new Error('ffmpeg not found at ' + p);
  return p;
}

export function encodeArgs(o: RenderOpts, w: number, h: number, fps: number, hasAudio: boolean) {
  const args = [
    '-y',
    '-f', 'rawvideo',
    '-pix_fmt', 'rgba',
    '-s', `${w}x${h}`,
    '-r', String(fps),
    '-i', '-',
  ];
  if (hasAudio) args.push('-i', o.audio!);
  args.push('-map', '0:v:0');
  if (hasAudio) args.push('-map', '1:a:0');
  args.push(
    '-c:v', 'libx264',
    '-preset', o.preset ?? 'medium',
    '-crf', String(o.crf ?? 17),
    '-pix_fmt', 'yuv420p',
    '-profile:v', 'high',
    '-level', '4.2',
    '-movflags', '+faststart',
    '-vsync', 'cfr',
  );
  if (hasAudio) args.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000');
  args.push(o.out);
  return args;
}

export async function renderVideo(tl: Timeline, o: RenderOpts): Promise<void> {
  const scale = o.scale ?? 1;
  const fps = o.fps ?? FPS;
  const w = Math.round(W * scale);
  const h = Math.round(H * scale);
  const total = Math.round(totalDuration(tl) * fps);
  const frames = o.maxFrames ? Math.min(o.maxFrames, total) : total;

  registerFonts();
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const grain = makeGrainTile(340, 7);
  const scenes = buildScenes(tl);
  const bounds: number[] = [];
  for (let i = 1; i < scenes.length; i++) bounds.push(scenes[i].start);

  const hasAudio = !!o.audio;
  const proc = spawn(ffmpegBin(), encodeArgs(o, w, h, fps, hasAudio), { stdio: ['pipe', 'ignore', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d) => {
    stderr += d.toString();
  });

  proc.stdin.on('error', (e) => {
    const err = e as NodeJS.ErrnoException;
    if (err.code !== 'EPIPE') console.error('ffmpeg stdin:', err.message);
  });
  const write = (buf: Buffer) =>
    new Promise<void>((resolve) => {
      if (proc.stdin.write(buf)) return resolve();
      proc.stdin.once('drain', resolve);
    });

  const t0 = Date.now();
  for (let f = 0; f < frames; f++) {
    const t = f / fps;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // base paper
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(0, 0, W, H);

    // scene lookup
    let idx = 0;
    for (let i = 0; i < scenes.length; i++) {
      if (t >= scenes[i].start - 1e-6) idx = i;
    }
    const scene: SceneDef = scenes[idx];
    const lt = t - scene.start;
    const dur = Math.max(0.0001, scene.end - scene.start);

    // slow cinematic push-in on the whole content layer
    const push = lerp(1.022, 1.0, clamp(lt / Math.min(dur, 3)));
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(push, push);
    ctx.translate(-W / 2, -H / 2);
    for (const op of scene.render(lt)) drawOp(ctx, op, lt);
    ctx.restore();

    // global chrome
    drawOp(ctx, watermark(t), t);
    drawOp(ctx, vignette(), t);
    drawOp(ctx, grainOverlay(t, grain), t);

    // boundary curtain wipe
    for (const b of bounds) {
      const half = 0.55;
      if (t > b - half && t < b + half) {
        const p = easeInOutCubic(clamp((t - (b - half)) / (half * 2)));
        drawOp(ctx, curtain(p * 2 * W, PAL.paperDeep), t);
      }
    }

    const img = ctx.getImageData(0, 0, w, h);
    await write(Buffer.from(img.data.buffer));

    if (o.onProgress && (f % 60 === 0 || f === frames - 1)) {
      o.onProgress(f + 1, frames);
      const el = (Date.now() - t0) / 1000;
      if (!o.silent && f % (fps * 10) === 0) {
        process.stdout.write(
          `\r  frames ${f + 1}/${frames}  ${((f + 1) / frames * 100).toFixed(1)}%  ${el.toFixed(0)}s  ${(((Date.now() - t0) / (f + 1)) / 1000).toFixed(2)}s/frame   `,
        );
      }
    }
  }
  if (!o.silent) process.stdout.write('\n');
  proc.stdin.end();
  await new Promise<void>((resolve, reject) => {
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error('ffmpeg exited ' + code + '\n' + stderr.slice(-2000)))));
  });
}

/** Render a handful of stills to PNG for programmatic QA. */
export async function renderStills(tl: Timeline, dir: string, times: number[], scale = 0.5) {
  fs.mkdirSync(dir, { recursive: true });
  registerFonts();
  const w = Math.round(W * scale);
  const h = Math.round(H * scale);
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const grain = makeGrainTile(340, 7);
  const scenes = buildScenes(tl);
  const bounds: number[] = [];
  for (let i = 1; i < scenes.length; i++) bounds.push(scenes[i].start);
  for (const t of times) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(0, 0, W, H);
    let idx = 0;
    for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].start - 1e-6) idx = i;
    const scene = scenes[idx];
    const lt = t - scene.start;
    const dur = Math.max(0.0001, scene.end - scene.start);
    const push = lerp(1.022, 1.0, clamp(lt / Math.min(dur, 3)));
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(push, push);
    ctx.translate(-W / 2, -H / 2);
    for (const op of scene.render(lt)) drawOp(ctx, op, lt);
    ctx.restore();
    drawOp(ctx, watermark(t), t);
    drawOp(ctx, vignette(), t);
    drawOp(ctx, grainOverlay(t, grain), t);
    for (const b of bounds) {
      const half = 0.55;
      if (t > b - half && t < b + half) {
        const p = easeInOutCubic(clamp((t - (b - half)) / (half * 2)));
        drawOp(ctx, curtain(p * 2 * W, PAL.paperDeep), t);
      }
    }
    const name = `${dir}/still_${String(Math.round(t * 100)).padStart(5, '0')}.png`;
    fs.writeFileSync(name, canvas.toBuffer('image/png'));
  }
}

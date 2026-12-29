// tighten-vo.mjs — shorten long pauses inside TTS clips to a fixed breather.
// Keeps delivery natural but brisk; no pitch/tempo change.
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const FFMPEG = path.resolve(process.cwd(), 'node_modules/@ffmpeg-installer/linux-x64/ffmpeg');
const MAX_PAUSE = Number(process.env.MAX_PAUSE || 0.32);
const THRESH = process.env.THRESH || '-38dB';
const MIN_DET = Number(process.env.MIN_DET || 0.30);

export function run(args) {
  const r = spawnSync(FFMPEG, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error('ffmpeg failed: ' + args.join(' ') + '\n' + (r.stderr || '').slice(-1200));
  return r;
}

export function tighten(src, dst) {
  const probe = run(['-i', src, '-af', `silencedetect=noise=${THRESH}:d=${MIN_DET}`, '-f', 'null', '-']);
  const stderr = probe.stderr || '';
  const dm = /Duration: (\d+):(\d+):(\d+\.\d+)/.exec(stderr);
  const dur = dm ? +dm[1] * 3600 + +dm[2] * 60 + +dm[3] : 0;
  const pairs = [];
  const re = /silence_start: ([\d.]+)/g;
  let m;
  const starts = [];
  while ((m = re.exec(stderr))) starts.push(+m[1]);
  const re2 = /silence_end: ([\d.]+)/g;
  const ends = [];
  while ((m = re2.exec(stderr))) ends.push(+m[1]);
  for (let i = 0; i < starts.length; i++) pairs.push([starts[i], ends[i] ?? dur]);

  // build segments: speech + capped pause
  const segs = [];
  let cur = 0;
  for (const [s, e] of pairs) {
    if (s > cur + 0.02) segs.push([cur, s]);
    const keep = Math.min(e, s + MAX_PAUSE);
    if (keep > s + 0.01) segs.push([s, keep]);
    cur = Math.max(cur, e);
  }
  if (cur < dur - 0.02) segs.push([cur, dur]);
  if (!segs.length) segs.push([0, dur]);

  const parts = [];
  const labels = [];
  segs.forEach(([s, e], i) => {
    labels.push(`[s${i}]`);
    parts.push(`[0:a]atrim=start=${s.toFixed(4)}:end=${e.toFixed(4)},asetpts=PTS-STARTPTS[s${i}]`);
  });
  const filt = parts.join(';') + ';' + labels.join('') + `concat=n=${segs.length}:v=0:a=1[out]`;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  run(['-y', '-i', src, '-filter_complex', filt, '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '192k', '-ar', '44100', dst]);
  return { dur, out: probeDuration(dst), segs: segs.length };
}

export function probeDuration(file) {
  const r = spawnSync(FFMPEG, ['-i', file], { encoding: 'utf8' });
  const m = /Duration: (\d+):(\d+):(\d+\.\d+)/.exec(r.stderr || '');
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0;
}

const files = process.argv.slice(2);
if (files.length) {
  for (const f of files) {
    const dst = path.join(path.dirname(f), 'tight-' + path.basename(f));
    const r = tighten(f, dst);
    console.log(`${path.basename(f)}  ${r.dur.toFixed(2)}s -> ${r.out.toFixed(2)}s  (${r.segs} seg)`);
  }
}

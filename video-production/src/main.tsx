// ---------------------------------------------------------------------------
// main.tsx — end-to-end production orchestrator
//   VO (MP3) → timeline → procedural score + SFX → mastered audio → 1080x1920
//   60fps H.264/AAC video → YouTube package (title / description / tags)
// ---------------------------------------------------------------------------
import fs from 'fs';
import path from 'path';
import { renderVideo, renderStills, Timeline, totalDuration } from './engine/render';
import { renderMusic, renderSfx, SR } from './audio/synth';
import { mix, probeDuration, sceneStarts } from './audio/mix';
import { W, H } from './engine/util';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'output');
const VO = path.join(OUT, 'vo');
const AUDIO = path.join(OUT, 'audio');

const VO_MAP: { key: string; v1: string; v2: string }[] = [
  { key: 'hook', v1: 's0-hook.mp3', v2: 'v2-s0-hook.mp3' },
  { key: 'intro', v1: 's1-intro.mp3', v2: 'v2-s1-intro.mp3' },
  { key: 'fact1', v1: 's2-fact1.mp3', v2: 'v2-s2-fact1.mp3' },
  { key: 'fact2', v1: 's3-fact2.mp3', v2: 'v2-s3-fact2.mp3' },
  { key: 'fact3', v1: 's4-fact3.mp3', v2: 'v2-s4-fact3.mp3' },
  { key: 'fact4', v1: 's5-fact4.mp3', v2: 'v2-s5-fact4.mp3' },
  { key: 'outro', v1: 's6-outro.mp3', v2: 'v2-s6-outro.mp3' },
];

function voFile(m: { key: string; v1: string; v2: string }) {
  const cands = [
    path.join(VO, 'tight-' + m.v2),
    path.join(VO, m.v2),
    path.join(VO, 'tight-' + m.v1),
    path.join(VO, m.v1),
  ];
  for (const c of cands) if (fs.existsSync(c)) return c;
  throw new Error('VO clip missing for ' + m.key);
}

function buildTimeline(durs: number[], targetTotal = 171): Timeline {
  // durs: [hook, intro, f1, f2, f3, f4, outro]
  const gap = Math.max(0.9, Math.min(2.6, (targetTotal - durs.reduce((a, b) => a + b, 0) - 0.4) / 6));
  return {
    hook: durs[0] + gap,
    intro: durs[1] + gap,
    facts: [durs[2] + gap, durs[3] + gap, durs[4] + gap, durs[5] + gap],
    outro: durs[6] + 0.4,
  };
}

export async function main() {
  const args = process.argv.slice(2);
  const mode = args[0] ?? 'full';

  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(AUDIO, { recursive: true });

  if (mode === 'stills') {
    const durs = VO_MAP.map((m) => probeDuration(voFile(m)) || 10);
    const tl = buildTimeline(durs, 170);
    const times = args.slice(1).map(Number);
    await renderStills(tl, path.join(OUT, 'stills'), times.length ? times : [4, 12, 25, 45, 65, 85, 110, 140, 165]);
    console.log('stills written');
    return;
  }

  const durs = VO_MAP.map((m) => probeDuration(voFile(m)));
  console.log('VO durations:', durs.map((d) => d.toFixed(2)).join('  '));
  if (durs.some((d) => !d)) throw new Error('missing VO audio — generate the clips first');
  const tl = buildTimeline(durs, 170);
  const total = totalDuration(tl);
  console.log('timeline:', JSON.stringify(tl), 'total', total.toFixed(2) + 's');

  const { factStarts, outroStart } = sceneStarts(tl);
  const introStart = tl.hook;

  if (mode === 'preview') {
    const outVideo = path.join(OUT, 'preview.mp4');
    const secs = Number(args[1] || 20);
    console.log('· preview render', secs + 's @540x960 30fps');
    await renderVideo(tl, {
      out: outVideo,
      scale: 0.5,
      fps: 30,
      crf: 30,
      preset: 'veryfast',
      maxFrames: Math.round(secs * 30),
      silent: false,
    });
    console.log('· preview done:', outVideo);
    return;
  }

  // ------------------------------------------------------------- audio ----
  console.log('· rendering procedural score…');
  const musicFile = path.join(AUDIO, 'music.wav');
  renderMusic(total, [
    { t: 0, percussion: false, pluck: false, full: false },
    { t: introStart, percussion: false, pluck: true, full: false },
    { t: factStarts[0], percussion: true, pluck: true, full: true },
    { t: outroStart, percussion: false, pluck: true, full: false },
  ], musicFile);

  console.log('· rendering SFX…');
  const sfxDefs: { kind: string; gain: number }[] = [
    { kind: 'whoosh', gain: 1.0 },
    { kind: 'pop', gain: 0.9 },
    { kind: 'chime', gain: 0.8 },
    { kind: 'riser', gain: 0.7 },
    { kind: 'impact', gain: 1.0 },
    { kind: 'swish', gain: 0.8 },
    { kind: 'tick', gain: 0.7 },
    { kind: 'shimmer', gain: 0.9 },
  ];
  const sfxFiles: Record<string, string> = {};
  for (const s of sfxDefs) sfxFiles[s.kind] = renderSfx(s.kind as any, path.join(AUDIO, `sfx-${s.kind}.wav`));

  const bounds = [introStart, ...factStarts, outroStart];
  const sfxEvents: { kind: string; file: string; at: number; gain: number }[] = [];
  const push = (kind: string, at: number, gain = 1) =>
    sfxEvents.push({ kind, file: sfxFiles[kind], at: Math.max(0, at), gain });

  push('impact', 0.04, 1.0);
  push('swish', introStart - 0.25, 0.8);
  for (let i = 0; i < 4; i++) push('tick', introStart + 0.45 + i * 0.32, 0.8);
  push('riser', introStart + 1.6, 0.55);
  factStarts.forEach((fs, i) => {
    push('whoosh', fs - 0.22, 0.95);
    push('riser', fs - 1.05, 0.6);
    push('pop', fs + 0.2, 0.9);
    push('chime', fs + 1.15, 0.85);
  });
  push('whoosh', outroStart - 0.22, 0.9);
  push('shimmer', outroStart + 0.5, 1.0);
  push('chime', outroStart + 1.2, 0.6);

  const voAt = [
    0.22,
    introStart + 0.22,
    factStarts[0] + 0.22,
    factStarts[1] + 0.22,
    factStarts[2] + 0.22,
    factStarts[3] + 0.22,
    outroStart + 0.16,
  ];
  const voFiles = VO_MAP.map((m, i) => ({ file: voFile(m), at: voAt[i] }));

  const masterWav = path.join(AUDIO, 'master.wav');
  const masterM4a = path.join(AUDIO, 'master.m4a');
  console.log('· mixing master…');
  const mres = mix({
    voFiles,
    music: musicFile,
    sfx: sfxEvents,
    duration: total,
    outWav: masterWav,
    outM4a: masterM4a,
    musicGain: 0.30,
    targetLufs: -15,
  });
  console.log('  master peak/rms:', mres.peak.toFixed(3), mres.rms.toFixed(3));

  // ------------------------------------------------------------- video ----
  const outVideo = path.join(OUT, 'Anakteladan28-4-Fakta-1400-Tahun.mp4');
  console.log('· rendering video…');
  await renderVideo(tl, {
    out: outVideo,
    audio: masterM4a,
    scale: 1,
    fps: 60,
    crf: 16,
    preset: 'slow',
    onProgress: (f, t) => {},
  });
  console.log('· done:', outVideo);

  // ----------------------------------------------------- youtube package ---
  writeYouTubePackage(OUT);
}

// ------------------------------------------------------------ youtube copy --
import { writeYouTubePackage } from './youtube';
export { renderPackageMarkdown, writeYouTubePackage } from './youtube';

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

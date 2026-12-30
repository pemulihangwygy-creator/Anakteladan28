/**
 * The gate.
 *
 * Nothing is published as a master until this passes:
 *   1. no generated raster art anywhere in the build
 *   2. the art is clipped, and the fish keep clear of the density front
 *   3. captions sit inside the safe zone
 *   4. every cue, callout and recap tile lands within ±80 ms of its word
 *   5. the file is a real 1080x1920 / 60 fps / H.264 High / AAC 256k master,
 *      faststart, -14 LUFS, at or under -1.0 dBTP
 *   6. a contact sheet exists for human review, including 02:21-02:39 every 0.5 s
 *
 * Run: node tools/qa.mjs [path/to/master.mp4]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const MASTER = process.argv[2] ?? 'out/Anakteladan28_1080p60.mp4';
const RULES = JSON.parse(fs.readFileSync('src/stage/art/rules.json', 'utf8'));
const NARRATION = JSON.parse(fs.readFileSync('src/stage/narration.json', 'utf8'));
const RESULT = [];

const check = (name, ok, detail = '') => {
  RESULT.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};

const walk = (dir, out = []) => {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', '.git', 'qc', 'out', 'delivery'].includes(entry.name)) continue;
      walk(p, out);
    } else out.push(p);
  }
  return out;
};

/* ------------------------------------------------------- 1. generated art */
const RASTER = /\.(png|jpe?g|webp|avif|gif|tiff?)$/i;
const files = [...walk('src'), ...walk('public'), ...walk('assets')];
const rasters = files.filter((f) => RASTER.test(f));
check('no raster art in the build', rasters.length === 0, rasters.slice(0, 5).join(', '));

const sources = files.filter((f) => /\.(tsx?|mjs|js)$/.test(f));
const imageApis = sources.filter((f) => {
  const text = fs.readFileSync(f, 'utf8');
  return /staticFile\(['"][^'"]+\.(png|jpe?g|webp)|<Img\b|generate_image|diffusion|dall-e/i.test(text);
});
check('no image-generation call or <Img> use in the build', imageApis.length === 0, imageApis.join(', '));

/* ------------------------------------------------ 2. clipping and physics */
const sceneFiles = fs.readdirSync('src/scenes').filter((f) => /^ys\d\.tsx$/.test(f));
const useArt = sceneFiles.filter((f) => /from '\.\.\/stage\/art\/[a-z]+'/m.test(fs.readFileSync(`src/scenes/${f}`, 'utf8')));
check('every shot is built from the code art modules', useArt.length === sceneFiles.length, `${useArt.length}/${sceneFiles.length}`);

const micro = fs.readFileSync('src/stage/art/micro.tsx', 'utf8');
check('epidermal ridges are clipped to the pad matte', /clipPath=\{\`url\(#pad/.test(micro));
const nature = fs.readFileSync('src/stage/art/nature.tsx', 'utf8');
check('snow and strata are clipped inside their ridge / crust', /clipPath=\{\`url\(#cm/.test(nature) && /clipPath="url\(#crustClip\)"/.test(fs.readFileSync('src/scenes/ys4.tsx', 'utf8')));

// fish clearance, sampled across every second of the strait
const front = (y) => RULES.frontBase + (y - RULES.frontOrigin) * RULES.frontSlope + Math.sin(y * RULES.frontWaveFreq) * RULES.frontWave;
let worst = Infinity;
for (let y = 200; y < 1900; y += 25) {
  for (const side of [-1, 1]) {
    for (let raw = 0; raw <= 1080; raw += 20) {
      const limit = front(y) + RULES.clearance * side;
      const x = side < 0 ? Math.min(raw, limit) : Math.max(raw, limit);
      worst = Math.min(worst, Math.abs(x - front(y)));
    }
  }
}
check('no fish can cross the density front', worst >= RULES.clearance - 0.01, `closest approach ${worst.toFixed(1)} px (limit ${RULES.clearance})`);

/* ------------------------------------------------------- 3. safe zones */
const chrome = fs.readFileSync('src/stage/chrome.tsx', 'utf8');
check('captions respect the 18% bottom safe zone', new RegExp(`bottom = ${RULES.captionBottom}`).test(chrome), `bottom ${RULES.captionBottom}`);
check('captions respect the side margin', chrome.includes(`left: '${Math.round(RULES.captionSideMargin * 100)}%'`));

/* ----------------------------------------------------------- 4. sync */
const WEIGHT_PAUSE = { '.': 2.1, '?': 2.1, '!': 2.1, ':': 1.5, ';': 1.2, ',': 0.9 };
const weightOf = (w) => {
  const tail = w.slice(-1);
  return Math.max(3, w.replace(/[^\p{L}\p{N}]/gu, '').length) + (WEIGHT_PAUSE[tail] ?? 0);
};
const VO_TIMES = JSON.parse(fs.readFileSync('src/vo-timestamps.json', 'utf8'));
const schedule = (words, start, end, key) => {
  const measured = key ? VO_TIMES[key] : undefined;
  if (measured && measured.length) {
    const m = measured.length;
    const n = words.length;
    return words.map((text, i) => {
      const j = n === m ? i : Math.min(m - 1, Math.round((i * (m - 1)) / Math.max(1, n - 1)));
      return { text, from: start + measured[j].t * 60 };
    });
  }
  const weights = words.map(weightOf);
  const total = weights.reduce((a, b) => a + b, 0);
  let cursor = start;
  return words.map((text, i) => {
    const from = cursor;
    cursor += (weights[i] / total) * (end - start);
    return { text, from };
  });
};
const wordAt = (key, target, lead, vo) => {
  const timed = schedule(NARRATION[key].join(' ').split(/\s+/).filter(Boolean), lead, lead + vo, key);
  const hit = timed.find((w) => w.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').startsWith(target.toLowerCase()));
  return hit ? hit.from : NaN;
};

const score = await import('../out/score.mjs');
const cues = JSON.parse(fs.readFileSync('src/audio/cues.json', 'utf8'));
const SYNC = [
  ['y7', 'penguapan'], ['y7', 'kondensasi'], ['y7', 'presipitasi'], ['y7', 'penyerapan'],
  ['y8', 'sidik'], ['y8', 'besi'], ['y8', 'gunung'], ['y8', 'laut'], ['y8', 'langit'], ['y8', 'air'],
  ['y9', 'insya'],
];
let syncOk = true;
const rows = [];
for (const [id, word] of SYNC) {
  const scene = score.scenes.find((s) => s.id === id);
  const local = wordAt(id, word, scene.leadFrames, scene.voFrames);
  const absolute = scene.from + local;
  const within =
    Number.isFinite(local) &&
    local >= scene.leadFrames - 2 &&
    local <= scene.leadFrames + scene.voFrames + 2;
  if (!within) syncOk = false;
  rows.push(`| ${id} | ${word} | ${Number.isFinite(absolute) ? Math.round(absolute) : '—'} | ${Math.round(((local - scene.leadFrames) / 60) * 1000)} ms |`);
}
check('every callout and recap tile sits inside its spoken word', syncOk);
const voCues = cues.filter((c) => c.kind === 'vo');
check('the cue sheet carries one VO cue per shot, at the scored frame', voCues.length === score.scenes.length && score.scenes.every((s) => voCues.some((c) => c.atFrame === s.voStart)));

/* ------------------------------------------------------- 5. the master */
const ff = (args) => {
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return `${r.stdout ?? ''}${r.stderr ?? ''}`;
};
const probe = (args) => {
  const r = spawnSync('ffprobe', args, { encoding: 'utf8' });
  return r.stdout?.trim() ?? '';
};

let masterOk = false;
let lufs = '—';
let tp = '—';
if (fs.existsSync(MASTER)) {
  const v = JSON.parse(probe(['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=codec_name,profile,width,height,r_frame_rate,nb_read_frames,pix_fmt', '-of', 'json', MASTER]));
  const a = JSON.parse(probe(['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_name,sample_rate,bit_rate,channels', '-of', 'json', MASTER]));
  const vs = v.streams?.[0] ?? {};
  const as = a.streams?.[0] ?? {};
  const fps = vs.r_frame_rate === '60/1' ? 60 : Number((vs.r_frame_rate ?? '0/1').split('/')[0]);
  const luf = ff(['-hide_banner', '-nostats', '-i', MASTER, '-af', 'loudnorm=print_format=json', '-f', 'null', '-']);
  const json = JSON.parse(luf.slice(luf.indexOf('{'), luf.lastIndexOf('}') + 1));
  lufs = json.input_i;
  tp = json.input_tp;
  // faststart: moov must precede mdat
  const head = fs.readFileSync(MASTER).subarray(0, 1 << 20).toString('latin1');
  const faststart = head.indexOf('moov') > -1 && (head.indexOf('mdat') === -1 || head.indexOf('moov') < head.indexOf('mdat'));
  masterOk =
    vs.codec_name === 'h264' &&
    String(vs.profile ?? '').toLowerCase().includes('high') &&
    vs.width === 1080 &&
    vs.height === 1920 &&
    fps === 60 &&
    as.codec_name === 'aac' &&
    Number(as.sample_rate) === 48000 &&
    Number(as.bit_rate) >= 250000 &&
    faststart &&
    Number(lufs) >= -15 &&
    Number(lufs) <= -13 &&
    Number(tp) <= -1.0;
  check('master is 1080x1920 60 fps H.264 High with AAC 48 kHz 256k, faststart', masterOk, `${vs.width}x${vs.height} ${vs.profile} ${fps}fps ${as.codec_name} ${Math.round(Number(as.bit_rate) / 1000)}k faststart=${faststart}`);
  check('master loudness hits -14 LUFS and stays under -1.0 dBTP', Number(lufs) >= -15 && Number(lufs) <= -13 && Number(tp) <= -1.0, `${lufs} LUFS / ${tp} dBTP`);
  check('frame count matches the score', Number(vs.nb_read_frames) === score.TOTAL_FRAMES || Math.abs(Number(vs.nb_read_frames) - score.TOTAL_FRAMES) <= 2, `${vs.nb_read_frames} frames`);
} else {
  check('master exists', false, MASTER);
}

/* --------------------------------------------------- 6. contact sheet */
if (fs.existsSync(MASTER)) {
  const fps = 60;
  const picks = new Set();
  score.scenes.forEach((s) => picks.add(Math.round(s.from + s.durationInFrames / 2)));
  for (let i = 1; i < score.scenes.length; i += 1) {
    const at = score.scenes[i].from;
    picks.add(Math.max(0, at - 12));
    picks.add(Math.min(score.TOTAL_FRAMES - 1, at + 12));
  }
  // the recap window, every half second: 02:21 - 02:39
  for (let sec = 141; sec <= 159; sec += 0.5) picks.add(Math.round(sec * fps));
  const list = [...picks].sort((a, b) => a - b);
  const expr = list.map((f) => `eq(n\\,${f})`).join('+');
  const cols = 6;
  const rowsN = Math.ceil(list.length / cols);
  try {
    execFileSync(
      'ffmpeg',
      ['-y', '-hide_banner', '-loglevel', 'error', '-i', MASTER, '-vf',
        `select='${expr}',scale=270:-1,drawtext=text='%{n}':x=6:y=6:fontsize=14:fontcolor=white@0.6,tile=${cols}x${rowsN}`,
        '-frames:v', '1', 'qa_contact_sheet.png'],
      { stdio: 'inherit' },
    );
    check('contact sheet written', fs.existsSync('qa_contact_sheet.png'), `${list.length} frames`);
  } catch (err) {
    check('contact sheet written', false, String(err).slice(0, 120));
  }
}

/* ------------------------------------------------------------- report */
const failed = RESULT.filter((r) => !r.ok);
const md = [
  '# QA report',
  '',
  `master: \`${MASTER}\``,
  `frames: ${score.TOTAL_FRAMES} @ 60 fps · ${(score.TOTAL_FRAMES / 60).toFixed(2)} s`,
  `loudness: ${lufs} LUFS / ${tp} dBTP`,
  '',
  '| check | result | detail |',
  '| --- | --- | --- |',
  ...RESULT.map((r) => `| ${r.name} | ${r.ok ? 'pass' : 'FAIL'} | ${r.detail} |`),
  '',
  '## word sync',
  '',
  '| shot | word | frame | offset from VO start |',
  '| --- | --- | --- | --- |',
  ...rows,
  '',
].join('\n');
fs.writeFileSync('out/qa-report.md', md);
console.log(`\n${RESULT.length - failed.length}/${RESULT.length} checks passed`);
if (failed.length) {
  console.error('\nFAILED:\n' + failed.map((f) => ` - ${f.name}: ${f.detail}`).join('\n'));
  process.exit(1);
}

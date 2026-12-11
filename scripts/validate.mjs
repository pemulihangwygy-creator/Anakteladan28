import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {allCaptionCues, scenes, totalFrames, totalSeconds} from '../scenes/timeline.mjs';

const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

const brain = JSON.parse(readFileSync('memory/studio-brain.json', 'utf8'));
const editorial = JSON.parse(readFileSync('memory/editorial-review.json', 'utf8'));
const identities = JSON.parse(readFileSync('memory/visual-identities.json', 'utf8'));
const registry = JSON.parse(readFileSync('memory/voice-registry.json', 'utf8'));
const cache = JSON.parse(readFileSync('memory/voice-cache.json', 'utf8'));
const youtube = JSON.parse(readFileSync('episode/youtube.json', 'utf8'));

const topicPath = brain.currentEpisode.topicScene;
check(existsSync(topicPath), `Missing topic scene ${topicPath}`);
const topicSource = existsSync(topicPath) ? readFileSync(topicPath, 'utf8') : '';
const topicLines = topicSource.split('\n').length - 1;
const codeLines = topicSource
  .split('\n')
  .filter((line) => line.trim() && !line.trim().startsWith('//'))
  .length;
check(topicLines >= 2000 && topicLines <= 3000, `Topic scene must contain 2000–3000 lines; got ${topicLines}`);
check(codeLines >= 1950, `Topic scene needs genuine code density; got ${codeLines} non-empty code lines`);

const syntaxFiles = [
  'src/index.mjs',
  topicPath,
  'scenes/timeline.mjs',
  ...readdirSync('skills').filter((name) => name.endsWith('.mjs')).map((name) => `skills/${name}`),
  ...Array.from({length: 9}, (_, index) => `scenes/y${index + 1}.mjs`),
];
for (const file of syntaxFiles) {
  if (!existsSync(file)) {
    failures.push(`Missing syntax target ${file}`);
    continue;
  }
  try {
    execFileSync(process.execPath, ['--check', file], {stdio: 'pipe'});
  } catch (error) {
    failures.push(`Syntax error in ${file}: ${error.stderr?.toString() ?? error.message}`);
  }
}

check(editorial.status === 'approved', 'Editorial fact review is not approved');
check(scenes.length === 9, `Expected 9 aligned scenes; got ${scenes.length}`);
check(totalFrames > 1800 && totalSeconds < 180, `Unexpected episode duration ${totalSeconds.toFixed(2)}s`);
check(registry.primary?.voice === 'id-ID-ArdiNeural', 'Primary narrator must remain locked to id-ID-ArdiNeural');
check(registry.primary?.format === 'mp3', 'Primary voice format must be MP3');
check(existsSync(registry.primary?.samplePath ?? ''), 'Reusable voicebank sample MP3 missing');

for (const scene of scenes) {
  const id = `y${scene.index}`;
  const audioPath = `public/audio/${id}.mp3`;
  check(existsSync(audioPath), `Missing ${audioPath}`);
  if (existsSync(audioPath)) {
    const digest = createHash('sha256').update(readFileSync(audioPath)).digest('hex');
    check(digest === cache.clips[id]?.sha256, `${id} audio hash differs from voice-cache.json`);
    check(digest === scene.audioSha256, `${id} audio hash differs from memory/alignment.json`);
  }
  check(scene.alignmentMatch >= 0.88, `${id} word match ${scene.alignmentMatch} below 0.88`);
  check(scene.words.length === scene.text.split(/\s+/).length, `${id} word count mismatch`);
  let previous = 0;
  for (const word of scene.words) {
    check(word.start >= previous - 0.03, `${id} non-monotonic word ${word.text}`);
    check(word.end > word.start, `${id} non-positive word duration ${word.text}`);
    check(word.end <= scene.duration + 0.05, `${id} word exceeds audio: ${word.text}`);
    previous = word.end;
  }
  for (const [key, time] of Object.entries(scene.resolvedAnchors ?? {})) {
    check(time >= 0 && time <= scene.duration, `${id} anchor ${key} outside scene`);
  }
}

let previousCueEnd = 0;
for (const cue of allCaptionCues) {
  check(cue.lines.length >= 1 && cue.lines.length <= 2, `Cue ${cue.id} has ${cue.lines.length} lines`);
  for (const line of cue.lines) {
    check(line.length <= 33, `Cue ${cue.id} line too long (${line.length}): ${line}`);
  }
  check(cue.globalStart >= previousCueEnd - 0.03, `Cue ${cue.id} overlaps previous cue`);
  check(cue.globalDisplayEnd > cue.globalStart + 0.35, `Cue ${cue.id} flashes too briefly`);
  previousCueEnd = cue.globalDisplayEnd;
}

const activeIdentity = identities.identities.find((item) => item.id === brain.currentEpisode.visualIdentity);
check(Boolean(activeIdentity), 'Current visual identity is not registered');
const oldIdentity = identities.identities.find((item) => item.id === 'desert-field-journal-khaibar-v1');
if (activeIdentity && oldIdentity) {
  check(activeIdentity.typography.join('|') !== oldIdentity.typography.join('|'), 'Typography repeats previous Khaibar identity');
  check(activeIdentity.geometry !== oldIdentity.geometry, 'Geometry repeats previous Khaibar identity');
}

const allProductionFiles = syntaxFiles.filter((file) =>
  file.startsWith('src/') || file.startsWith('skills/') || file === topicPath,
);
const combinedCode = allProductionFiles
  .filter((file) => existsSync(file))
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n');
check(!/from\s+['"]three['"]|@react-three|WebGLRenderer|CSS3D/.test(combinedCode), '3D library/renderer usage detected');
check(!/<Img\b|staticFile\([^)]*\.(?:png|jpe?g|webp|gif)/i.test(combinedCode), 'Raster image asset usage detected in Remotion code');
check(!/particle|confetti|starfield/i.test(topicSource), 'Decorative particle/starfield construct detected in topic scene');
check(topicSource.includes('Anakteladan28') && /Watermark/.test(topicSource), 'Top-right channel watermark component missing');
check(brain.channel.watermarkPosition === 'top-right', 'Watermark memory position must remain top-right');

const walk = (dir) => readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
  const path = `${dir}/${entry.name}`;
  return entry.isDirectory() ? walk(path) : [path];
});
const wavFiles = ['public', 'voicebank', 'out'].filter(existsSync).flatMap(walk).filter((path) => path.toLowerCase().endsWith('.wav'));
check(wavFiles.length === 0, `WAV audio files are forbidden: ${wavFiles.join(', ')}`);

const tagString = youtube.tags.join(', ');
check(youtube.selectedTitle.length <= 100, 'YouTube title exceeds 100 characters');
check(tagString.length <= 500, `YouTube tags exceed 500 characters (${tagString.length})`);
check(youtube.hashtags.length <= 15, 'Too many hashtags');
check(!existsSync('README.md'), 'Repository must not contain general documentation');

if (failures.length) {
  console.error(failures.map((item) => `✗ ${item}`).join('\n'));
  process.exit(1);
}
console.log([
  `✓ ${topicPath}: ${topicLines} lines (${codeLines} non-empty code lines)`,
  `✓ ${scenes.length} scenes · ${totalFrames} frames · ${totalSeconds.toFixed(2)}s at 30 fps`,
  `✓ ${allCaptionCues.length} phrase-aware cues · max ${Math.max(...allCaptionCues.flatMap((c) => c.lines.map((l) => l.length)))} chars/line`,
  `✓ Voice ${registry.primary.voice} + MP3 hashes + reusable sample verified`,
  `✓ Visual identity ${activeIdentity.id} distinct; SVG-only, no 3D, no particles, no WAV`,
  `✓ YouTube title ${youtube.selectedTitle.length}/100 chars · tags ${tagString.length}/500 chars`,
  `✓ Editorial approved; full-render gate renderApproved=${editorial.renderApproved}`,
].join('\n'));

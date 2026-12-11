import aligned from '../memory/alignment.json' with {type: 'json'};
import {FPS, clamp01} from '../skills/motion.mjs';

const BAD_END = new Set([
  'yang', 'dan', 'atau', 'di', 'ke', 'dari', 'pada', 'dalam', 'untuk',
  'dengan', 'saat', 'ketika', 'agar', 'lalu', 'tidak', 'ada', 'ini',
  'itu', 'nomor', 'enam', 'ratus', 'delapan', 'dua', 'suatu', 'para',
  'oleh', 'atas', 'sebagai', 'hingga', 'serta', 'akan', 'sudah', 'belum',
]);

const GOOD_START = new Set([
  'lalu', 'namun', 'tetapi', 'sedangkan', 'karena', 'ketika', 'sehingga',
  'kemudian', 'setelah', 'sebelum', 'sambil', 'seraya', 'justru', 'maka',
]);

const PROTECTED = new Set([
  'abu|hurairah',
  'abu|qatadah',
  'shahih|muslim',
  'riwayat|bukhari',
  'bukhari|dan',
  'enam|ratus',
  'ratus|delapan',
  'delapan|puluh',
  'dua|rakaat',
  'alarm|berlapis',
  'letakkan|alarm',
  'rakaat|fardu',
  'fardu|subuh',
  'tekanan|homeostatik',
  'ritme|sirkadian',
  'ilmu|tidur',
  'ilmu|umum',
  'kambing|hitam',
  'niat|baik',
]);

const bare = (token) => token
  .toLowerCase()
  .replace(/^[^a-z0-9]+|[^a-z0-9-]+$/gi, '');

const pairKey = (left, right) => `${bare(left)}|${bare(right)}`;

function chooseLineBreak(words, maxLine = 33) {
  const texts = words.map((word) => word.text);
  const full = texts.join(' ');
  if (full.length <= 30) return {lines: [full], penalty: 0};
  let best = null;
  for (let split = 1; split < texts.length; split += 1) {
    const left = texts.slice(0, split).join(' ');
    const right = texts.slice(split).join(' ');
    if (left.length > maxLine || right.length > maxLine) continue;
    const leftLast = texts[split - 1];
    const rightFirst = texts[split];
    let penalty = Math.max(left.length, right.length) * 0.35
      + Math.abs(left.length - right.length) * 0.8;
    if (BAD_END.has(bare(leftLast))) penalty += 22;
    if (PROTECTED.has(pairKey(leftLast, rightFirst))) penalty += 45;
    if (/[,.;:]$/.test(leftLast)) penalty -= 7;
    if (GOOD_START.has(bare(rightFirst))) penalty -= 2;
    if (!best || penalty < best.penalty) {
      best = {lines: [left, right], penalty};
    }
  }
  return best;
}

function sentenceGroups(words) {
  const groups = [];
  let current = [];
  for (const word of words) {
    current.push(word);
    if (/[.!?]$/.test(word.text) || (/;$/.test(word.text) && current.length >= 4)) {
      groups.push(current);
      current = [];
    }
  }
  if (current.length) groups.push(current);
  return groups;
}

function segmentSentence(words) {
  const n = words.length;
  const costs = Array.from({length: n + 1}, () => Infinity);
  const next = Array.from({length: n + 1}, () => null);
  costs[n] = 0;
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = i + 1; j <= Math.min(n, i + 7); j += 1) {
      const slice = words.slice(i, j);
      const layout = chooseLineBreak(slice);
      if (!layout) continue;
      const count = j - i;
      const start = slice[0].start;
      const end = slice[count - 1].end;
      const duration = Math.max(0.2, end - start);
      const last = slice[count - 1].text;
      const following = j < n ? words[j].text : null;
      let cost = Math.abs(count - 4.2) * 1.3 + layout.penalty * 0.25;
      if (duration < 0.72) cost += (0.72 - duration) * 32;
      if (duration > 3.9) cost += (duration - 3.9) * 9;
      if (count === 1 && j < n) cost += 10;
      if (/[,:;.!?]$/.test(last)) cost -= 3.8;
      if (following) {
        if (BAD_END.has(bare(last))) cost += 16;
        if (PROTECTED.has(pairKey(last, following))) cost += 55;
        if (GOOD_START.has(bare(following))) cost -= 2.5;
      }
      const total = cost + costs[j];
      if (total < costs[i]) {
        costs[i] = total;
        next[i] = j;
      }
    }
  }
  if (next[0] === null) {
    throw new Error(`Unable to fit caption sentence within two lines: ${words.map((w) => w.text).join(' ')}`);
  }
  const chunks = [];
  let cursor = 0;
  while (cursor < n) {
    const endIndex = next[cursor];
    const slice = words.slice(cursor, endIndex);
    const layout = chooseLineBreak(slice);
    chunks.push({
      words: slice,
      start: slice[0].start,
      end: slice[slice.length - 1].end,
      text: slice.map((word) => word.text).join(' '),
      lines: layout.lines,
    });
    cursor = endIndex;
  }
  return chunks;
}

export function captionCues(scene) {
  const raw = sentenceGroups(scene.words).flatMap(segmentSentence);
  return raw.map((cue, index) => {
    const nextStart = index + 1 < raw.length ? raw[index + 1].start : scene.duration;
    const gap = Math.max(0, nextStart - cue.end);
    const extra = gap < 0.6 ? gap : Math.min(0.32, gap);
    const displayEnd = Math.max(
      cue.end + 0.12,
      Math.min(scene.duration, cue.end + extra - (gap > 0.04 ? 0.02 : 0)),
    );
    return {
      ...cue,
      id: `${scene.index}-${index + 1}`,
      displayEnd: Math.min(nextStart - (index + 1 < raw.length ? 0.015 : 0), displayEnd),
      sentenceEnd: /[.!?]$/.test(cue.words[cue.words.length - 1].text),
    };
  });
}

let cursorFrame = 0;
export const scenes = aligned.map((scene) => {
  const durationInFrames = Math.ceil(scene.duration * FPS);
  const enriched = {
    ...scene,
    startFrame: cursorFrame,
    endFrame: cursorFrame + durationInFrames,
    durationInFrames,
    cues: captionCues(scene),
  };
  cursorFrame += durationInFrames;
  return enriched;
});

export const totalFrames = cursorFrame;
export const totalSeconds = totalFrames / FPS;

export const allCaptionCues = scenes.flatMap((scene) => {
  const offsetSeconds = scene.startFrame / FPS;
  return scene.cues.map((cue) => ({
    ...cue,
    sceneIndex: scene.index,
    globalStart: offsetSeconds + cue.start,
    globalEnd: offsetSeconds + cue.end,
    globalDisplayEnd: offsetSeconds + cue.displayEnd,
    startFrame: scene.startFrame + Math.round(cue.start * FPS),
    endFrame: scene.startFrame + Math.round(cue.displayEnd * FPS),
  }));
});

export const activeCaption = (scene, localSeconds) => {
  const cue = scene.cues.find((item) =>
    localSeconds >= Math.max(0, item.start - 0.07)
    && localSeconds <= item.displayEnd,
  );
  if (!cue) return null;
  let activeIndex = -1;
  if (localSeconds <= cue.words[cue.words.length - 1].end + 0.16) {
    cue.words.forEach((word, index) => {
      if (word.start <= localSeconds + 0.035) activeIndex = index;
    });
  }
  const progress = clamp01(
    (localSeconds - cue.start) / Math.max(0.1, cue.end - cue.start),
  );
  return {...cue, activeIndex, progress};
};

export const sceneAtFrame = (frame) =>
  scenes.find((scene) => frame >= scene.startFrame && frame < scene.endFrame)
  ?? scenes[scenes.length - 1];

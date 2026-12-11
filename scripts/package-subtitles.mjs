import {mkdirSync, writeFileSync} from 'node:fs';
import {allCaptionCues, scenes, totalSeconds} from '../scenes/timeline.mjs';

const pad = (value, size = 2) => String(value).padStart(size, '0');

export const srtClock = (seconds) => {
  const ms = Math.max(0, Math.round(seconds * 1000));
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)},${pad(ms % 1000, 3)}`;
};

export const vttClock = (seconds) => srtClock(seconds).replace(',', '.');

mkdirSync('out', {recursive: true});
let srt = '';
let vtt = 'WEBVTT\nLanguage: id\n\n';
const rows = [];

allCaptionCues.forEach((cue, index) => {
  const id = index + 1;
  const text = cue.lines.join('\n');
  srt += `${id}\n${srtClock(cue.globalStart)} --> ${srtClock(cue.globalDisplayEnd)}\n${text}\n\n`;
  vtt += `${id}\n${vttClock(cue.globalStart)} --> ${vttClock(cue.globalDisplayEnd)}\n${text}\n\n`;
  rows.push({
    id,
    scene: cue.sceneIndex,
    start: Number(cue.globalStart.toFixed(3)),
    end: Number(cue.globalDisplayEnd.toFixed(3)),
    spokenEnd: Number(cue.globalEnd.toFixed(3)),
    lines: cue.lines,
    wordCount: cue.words.length,
  });
});

writeFileSync('out/subtitles-id.srt', srt, 'utf8');
writeFileSync('out/subtitles-id.vtt', vtt, 'utf8');
writeFileSync(
  'out/captions-qc.json',
  `${JSON.stringify({
    language: 'id-ID',
    totalSeconds: Number(totalSeconds.toFixed(3)),
    sceneCount: scenes.length,
    cueCount: rows.length,
    maxLineChars: Math.max(...rows.flatMap((row) => row.lines.map((line) => line.length))),
    maxLines: Math.max(...rows.map((row) => row.lines.length)),
    minCueSeconds: Number(Math.min(...rows.map((row) => row.end - row.start)).toFixed(3)),
    cues: rows,
  }, null, 2)}\n`,
  'utf8',
);
console.log(`Wrote ${rows.length} synchronized Indonesian cues (SRT + VTT).`);

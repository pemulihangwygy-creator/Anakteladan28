import {writeFileSync, mkdirSync} from 'node:fs';
import {scenes, captionCues} from '../scenes/timeline.mjs';
const clock = (s) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const n = (x, d = 2) => String(x).padStart(d, '0');
  return `${n(Math.floor(ms / 3600000))}:${n(Math.floor(ms / 60000) % 60)}:${n(Math.floor(ms / 1000) % 60)},${n(ms % 1000, 3)}`;
};
let offset = 0, id = 0, out = '';
for (const scene of scenes) {
  for (const cue of captionCues(scene)) {
    out += `${++id}\n${clock(offset + cue.start)} --> ${clock(offset + cue.end)}\n${cue.text}\n\n`;
  }
  offset += Math.round(scene.duration * 30) / 30;
}
mkdirSync('out', {recursive: true});
writeFileSync('out/subuh-khaibar.srt', out);

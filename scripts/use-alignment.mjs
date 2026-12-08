import {copyFileSync, readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const manifest = JSON.parse(readFileSync('memory/alignment-hashes.json', 'utf8'));
for (let i = 1; i <= 9; i++) {
  const actual = createHash('sha256').update(readFileSync(`public/audio/y${i}.mp3`)).digest('hex');
  if (actual !== manifest[`y${i}`]) throw Error(`Narration y${i} changed; regenerate alignment`);
}
copyFileSync('memory/khaibar-alignment.json', 'scenes/alignment.json');

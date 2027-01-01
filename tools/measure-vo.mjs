import fs from 'node:fs';
import path from 'node:path';
import { parseFile } from 'music-metadata';

const dir = 'public/vo';
const out = {};
for (let i = 1; i <= 9; i += 1) {
  const key = 'vo0' + i;
  const file = path.join(dir, key + '.mp3');
  const meta = await parseFile(file);
  out[key] = Math.round((meta.format.duration ?? 0) * 1000) / 1000;
}
fs.writeFileSync('src/vo-durations.json', JSON.stringify(out, null, 2) + '\n');
const values = Object.values(out);
const total = values.reduce((a, b) => a + b, 0);
console.log(JSON.stringify(out));
console.log('VO total seconds:', total.toFixed(2));

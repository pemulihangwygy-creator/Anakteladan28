import {readFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const review = JSON.parse(readFileSync('memory/editorial-review.json', 'utf8'));
const lines = readFileSync('scenes/subuh_khaibar.mjs', 'utf8').split('\n').length - 1;
if (lines < 2000 || lines > 3000) throw Error(`Topic scene must have 2000–3000 lines; got ${lines}`);
for (const file of ['src/index.mjs', 'scenes/subuh_khaibar.mjs', 'scenes/timeline.mjs', ...Array.from({length:9}, (_, i) => `scenes/y${i+1}.mjs`)]) {
  execFileSync(process.execPath, ['--check', file], {stdio:'inherit'});
}
for (let i=1; i<=9; i++) if (!existsSync(`public/audio/y${i}.mp3`)) throw Error(`Missing audio y${i}`);
console.log(`Scene syntax valid; ${lines} lines; editorial status: ${review.status}`);
if (!['ready-for-alignment', 'approved'].includes(review.status)) throw Error(`Editorial review blocked: ${review.reasons.join(' ')}`);

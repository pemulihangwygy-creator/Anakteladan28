import {appendFileSync, readFileSync} from 'node:fs';
const review = JSON.parse(readFileSync('memory/editorial-review.json', 'utf8'));
appendFileSync(process.env.GITHUB_OUTPUT, `approved=${review.status === 'approved'}\n`);

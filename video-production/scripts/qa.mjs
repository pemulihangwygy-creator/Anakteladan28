// QA: analyse rendered stills numerically (no vision required)
import { loadImage, createCanvas } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';

const dir = process.argv[2] || 'output/stills';
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).sort();
if (!files.length) {
  console.log('no stills');
  process.exit(1);
}

for (const f of files) {
  const img = await loadImage(path.join(dir, f));
  const W = img.width;
  const H = img.height;
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, W, H).data;
  const cols = 6;
  const rows = 10;
  const cw = W / cols;
  const ch = H / rows;
  const grid = [];
  let paper = 0;
  let total = 0;
  const colors = new Set();
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let q = 0; q < cols; q++) {
      let sum = 0;
      let sum2 = 0;
      let n = 0;
      for (let y = Math.floor(r * ch); y < Math.floor((r + 1) * ch); y += 3) {
        for (let x = Math.floor(q * cw); x < Math.floor((q + 1) * cw); x += 3) {
          const i = (y * W + x) * 4;
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          sum += lum;
          sum2 += lum * lum;
          n++;
          if (Math.abs(d[i] - 243) < 8 && Math.abs(d[i + 1] - 236) < 8 && Math.abs(d[i + 2] - 223) < 8) paper++;
          total++;
          if (n % 97 === 0) colors.add(((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3));
        }
      }
      const mean = sum / n;
      const sd = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
      row.push(`${mean.toFixed(0).padStart(3)}/${sd.toFixed(0).padStart(2)}`);
    }
    grid.push(row.join(' '));
  }
  console.log(`\n=== ${f}  ${W}x${H}  paper=${(paper / total * 100).toFixed(1)}%  colors~${colors.size}`);
  console.log(grid.join('\n'));
}

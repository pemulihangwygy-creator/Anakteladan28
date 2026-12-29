// ---------------------------------------------------------------------------
// grain.ts — film grain + paper texture tiles (procedural, no image generation)
// ---------------------------------------------------------------------------
import { createCanvas } from '@napi-rs/canvas';
import { rnd } from './util';

export interface Tile {
  canvas: any;
  size: number;
}

export function makeGrainTile(size = 340, seed = 7): Tile {
  const c = createCanvas(size, size);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const r = rnd(seed);
  for (let i = 0; i < d.length; i += 4) {
    const v = 118 + Math.floor(r() * 137);
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return { canvas: c, size };
}

export function makePaperTile(size = 720, seed = 21): Tile {
  const c = createCanvas(size, size);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const r = rnd(seed);
  // low-frequency blotches + fine fibre noise
  const grid = 26;
  const field: number[] = [];
  for (let i = 0; i < grid * grid; i++) field.push(r());
  const smooth = (x: number, y: number) => {
    const gx = (x / size) * (grid - 1);
    const gy = (y / size) * (grid - 1);
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const fx = gx - x0;
    const fy = gy - y0;
    const s = (a: number, b: number) => field[((b % grid) + grid) % grid * grid + (((a % grid) + grid) % grid)];
    const v00 = s(x0, y0);
    const v10 = s(x0 + 1, y0);
    const v01 = s(x0, y0 + 1);
    const v11 = s(x0 + 1, y0 + 1);
    return (v00 * (1 - fx) + v10 * fx) * (1 - fy) + (v01 * (1 - fx) + v11 * fx) * fy;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const blot = smooth(x, y) - 0.5;
      const fibre = (r() - 0.5) * 12;
      const v = 246 + blot * 14 + fibre;
      d[i] = v;
      d[i + 1] = v - 2;
      d[i + 2] = v - 8;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return { canvas: c, size };
}

/** Draw a tile tiled across the full canvas with a moving offset + blend mode. */
export function overlayTile(
  ctx: any,
  tile: Tile,
  W: number,
  H: number,
  alpha: number,
  ox: number,
  oy: number,
  composite = 'overlay',
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = composite as any;
  const pat = ctx.createPattern(tile.canvas, 'repeat');
  if (pat) {
    ctx.translate(ox, oy);
    ctx.fillStyle = pat;
    ctx.fillRect(-tile.size, -tile.size, W + tile.size * 2, H + tile.size * 2);
  }
  ctx.restore();
}

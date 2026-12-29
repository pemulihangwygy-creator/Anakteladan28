// ---------------------------------------------------------------------------
// util.ts — math, easing, colour, text helpers for the 2D motion renderer
// ---------------------------------------------------------------------------

export const W = 1080;
export const H = 1920;
export const FPS = 60;
export const TAU = Math.PI * 2;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const inv = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInCubic = (t: number) => t * t * t;
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeOutBack = (t: number) => {
  const c = 1.70158;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};
export const easeOutElastic = (t: number) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c = (2 * Math.PI) / 3.2;
  return Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * c) + 1;
};
export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/** Normalised 0..1 reveal for an element that starts at `start` and takes `dur`. */
export function reveal(t: number, start: number, dur = 0.6, ease: (x: number) => number = easeOutCubic) {
  return ease(clamp((t - start) / dur));
}

/** Deterministic pseudo-random from an integer seed (stable across frames). */
export function rnd(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// ---------------------------------------------------------------- colour ----
export type RGB = [number, number, number];

export function hex(h: string): RGB {
  const s = h.replace('#', '');
  const v = s.length === 3 ? s.split('').map((c) => c + c).join('') : s;
  return [
    parseInt(v.slice(0, 2), 16),
    parseInt(v.slice(2, 4), 16),
    parseInt(v.slice(4, 6), 16),
  ];
}

export function rgb(c: RGB, a = 1) {
  return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
}

export function mix(a: RGB, b: RGB, t: number): RGB {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function shade(h: string, amt: number): RGB {
  const c = hex(h);
  if (amt >= 0) return mix(c, [255, 255, 255], amt);
  return mix(c, [0, 0, 0], -amt);
}

// ----------------------------------------------------------------- text ----
export interface FontSpec {
  family: string;
  weight?: number | string;
  size: number;
  style?: string;
}

export function fontCss(f: FontSpec) {
  const w = f.weight ? `${f.weight} ` : '';
  const s = f.style ? `${f.style} ` : '';
  return `${s}${w}${f.size}px ${f.family}`;
}

export function textWidth(ctx: any, text: string, f: FontSpec, ls = 0) {
  ctx.font = fontCss(f);
  const m = ctx.measureText(text);
  const base = m && typeof m.width === 'number' ? m.width : 0;
  return base + ls * Math.max(0, text.length - 1);
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function wrapText(ctx: any, text: string, f: FontSpec, maxW: number, ls = 0): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const word of words) {
    const trial = cur ? cur + ' ' + word : word;
    if (textWidth(ctx, trial, f, ls) <= maxW || !cur) {
      cur = trial;
    } else {
      lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Draw text with manual letter tracking (canvas letterSpacing is unreliable). */
export function drawTracked(
  ctx: any,
  text: string,
  x: number,
  y: number,
  ls: number,
  align: 'left' | 'center' | 'right' = 'left',
) {
  ctx.font = ctx.font; // keep current
  const widths = [...text].map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + ls * Math.max(0, text.length - 1);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < text.length; i++) {
    ctx.fillText(text[i], cx, y);
    cx += widths[i] + ls;
  }
  ctx.textAlign = prev;
  return total;
}

export function roundRectPath(
  ctx: any,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

/** Soft organic blob path (used for clouds / smoke / cells). */
export function blobPath(
  ctx: any,
  cx: number,
  cy: number,
  r: number,
  amp: number,
  seed: number,
  squash = 1,
) {
  const n = 14;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    const w = 1 + amp * Math.sin(a * 3 + seed) * 0.6 + amp * 0.5 * Math.sin(a * 5 + seed * 1.7);
    const px = cx + Math.cos(a) * r * w;
    const py = cy + Math.sin(a) * r * squash * w;
    if (i === 0) ctx.moveTo(px, py);
    else {
      const pa = ((i - 0.5) / n) * TAU;
      const pw = 1 + amp * Math.sin(pa * 3 + seed) * 0.6 + amp * 0.5 * Math.sin(pa * 5 + seed * 1.7);
      const cpx = cx + Math.cos(pa) * r * pw * 1.12;
      const cpy = cy + Math.sin(pa) * r * squash * pw * 1.12;
      ctx.quadraticCurveTo(cpx, cpy, px, py);
    }
  }
  ctx.closePath();
}

export function fmt(n: number, digits = 0) {
  return n.toFixed(digits);
}

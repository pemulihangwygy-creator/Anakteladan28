/**
 * Core engine: deterministic RNG, easing, typography, vector primitives,
 * theme. Everything is drawn programmatically — no bitmap assets.
 */
import type { SKRSContext2D } from '@napi-rs/canvas';


export type Ctx = SKRSContext2D;

/* ---------------- deterministic RNG ---------------- */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- math / easing ---------------- */
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** segment progress: 0 before (a), grows over d seconds, clamps at 1 */
export const seg = (t: number, a: number, d: number) => clamp01((t - a) / d);

export const eo = (p: number) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));            // expoOut
export const co = (p: number) => 1 - Math.pow(1 - clamp01(p), 3);                    // cubicOut
export const io = (p: number) => Math.pow(clamp01(p), 3);                            // cubicIn
export const cio = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const so = (p: number) => {                                                   // backOut (overshoot 1.35)
  const c = 1.35; p = clamp01(p);
  return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
};
export const ease = (p: number, fn: (v: number) => number = eo) => fn(clamp01(p));

/** smoothed 0..1 "pop" used for alpha ramps: fade in over fin, hold, fade out over fout */
export const pop = (t: number, a: number, fin: number, b: number, fout: number) =>
  Math.min(seg(t, a, fin), 1 - seg(t, b, fout));

/* ---------------- theme ---------------- */
export const T = {
  BG: '#0B1220',
  BG_HI: '#16233E',
  INK: '#F4EFE4',
  SUB: 'rgba(203,216,234,0.92)',
  SUB2: 'rgba(203,216,234,0.72)',
  GOLD: '#E9B44C',
  GOLD_DIM: 'rgba(233,180,76,0.55)',
  BLUE: '#7FB3D9',
  STEEL: '#5E86B8',
  AMBER: '#D98E4A',
  PANEL: 'rgba(19,29,50,0.92)',
  PANEL_EDGE: 'rgba(127,179,217,0.35)',
  FAINT: 'rgba(150,175,215,0.14)',
  WM: 'rgba(244,239,228,0.62)',
  MX: 120,           // side margin
  W: 1080,
  H: 1920,
};

export function F(weight: number, size: number, fam: 'PJS' | 'Inter' | 'Amiri' = 'PJS') {
  const name = fam === 'PJS' ? 'PJS' + weight : fam === 'Inter' ? 'IN' + weight : 'AM' + weight;
  return `${weight} ${size}px "${name}"`;
}

/* ---------------- primitives ---------------- */
export function rr(x: Ctx, px: number, py: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(px + r, py);
  x.arcTo(px + w, py, px + w, py + h, r);
  x.arcTo(px + w, py + h, px, py + h, r);
  x.arcTo(px, py + h, px, py, r);
  x.arcTo(px, py, px + w, py, r);
  x.closePath();
}

export function card(x: Ctx, px: number, py: number, w: number, h: number, r = 24,
  fill = T.PANEL, edge = T.PANEL_EDGE, ew = 2) {
  rr(x, px, py, w, h, r); x.fillStyle = fill; x.fill();
  if (edge) { x.strokeStyle = edge; x.lineWidth = ew; x.stroke(); }
}

/** pill chip with optional stroke box; returns width drawn */
export function chip(x: Ctx, px: number, py: number, label: string, o: {
  font?: string; fg?: string; accent?: string; boxed?: boolean; pad?: number; alpha?: number;
} = {}): number {
  const f = o.font ?? F(600, 27, 'Inter');
  const fg = o.fg ?? T.GOLD;
  const ac = o.accent ?? T.GOLD;
  x.save(); x.globalAlpha = o.alpha ?? 1;
  x.font = f; x.textBaseline = 'middle';
  const tw = x.measureText(label).width;
  const pad = o.pad ?? 28, h = 62, w = tw + pad * 2;
  if (o.boxed !== false) { rr(x, px, py, w, h, 31); x.strokeStyle = ac; x.lineWidth = 2.5; x.stroke(); }
  x.fillStyle = fg; x.fillText(label, px + pad, py + h / 2 + 1);
  x.restore();
  return w;
}

/** dotted connector line */
export function dotline(x: Ctx, x1: number, y1: number, x2: number, y2: number,
  color = T.FAINT, lw = 2, dash: number[] = [2, 10]) {
  x.save();
  x.strokeStyle = color; x.lineWidth = lw; x.setLineDash(dash); x.lineCap = 'round';
  x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  x.restore();
}

/* ---------------- typography ---------------- */
export function wrap(x: Ctx, text: string, font: string, maxW: number): string[] {
  x.font = font;
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (x.measureText(t).width <= maxW) cur = t;
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * Kinetic line: word-level stagger fade-up. align 'left' | 'center'.
 * per = per-word delay, dur = per-word duration. Returns line height used.
 */
export function kline(x: Ctx, text: string, px: number, py: number, font: string, color: string,
  t: number, o: { t0?: number; per?: number; dur?: number; align?: 'left' | 'center';
                  rise?: number; maxW?: number; lineH?: number } = {}): number {
  const t0 = o.t0 ?? 0, per = o.per ?? 0.09, dur = o.dur ?? 0.7;
  const rise = o.rise ?? 26;
  const maxW = o.maxW ?? (T.W - T.MX * 2);
  const lh = o.lineH ?? Math.round(parseFloat(font.match(/(\d+)px/)![1]) * 1.3);
  x.save(); x.font = font; x.textBaseline = 'alphabetic';
  const lines = wrap(x, text, font, maxW);
  let wi = 0;
  lines.forEach((line, li) => {
    const words = line.split(' ');
    const widths = words.map(w => x.measureText(w).width);
    const spaceW = x.measureText(' ').width;
    const total = widths.reduce((s, v) => s + v, 0) + spaceW * (words.length - 1);
    let cx = px;
    if (o.align === 'center') cx = px - total / 2;
    words.forEach((w, i) => {
      const p = ease(seg(t, t0 + wi * per, dur));
      x.save();
      x.globalAlpha = p;
      x.translate(0, (1 - p) * rise);
      x.fillStyle = color;
      x.fillText(w, cx, py + li * lh);
      x.restore();
      cx += widths[i] + spaceW;
      wi++;
    });
  });
  x.restore();
  return lines.length * lh;
}

/** animated underline that draws left→right */
export function underline(x: Ctx, px: number, py: number, w: number, t: number,
  t0 = 0, dur = 0.7, color = T.GOLD, h = 10) {
  const p = ease(seg(t, t0, dur), co);
  if (p <= 0) return;
  x.save();
  rr(x, px, py, Math.max(w * p, 4), h, h / 2);
  x.fillStyle = color; x.fill();
  x.restore();
}

/** Indonesian thousand separators: 13.800.000.000 */
export function fmtID(n: number): string {
  const s = Math.max(0, Math.round(n)).toString();
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** big centered tabular counter (fixed digit advance) */
export function counter(x: Ctx, cx: number, cy: number, value: number, font: string,
  color: string, t: number, t0: number, dur: number, prefix = '', suffix = '') {
  const from = 0;
  const v = Math.round(lerp(from, value, ease(seg(t, t0, dur), cio)));
  x.save();
  x.font = font; x.textBaseline = 'middle'; x.fillStyle = color;
  const str = prefix + fmtID(v) + suffix;
  // tabular advance from widest glyph set (digits)
  const digits = str.replace(/\./g, '');
  const adv = Math.max(...digits.split('').map(d => x.measureText(d).width));
  let w = 0;
  for (const ch of str) w += (/\d/.test(ch) ? adv : x.measureText(ch).width);
  let px = cx - w / 2;
  for (const ch of str) {
    x.fillText(ch, px, cy);
    px += (/\d/.test(ch) ? adv : x.measureText(ch).width);
  }
  x.restore();
}

/* ---------------- starfield (persistent background) ---------------- */
export interface Star { x: number; y: number; r: number; a: number; ph: number; sp: number; gold: boolean; }

export function makeStars(seed: number, count: number, rMax: number, aMax: number, goldFrac = 0.08): Star[] {
  const r = rng(seed);
  const out: Star[] = [];
  for (let i = 0; i < count; i++) {
    out.push({
      x: r() * T.W, y: r() * T.H, r: 0.5 + r() * rMax, a: 0.12 + r() * aMax,
      ph: r() * Math.PI * 2, sp: 0.4 + r() * 1.2, gold: r() < goldFrac,
    });
  }
  return out;
}

/** drift: horizontal wrap drift + gentle twinkle */
export function drawStars(x: Ctx, stars: Star[], t: number, drift: number, alphaMul = 1) {
  x.save();
  for (const s of stars) {
    const px = ((s.x + drift) % T.W + T.W) % T.W;
    const tw = 0.72 + 0.28 * Math.sin(s.ph + t * s.sp);
    x.globalAlpha = Math.min(1, s.a * tw * alphaMul);
    x.fillStyle = s.gold ? '#E9B44C' : '#D6E2F4';
    x.beginPath(); x.arc(px, s.y, s.r, 0, Math.PI * 2); x.fill();
  }
  x.restore();
}

/* ---------------- chrome ---------------- */
export function watermark(x: Ctx, alpha = 1) {
  x.save();
  x.font = F(600, 34, 'Inter');
  x.textBaseline = 'alphabetic';
  x.fillStyle = T.WM;
  x.globalAlpha = alpha;
  const label = '@Anakteladan28';
  x.fillText(label, T.W - T.MX - x.measureText(label).width, 128);
  x.restore();
}

export function vignette(x: Ctx) {
  const v = x.createRadialGradient(T.W / 2, T.H / 2, 640, T.W / 2, T.H / 2, 1500);
  v.addColorStop(0, 'rgba(4,8,16,0)');
  v.addColorStop(1, 'rgba(4,8,16,0.5)');
  x.fillStyle = v; x.fillRect(0, 0, T.W, T.H);
}

export function grain(x: Ctx, frameSeed: number, alpha = 0.038, n = 800) {
  const r = rng(frameSeed * 2654435761 % 4294967296);
  x.save();
  for (let i = 0; i < n; i++) {
    x.fillStyle = `rgba(255,255,255,${(r() * alpha).toFixed(3)})`;
    x.fillRect(r() * T.W, r() * T.H, 2, 2);
  }
  x.restore();
}

/** deep-space base gradient + faint nebula washes; deterministic per scene */
export function spaceBase(x: Ctx, t: number, seed = 11) {
  x.fillStyle = T.BG; x.fillRect(0, 0, T.W, T.H);
  const g = x.createRadialGradient(540, 760, 90, 540, 960, 1300);
  g.addColorStop(0, 'rgba(24,36,64,0.9)');
  g.addColorStop(1, 'rgba(11,18,32,0)');
  x.fillStyle = g; x.fillRect(0, 0, T.W, T.H);
  // slow drifting nebula blobs
  const r = rng(seed);
  x.save();
  for (let i = 0; i < 5; i++) {
    const bx = r() * T.W, by = 200 + r() * 1400, br = 260 + r() * 420;
    const drift = Math.sin(t * 0.06 + i * 2.1) * 24;
    const gg = x.createRadialGradient(bx + drift, by, 10, bx + drift, by, br);
    const blue = i % 2 === 0;
    gg.addColorStop(0, blue ? 'rgba(40,60,96,0.20)' : 'rgba(70,56,34,0.14)');
    gg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gg;
    x.beginPath(); x.arc(bx + drift, by, br, 0, Math.PI * 2); x.fill();
  }
  x.restore();
}

// ---------------------------------------------------------------------------
// art.tsx — detailed 2D editorial illustrations (procedural vector, no images)
// ---------------------------------------------------------------------------
/** @jsx h */
/** @jsxFrag Fragment */
import { h, Fragment, Rect, Circle, Ellipse, Line, Text, Path, Raw, Group, lin, rad, type Op } from '../engine/op';
import {
  W,
  H,
  TAU,
  clamp,
  lerp,
  inv,
  reveal,
  easeOutCubic,
  easeOutBack,
  easeInOutCubic,
  rnd,
  hash,
  blobPath,
  roundRectPath,
  rgb,
  hex,
  mix,
} from '../engine/util';
import { PAL, TYPE, MARGIN, BRAND } from '../content';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

// ------------------------------------------------------------------ helpers --
export function panel(b: Box, stops: [number, string][], r = 34): Op {
  return Rect({
    x: b.x,
    y: b.y,
    w: b.w,
    h: b.h,
    r,
    fill: lin(stops, 0, b.y, 0, b.y + b.h),
    shadow: true,
    shadowColor: 'rgba(40,30,15,0.20)',
    shadowBlur: 40,
    shadowY: 22,
  });
}

function chip(
  x: number,
  y: number,
  text: string,
  opts: any = {},
): Op {
  const size = opts.size ?? 30;
  const fill = opts.fill ?? PAL.ink;
  const bg = opts.bg ?? PAL.card;
  const padX = opts.padX ?? 22;
  const padY = opts.padY ?? 12;
  const w = opts.w ?? text.length * size * 0.62 + padX * 2;
  const h = size + padY * 2;
  return Group({
    x,
    y,
    children: [
      Rect({ x: 0, y: 0, w, h, r: h / 2, fill: bg, stroke: opts.stroke, sw: opts.stroke ? 2 : 0 }),
      Text({ x: w / 2, y: h / 2 + size * 0.35, text, family: opts.family ?? 'Space500', size, weight: 500, fill, align: 'center', ls: opts.ls ?? 3 }),
    ],
  });
}

function arrowHead(ctx: any, x: number, y: number, ang: number, s: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-s, -s * 0.55);
  ctx.lineTo(-s, s * 0.55);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function arrow(ctx: any, x1: number, y1: number, x2: number, y2: number, color: string, sw = 6, head = 20) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = color;
  ctx.lineWidth = sw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  arrowHead(ctx, x2, y2, ang, head, color);
}

/** dashed leader line with a dot at the anchor */
function leader(ctx: any, x1: number, y1: number, x2: number, y2: number, color: string, sw = 3) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = sw;
  ctx.setLineDash([2, 12]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(x1, y1, sw * 2.4, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function dots(ctx: any, pts: [number, number][], r: number, color: string, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (const [x, y] of pts) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function ring(ctx: any, x: number, y: number, r: number, color: string, sw: number, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = sw;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

// ================================================================== SEA ======
export function SeaArt(t: number, b: Box): Op[] {
  const surf = b.y + b.h * 0.2;
  const phase = t * 0.9;
  const wave = (x: number, amp: number, k: number, ph: number) =>
    Math.sin(x * k + ph) * amp + Math.sin(x * k * 2.3 + ph * 1.7) * amp * 0.35;

  // wavy surface path
  let surfD = `M ${b.x} ${surf}`;
  for (let i = 0; i <= 24; i++) {
    const x = b.x + (i / 24) * b.w;
    surfD += ` L ${x} ${surf + wave(x - b.x, 9, 0.012, phase)}`;
  }
  surfD += ` L ${b.x + b.w} ${b.y + b.h} L ${b.x} ${b.y + b.h} Z`;

  // interface line (two waters meeting)
  const ix = b.x + b.w * 0.52;
  let ifD = `M ${ix} ${surf}`;
  for (let i = 1; i <= 20; i++) {
    const y = surf + (i / 20) * (b.y + b.h - surf);
    const wob = Math.sin(y * 0.014 + t * 0.7) * 16 + Math.sin(y * 0.03 - t * 0.4) * 7;
    ifD += ` L ${ix + wob} ${y}`;
  }

  // particles
  const rr = rnd(11);
  const fresh: [number, number, number][] = [];
  const salt: [number, number, number][] = [];
  for (let i = 0; i < 90; i++) {
    const px = rr() * b.w;
    const py = rr() * (b.y + b.h - surf - 20) + surf + 12;
    const depth = (py - surf) / (b.y + b.h - surf);
    const drift = Math.sin(t * 0.5 + i) * 8;
    if (px < b.w * 0.5) fresh.push([b.x + px + drift, py, 1.4 + depth * 2.6]);
    else salt.push([b.x + px + drift, py, 1.4 + depth * 2.6]);
  }

  // ship
  const shipX = b.x + b.w * 0.24;
  const shipY = surf + wave(shipX - b.x, 9, 0.012, phase) - 6 + Math.sin(t * 1.1) * 3;

  return [
    panel(b, [[0, '#FBF7EE'], [0.24, '#E9F0EC'], [0.26, '#9FC0BE'], [1, '#12333A']]),
    // clip everything inside the panel
    Group({
      clip: true,
      clipX: b.x,
      clipY: b.y,
      clipW: b.w,
      clipH: b.h,
      clipR: 34,
      children: [
        // sky wash
        Rect({ x: b.x, y: b.y, w: b.w, h: b.h * 0.24, fill: lin([[0, '#F7F1E4'], [1, '#DCE8E6']], 0, b.y, 0, b.y + b.h * 0.24) }),
        // sun
        Circle({ x: b.x + b.w * 0.8, y: b.y + b.h * 0.11, r: 46, fill: rgb(hex('#E4B95C'), 0.9) }),
        Circle({ x: b.x + b.w * 0.8, y: b.y + b.h * 0.11, r: 70, fill: rgb(hex('#E4B95C'), 0.22) }),
        // distant clouds
        Raw({
          draw: (ctx) => {
            ctx.save();
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = '#FFFFFF';
            for (let i = 0; i < 3; i++) {
              const cx = b.x + b.w * (0.12 + i * 0.28) + Math.sin(t * 0.12 + i) * 14;
              const cy = b.y + b.h * (0.07 + (i % 2) * 0.05);
              blobPath(ctx, cx, cy, 42, 0.12, i * 3.1, 0.55);
              ctx.fill();
            }
            ctx.restore();
          },
        }),
        // sea body
        Path({ d: surfD, fill: lin([[0, '#7FB3B2'], [0.45, '#3C7C7E'], [1, '#103037']], 0, surf, 0, b.y + b.h) }),
        // light rays
        Raw({
          draw: (ctx) => {
            ctx.save();
            ctx.globalAlpha = 0.1;
            ctx.fillStyle = '#EAF6F2';
            for (let i = 0; i < 5; i++) {
              const bx = b.x + b.w * (0.08 + i * 0.19) + Math.sin(t * 0.3 + i) * 20;
              ctx.beginPath();
              ctx.moveTo(bx, surf);
              ctx.lineTo(bx + 60, surf);
              ctx.lineTo(bx + 150, b.y + b.h);
              ctx.lineTo(bx + 40, b.y + b.h);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          },
        }),
        // salinity particles
        Raw({
          draw: (ctx) => {
            dots(ctx, fresh.map(([x, y, r]) => [x, y] as [number, number]), 1, 'rgba(255,255,255,0.55)');
            for (const [x, y, r] of fresh) {
              ctx.save();
              ctx.globalAlpha = 0.55;
              ctx.fillStyle = '#EAF6F2';
              ctx.beginPath();
              ctx.arc(x, y, r, 0, TAU);
              ctx.fill();
              ctx.restore();
            }
            for (const [x, y, r] of salt) {
              ctx.save();
              ctx.globalAlpha = 0.5;
              ctx.fillStyle = '#0B2A30';
              ctx.beginPath();
              ctx.arc(x, y, r, 0, TAU);
              ctx.fill();
              ctx.restore();
            }
          },
        }),
        // fish
        Raw({
          draw: (ctx) => {
            ctx.save();
            ctx.fillStyle = 'rgba(255,255,255,0.75)';
            for (let i = 0; i < 4; i++) {
              const fx = b.x + b.w * (0.12 + i * 0.2) + Math.sin(t * 0.7 + i * 2) * 22;
              const fy = surf + 70 + i * 46 + Math.cos(t * 0.9 + i) * 8;
              const s = 12 + (i % 3) * 4;
              ctx.beginPath();
              ctx.ellipse(fx, fy, s, s * 0.42, 0, 0, TAU);
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(fx - s, fy);
              ctx.lineTo(fx - s - s * 0.7, fy - s * 0.5);
              ctx.lineTo(fx - s - s * 0.7, fy + s * 0.5);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          },
        }),
        // interface highlight
        Path({ d: ifD, stroke: PAL.accent, sw: 7, close: false, lineCap: 'round' }),
        Raw({
          draw: (ctx) => {
            ctx.save();
            ctx.globalAlpha = 0.28;
            arrow(ctx, ix + 6, surf + 60, ix + 6, surf + 300, '#F3ECDF', 5, 16);
            ctx.restore();
          },
        }),
        // surface line
        Raw({
          draw: (ctx) => {
            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.65)';
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (let i = 0; i <= 24; i++) {
              const x = b.x + (i / 24) * b.w;
              const y = surf + wave(x - b.x, 9, 0.012, phase);
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.restore();
          },
        }),
        // ship
        Raw({
          draw: (ctx) => {
            ctx.save();
            ctx.translate(shipX, shipY);
            ctx.rotate(Math.sin(t * 0.9) * 0.03);
            ctx.fillStyle = PAL.ink;
            ctx.beginPath();
            ctx.moveTo(-90, 0);
            ctx.lineTo(90, 0);
            ctx.lineTo(62, 34);
            ctx.lineTo(-62, 34);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = PAL.card;
            ctx.fillRect(-70, -12, 140, 12);
            ctx.beginPath();
            ctx.moveTo(0, -12);
            ctx.lineTo(0, -110);
            ctx.strokeStyle = PAL.ink;
            ctx.lineWidth = 6;
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(2, -106);
            ctx.lineTo(62, -18);
            ctx.lineTo(2, -18);
            ctx.closePath();
            ctx.fillStyle = PAL.accent;
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-2, -96);
            ctx.lineTo(-52, -18);
            ctx.lineTo(-2, -18);
            ctx.closePath();
            ctx.fillStyle = PAL.card;
            ctx.fill();
            ctx.restore();
          },
        }),
        // depth scale
        Raw({
          draw: (ctx) => {
            const sx = b.x + 42;
            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(sx, surf + 8);
            ctx.lineTo(sx, b.y + b.h - 18);
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.72)';
            ctx.font = '500 26px Space500';
            ctx.textAlign = 'left';
            const marks = [0, 200, 400];
            for (let i = 0; i < marks.length; i++) {
              const yy = surf + 8 + (i / (marks.length - 1)) * (b.y + b.h - 26 - surf);
              ctx.beginPath();
              ctx.moveTo(sx, yy);
              ctx.lineTo(sx + 16, yy);
              ctx.stroke();
              ctx.fillText(`${marks[i]}m`, sx + 26, yy + 9);
            }
            ctx.restore();
          },
        }),
        // label
        Raw({
          draw: (ctx) => {
            const lx = b.x + b.w - 36;
            const ly = surf + 190;
            ctx.save();
            ctx.fillStyle = PAL.ink;
            ctx.font = '500 30px Space500';
            const labelWidth = ctx.measureText('G A R I S   P E M I S A H').width;
            leader(ctx, ix + 8, surf + 150, lx - labelWidth - 18, ly - 12, PAL.accent, 3);
            ctx.textAlign = 'right';
            ctx.fillText('G A R I S   P E M I S A H', lx, ly);
            ctx.fillStyle = PAL.accent;
            ctx.font = '600 34px Archivo700';
            ctx.fillText('b a r o z h a k', lx, ly + 42);
            ctx.restore();
          },
        }),
      ],
    }),
  ];
}

// ================================================================ EMBRYO =====
export function EmbryoArt(t: number, b: Box): Op[] {
  const stages = [
    { name: 'NUTF', sub: 'sel', icon: 'cell' },
    { name: 'ALAQ', sub: 'gumpal darah', icon: 'drop' },
    { name: 'MUDG', sub: 'gumpal daging', icon: 'lump' },
    { name: 'TULANG + OTOT', sub: 'balutan', icon: 'bone' },
  ];
  const cols = 2;
  const rows = 2;
  const pad = 26;
  const cw = (b.w - pad * (cols + 1)) / cols;
  const ch = (b.h - pad * (rows + 1)) / rows;
  const cells: Op[] = [];
  for (let i = 0; i < 4; i++) {
    const cx = b.x + pad + (i % cols) * (cw + pad);
    const cy = b.y + pad + Math.floor(i / cols) * (ch + pad);
    const p = reveal(t, 0.15 + i * 0.16, 0.55, easeOutBack);
    cells.push(
      Group({
        x: cx + cw / 2,
        y: cy + ch / 2,
        scale: lerp(0.7, 1, p),
        opacity: p,
        children: [
          Group({
            x: -cw / 2,
            y: -ch / 2,
            children: [
              Rect({ x: 0, y: 0, w: cw, h: ch, r: 26, fill: PAL.card, stroke: PAL.line, sw: 2 }),
              Raw({ draw: (ctx) => drawStageIcon(ctx, stages[i].icon, cw, ch, t, i) }),
              Text({ x: 28, y: ch - 62, text: stages[i].name, family: 'Archivo800', size: 40, weight: 800, fill: PAL.ink }),
              Text({ x: 28, y: ch - 24, text: stages[i].sub, family: 'Inter500', size: 27, weight: 500, fill: PAL.inkSoft }),
            ],
          }),
        ],
      }),
    );
  }

  // connecting path
  const pathD =
    `M ${b.x + pad + cw / 2} ${b.y + pad + ch / 2} ` +
    `C ${b.x + pad + cw * 1.5} ${b.y + pad + ch * 0.2}, ${b.x + pad + cw * 1.5} ${b.y + pad + ch * 0.8}, ${b.x + pad + cw + pad + cw / 2} ${b.y + pad + ch / 2} ` +
    `C ${b.x + pad + cw * 1.6} ${b.y + pad + ch * 1.5}, ${b.x + pad + cw * 0.5} ${b.y + pad + ch * 1.2}, ${b.x + pad + cw / 2} ${b.y + pad + ch + pad + ch / 2} ` +
    `C ${b.x + pad + cw * 0.5} ${b.y + pad + ch * 1.8}, ${b.x + pad + cw * 1.5} ${b.y + pad + ch * 1.8}, ${b.x + pad + cw + pad + cw / 2} ${b.y + pad + ch + pad + ch / 2}`;

  return [
    panel(b, [[0, '#FBF1EA'], [1, '#EFD9CE']]),
    Group({
      clip: true,
      clipX: b.x,
      clipY: b.y,
      clipW: b.w,
      clipH: b.h,
      clipR: 34,
      children: [
        Path({ d: pathD, stroke: rgb(hex(PAL.accent), 0.5), sw: 5, close: false, dash: [2, 14], lineCap: 'round' }),
        ...cells,
        // DNA helix accent
        Raw({
          draw: (ctx) => {
            ctx.save();
            ctx.translate(b.x + b.w - 74, b.y + 74);
            ctx.globalAlpha = 0.5;
            ctx.strokeStyle = PAL.accent;
            ctx.lineWidth = 5;
            for (let k = 0; k < 2; k++) {
              ctx.beginPath();
              for (let i = 0; i <= 40; i++) {
                const yy = -52 + (i / 40) * 104;
                const xx = Math.sin(i * 0.42 + t * 1.2 + k * Math.PI) * 34;
                if (i === 0) ctx.moveTo(xx, yy);
                else ctx.lineTo(xx, yy);
              }
              ctx.stroke();
            }
            ctx.restore();
          },
        }),
        Text({ x: b.x + 30, y: b.y + 44, text: 'TAHAPAN', family: 'Space500', size: 26, weight: 500, fill: PAL.inkSoft, ls: 6 }),
      ],
    }),
  ];
}

function drawStageIcon(ctx: any, kind: string, cw: number, ch: number, t: number, i: number) {
  const cx = cw / 2;
  const cy = ch / 2 - 16;
  ctx.save();
  if (kind === 'cell') {
    const rr = 62 + Math.sin(t * 1.4) * 3;
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, rr);
    g.addColorStop(0, '#F6E3CE');
    g.addColorStop(1, '#D98A4E');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#8C4A1F';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#7A3416';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 3;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU + t * 0.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (rr + 6), cy + Math.sin(a) * (rr + 6));
      ctx.lineTo(cx + Math.cos(a) * (rr + 20), cy + Math.sin(a) * (rr + 20));
      ctx.stroke();
    }
  } else if (kind === 'drop') {
    ctx.fillStyle = '#B4452F';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 26, 78, 52, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy + 8);
    ctx.bezierCurveTo(cx - 26, cy + 74, cx + 26, cy + 74, cx + 30, cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx - 26, cy - 40, 20, 12, -0.6, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#7A2A1C';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 60, cy - 70);
    ctx.quadraticCurveTo(cx, cy - 92, cx + 60, cy - 70);
    ctx.stroke();
  } else if (kind === 'lump') {
    blobPath(ctx, cx, cy, 66, 0.16, i * 2.3, 0.9);
    ctx.fillStyle = '#C4664A';
    ctx.fill();
    ctx.strokeStyle = '#7A2A1C';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(122,42,28,0.55)';
    const rr2 = rnd(40 + i);
    for (let k = 0; k < 12; k++) {
      ctx.beginPath();
      ctx.arc(cx + (rr2() - 0.5) * 100, cy + (rr2() - 0.5) * 78, 5 + rr2() * 8, 0, TAU);
      ctx.fill();
    }
  } else {
    // bone + muscle
    ctx.strokeStyle = '#EFE6D4';
    ctx.lineWidth = 26;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 56, cy - 40);
    ctx.lineTo(cx + 56, cy + 40);
    ctx.stroke();
    ctx.fillStyle = '#EFE6D4';
    for (const [ox, oy, r] of [
      [-72, -56, 24],
      [-40, -24, 24],
      [72, 56, 24],
      [40, 24, 24],
    ] as [number, number, number][]) {
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, r, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = '#8C4A1F';
    ctx.lineWidth = 4;
    for (const [ox, oy, r] of [
      [-72, -56, 24],
      [-40, -24, 24],
      [72, 56, 24],
      [40, 24, 24],
    ] as [number, number, number][]) {
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, r, 0, TAU);
      ctx.stroke();
    }
    // muscle wrap
    ctx.strokeStyle = '#B4452F';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(cx - 46, cy - 20);
    ctx.quadraticCurveTo(cx, cy + 22, cx + 46, cy + 20 + Math.sin(t * 1.2) * 3);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================== MOUNTAIN =====
export function MountainArt(t: number, b: Box): Op[] {
  const ground = b.y + b.h * 0.34;
  const peakY = b.y + b.h * 0.1;
  const rootBottom = b.y + b.h - 40;
  const cx = b.x + b.w * 0.5;
  const half = b.w * 0.36;

  // strata
  const strata: Op[] = [];
  const bands = [0.42, 0.62, 0.82];
  for (let i = 0; i < bands.length; i++) {
    const y = ground + (bands[i] - 0.34) * b.h * 0.9;
    let d = `M ${b.x} ${y}`;
    for (let k = 0; k <= 20; k++) {
      const x = b.x + (k / 20) * b.w;
      d += ` L ${x} ${y + Math.sin(x * 0.01 + i * 2 + t * 0.15) * 10}`;
    }
    d += ` L ${b.x + b.w} ${b.y + b.h} L ${b.x} ${b.y + b.h} Z`;
    strata.push(Path({ d, fill: rgb(mix(hex('#C9A875'), hex('#8A6A3E'), i / (bands.length - 1)), 0.5) }));
  }

  // mountain silhouette
  const mtn = `M ${cx - half} ${ground} L ${cx - half * 0.42} ${ground - (ground - peakY) * 0.62} L ${cx - half * 0.16} ${peakY + 30} L ${cx} ${peakY} L ${cx + half * 0.2} ${peakY + 58} L ${cx + half * 0.55} ${ground - (ground - peakY) * 0.55} L ${cx + half} ${ground} Z`;

  // root
  const root = `M ${cx - half * 0.34} ${ground} C ${cx - half * 0.5} ${ground + 90}, ${cx - half * 0.3} ${rootBottom - 90}, ${cx} ${rootBottom} C ${cx + half * 0.3} ${rootBottom - 90}, ${cx + half * 0.5} ${ground + 90}, ${cx + half * 0.34} ${ground} Z`;

  const rootGrow = reveal(t, 0.25, 0.9, easeInOutCubic);
  const rootH = lerp(0, 1, rootGrow);

  return [
    panel(b, [[0, '#F7F2E6'], [0.34, '#E7E4CF'], [0.36, '#C9B283'], [1, '#6E5732']]),
    Group({
      clip: true,
      clipX: b.x,
      clipY: b.y,
      clipW: b.w,
      clipH: b.h,
      clipR: 34,
      children: [
        // sky
        Rect({ x: b.x, y: b.y, w: b.w, h: ground - b.y, fill: lin([[0, '#F7F2E6'], [1, '#E3E7DA']], 0, b.y, 0, ground) }),
        Circle({ x: b.x + b.w * 0.16, y: b.y + b.h * 0.12, r: 40, fill: rgb(hex('#E4B95C'), 0.85) }),
        // ground band
        Rect({ x: b.x, y: ground, w: b.w, h: b.y + b.h - ground, fill: lin([[0, '#C9B283'], [1, '#6E5732']], 0, ground, 0, b.y + b.h) }),
        ...strata,
        // mountain body
        Path({ d: mtn, fill: lin([[0, '#7A6A48'], [1, '#3E3524']], 0, peakY, 0, ground) }),
        // snow caps
        Path({
          d: `M ${cx - half * 0.2} ${peakY + 58} L ${cx} ${peakY} L ${cx + half * 0.2} ${peakY + 58} L ${cx + half * 0.08} ${peakY + 74} L ${cx - half * 0.02} ${peakY + 58} L ${cx - half * 0.1} ${peakY + 76} Z`,
          fill: '#F6F2E6',
        }),
        // ridges
        Path({ d: `M ${cx - half * 0.42} ${ground - (ground - peakY) * 0.62} L ${cx - half * 0.2} ${peakY + 58}`, stroke: 'rgba(255,255,255,0.35)', sw: 5, close: false }),
        Path({ d: `M ${cx + half * 0.2} ${peakY + 58} L ${cx + half * 0.55} ${ground - (ground - peakY) * 0.55}`, stroke: 'rgba(0,0,0,0.25)', sw: 5, close: false }),
        // root (clipped by growth)
        Group({
          clip: true,
          clipX: b.x,
          clipY: lerp(ground - 6, ground, 1),
          clipW: b.w,
          clipH: rootH * (rootBottom - ground + 6),
          children: [
            Path({ d: root, fill: lin([[0, '#5A4A2C'], [1, '#2E2416']], 0, ground, 0, rootBottom) }),
            Path({ d: `M ${cx - half * 0.34} ${ground} C ${cx - half * 0.5} ${ground + 90}, ${cx - half * 0.3} ${rootBottom - 90}, ${cx} ${rootBottom}`, stroke: 'rgba(255,255,255,0.25)', sw: 4, close: false }),
          ],
        }),
        // isostasy arrows
        Raw({
          draw: (ctx) => {
            const pulse = 0.6 + Math.sin(t * 2) * 0.25;
            ctx.save();
            ctx.globalAlpha = pulse;
            arrow(ctx, cx - half * 0.72, ground + 26, cx - half * 0.72, ground + 120, '#F3ECDF', 7, 24);
            arrow(ctx, cx + half * 0.72, ground + 26, cx + half * 0.72, ground + 120, '#F3ECDF', 7, 24);
            arrow(ctx, cx - half * 0.5, ground + 150, cx - half * 0.5, ground + 70, '#B45A28', 6, 20);
            arrow(ctx, cx + half * 0.5, ground + 150, cx + half * 0.5, ground + 70, '#B45A28', 6, 20);
            ctx.restore();
          },
        }),
        // tree + house for scale
        Raw({
          draw: (ctx) => {
            ctx.save();
            ctx.translate(cx - half * 0.78, ground - 2);
            ctx.fillStyle = '#3E5A2E';
            ctx.beginPath();
            ctx.moveTo(0, -70);
            ctx.lineTo(26, -16);
            ctx.lineTo(-26, -16);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#6B4A2A';
            ctx.fillRect(-5, -16, 10, 18);
            ctx.restore();
          },
        }),
        // depth scale
        Raw({
          draw: (ctx) => {
            const sx = b.x + 44;
            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.6)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(sx, ground + 6);
            ctx.lineTo(sx, b.y + b.h - 20);
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            ctx.font = '500 26px Space500';
            ctx.textAlign = 'left';
            const marks = [0, 20, 70];
            for (let i = 0; i < marks.length; i++) {
              const yy = ground + 6 + (i / (marks.length - 1)) * (b.y + b.h - 26 - ground);
              ctx.beginPath();
              ctx.moveTo(sx, yy);
              ctx.lineTo(sx + 16, yy);
              ctx.stroke();
              ctx.fillText(`${marks[i]} km`, sx + 26, yy + 9);
            }
            ctx.restore();
          },
        }),
        // label
        Raw({
          draw: (ctx) => {
            const lx = b.x + b.w - 36;
            const ly = ground + 120;
            ctx.save();
            ctx.fillStyle = '#F3ECDF';
            ctx.font = '500 28px Space500';
            const labelWidth = ctx.measureText('A K A R   G U N U N G').width;
            leader(ctx, cx + half * 0.2, ground + 100, lx - labelWidth - 18, ly - 16, '#F3ECDF', 3);
            ctx.textAlign = 'right';
            ctx.fillText('A K A R   G U N U N G', lx, ly);
            ctx.fillStyle = '#E4B95C';
            ctx.font = '700 34px Archivo700';
            ctx.fillText('i s o s t a s i', lx, ly + 42);
            ctx.restore();
          },
        }),
      ],
    }),
  ];
}

// ================================================================= CLOUD =====
export function CloudArt(t: number, b: Box): Op[] {
  const base = b.y + b.h * 0.62;
  const cx = b.x + b.w * 0.5;
  const R = b.w * 0.2;

  const puffs: [number, number, number][] = [
    [0, 0, 1.0],
    [-1.05, 0.22, 0.72],
    [1.05, 0.2, 0.74],
    [-0.6, -0.62, 0.66],
    [0.62, -0.58, 0.68],
    [0, -1.18, 0.6],
    [-0.28, -1.7, 0.42],
    [0.3, -1.62, 0.44],
  ];

  // rain drops
  const rr = rnd(99);
  const drops: { x: number; y: number; len: number; sp: number }[] = [];
  for (let i = 0; i < 70; i++) {
    drops.push({
      x: cx + (rr() - 0.5) * R * 2.2,
      y: rr() * b.h * 0.3,
      len: 18 + rr() * 26,
      sp: 0.6 + rr() * 0.9,
    });
  }

  return [
    panel(b, [[0, '#EEF2F5'], [0.62, '#D5DEE6'], [1, '#9FB0BE']]),
    Group({
      clip: true,
      clipX: b.x,
      clipY: b.y,
      clipW: b.w,
      clipH: b.h,
      clipR: 34,
      children: [
        Rect({ x: b.x, y: b.y, w: b.w, h: b.h, fill: lin([[0, '#F2F5F7'], [1, '#C6D2DC']], 0, b.y, 0, b.y + b.h) }),
        // sun behind
        Circle({ x: b.x + b.w * 0.14, y: b.y + b.h * 0.16, r: 44, fill: rgb(hex('#E4B95C'), 0.5) }),
        // updraft arrows
        Raw({
          draw: (ctx) => {
            ctx.save();
            for (let i = 0; i < 3; i++) {
              const ax = cx - R * 1.5 + i * 34;
              const off = ((t * 40 + i * 60) % 160);
              ctx.globalAlpha = 0.5;
              arrow(ctx, ax, base - 20 - off, ax, base - 90 - off, '#7E97A8', 5, 16);
            }
            for (let i = 0; i < 3; i++) {
              const ax = cx + R * 1.5 - i * 34;
              const off = ((t * 40 + i * 60 + 40) % 160);
              ctx.globalAlpha = 0.5;
              arrow(ctx, ax, base - 20 - off, ax, base - 90 - off, '#7E97A8', 5, 16);
            }
            ctx.restore();
          },
        }),
        // cloud puffs
        Raw({
          draw: (ctx) => {
            const breathe = 1 + Math.sin(t * 0.8) * 0.012;
            ctx.save();
            ctx.translate(cx, base - R * 1.05);
            ctx.scale(breathe, breathe);
            for (const [ox, oy, or_] of puffs) {
              const g = ctx.createRadialGradient(ox * R * 0.5, oy * R * 0.5 - 20, 10, ox * R, oy * R, or_ * R * 1.15);
              g.addColorStop(0, '#FFFFFF');
              g.addColorStop(0.7, '#E6ECF1');
              g.addColorStop(1, '#B9C6D2');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(ox * R, oy * R, or_ * R, 0, TAU);
              ctx.fill();
            }
            // flat base
            ctx.fillStyle = '#A9B8C6';
            ctx.beginPath();
            ctx.ellipse(0, R * 0.32, R * 1.7, R * 0.42, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.ellipse(-R * 0.2, R * 0.2, R * 1.5, R * 0.36, 0, 0, TAU);
            ctx.fill();
            ctx.restore();
          },
        }),
        // rain
        Raw({
          draw: (ctx) => {
            ctx.save();
            ctx.strokeStyle = 'rgba(40,70,95,0.55)';
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            for (const d of drops) {
              const yy = base + ((d.y + t * 260 * d.sp) % (b.h * 0.34));
              ctx.globalAlpha = 0.35 + 0.4 * (d.sp - 0.6);
              ctx.beginPath();
              ctx.moveTo(d.x, yy);
              ctx.lineTo(d.x - 6, yy + d.len);
              ctx.stroke();
            }
            ctx.restore();
          },
        }),
        // ground
        Raw({
          draw: (ctx) => {
            ctx.save();
            ctx.fillStyle = '#8FA08A';
            ctx.beginPath();
            ctx.ellipse(cx, b.y + b.h - 26, b.w * 0.46, 34, 0, 0, TAU);
            ctx.fill();
            ctx.restore();
          },
        }),
        // weight chip
        Raw({
          draw: (ctx) => {
            const p = reveal(t, 0.5, 0.5, easeOutBack);
            ctx.save();
            ctx.translate(cx + R * 1.5, base - R * 1.5);
            ctx.scale(p, p);
            ctx.fillStyle = PAL.ink;
            roundRectPath(ctx, -150, -46, 300, 92, 46);
            ctx.fill();
            ctx.fillStyle = '#F3ECDF';
            ctx.font = '800 42px Archivo800';
            ctx.textAlign = 'center';
            ctx.fillText('± 500.000 ton', 0, -2);
            ctx.font = '500 26px Space500';
            ctx.fillStyle = '#E4B95C';
            ctx.fillText('≈ 200 G A J A H', 0, 32);
            ctx.restore();
          },
        }),
        // label
        Raw({
          draw: (ctx) => {
            const lx = b.x + 40;
            const ly = b.y + 74;
            ctx.save();
            ctx.fillStyle = PAL.ink;
            ctx.font = '500 28px Space500';
            ctx.textAlign = 'left';
            ctx.fillText('A W A N   B A D A I', lx, ly);
            ctx.fillStyle = PAL.accent;
            ctx.font = '700 34px Archivo700';
            ctx.fillText('c u m u l o n i m b u s', lx, ly + 42);
            ctx.restore();
          },
        }),
      ],
    }),
  ];
}

// ================================================================= HOOK =====
export function HookArt(t: number, b: Box): Op[] {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h * 0.52;
  const R = Math.min(b.w, b.h) * 0.4;
  const items = [
    { label: 'MIKROSKOP', ok: false },
    { label: 'TELESKOP', ok: false },
    { label: 'SATELIT', ok: false },
  ];
  const chips: Op[] = [];
  for (let i = 0; i < items.length; i++) {
    const p = reveal(t, 0.9 + i * 0.35, 0.5, easeOutBack);
    const y = b.y + b.h * 0.72 + i * 74;
    chips.push(
      Group({
        x: b.x + b.w * 0.12,
        y,
        scale: p,
        opacity: p,
        children: [
          Rect({ x: 0, y: 0, w: b.w * 0.76, h: 58, r: 29, fill: PAL.card, stroke: PAL.line, sw: 2 }),
          Text({ x: 28, y: 40, text: items[i].label, family: 'Space500', size: 30, weight: 500, fill: PAL.inkSoft, ls: 4 }),
          Raw({
            draw: (ctx) => {
              ctx.save();
              ctx.strokeStyle = PAL.accent;
              ctx.lineWidth = 7;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(b.w * 0.76 - 96, 20);
              ctx.lineTo(b.w * 0.76 - 40, 40);
              ctx.stroke();
              ctx.restore();
            },
          }),
        ],
      }),
    );
  }
  return [
    // orbit ring
    Raw({
      draw: (ctx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.12);
        ctx.strokeStyle = rgb(hex(PAL.accent), 0.5);
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 18]);
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      },
    }),
    Raw({
      draw: (ctx) => {
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, R);
        g.addColorStop(0, '#FBF3E2');
        g.addColorStop(0.75, '#EFDFC0');
        g.addColorStop(1, '#E2CCA6');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = PAL.ink;
        ctx.lineWidth = 5;
        ctx.stroke();
        // cave silhouette
        ctx.save();
        ctx.fillStyle = '#2B2118';
        ctx.beginPath();
        ctx.moveTo(cx - R * 0.62, cy + R * 0.5);
        ctx.bezierCurveTo(cx - R * 0.7, cy - R * 0.2, cx - R * 0.2, cy - R * 0.55, cx, cy - R * 0.5);
        ctx.bezierCurveTo(cx + R * 0.25, cy - R * 0.45, cx + R * 0.7, cy - R * 0.15, cx + R * 0.62, cy + R * 0.5);
        ctx.closePath();
        ctx.fill();
        // light beam
        ctx.globalAlpha = 0.85;
        const bg = ctx.createLinearGradient(cx - 40, cy - R * 0.5, cx + 30, cy + R * 0.5);
        bg.addColorStop(0, '#F6D98A');
        bg.addColorStop(1, 'rgba(246,217,138,0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(cx - 30, cy - R * 0.5);
        ctx.lineTo(cx + 16, cy - R * 0.5);
        ctx.lineTo(cx + 90, cy + R * 0.5);
        ctx.lineTo(cx - 90, cy + R * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        // orbiting dots
        for (let i = 0; i < 6; i++) {
          const a = t * 0.5 + (i / 6) * TAU;
          ctx.fillStyle = i % 2 ? PAL.accent : PAL.ink;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 8, 0, TAU);
          ctx.fill();
        }
      },
    }),
    ...chips,
  ];
}

// ================================================================ INTRO =====
export function IntroArt(t: number, b: Box): Op[] {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h * 0.42;
  const R = Math.min(b.w * 0.5, b.h * 0.34);
  const nums = ['01', '02', '03', '04'];
  const items: Op[] = [];
  for (let i = 0; i < 4; i++) {
    const p = reveal(t, 0.2 + i * 0.28, 0.55, easeOutBack);
    const x = cx + (i - 1.5) * (R * 0.78);
    const hot = i === 3;
    items.push(
      Group({
        x,
        y: cy,
        scale: p * (hot ? 1 + Math.sin(t * 3) * 0.03 : 1),
        opacity: p,
        children: [
          Circle({
            x: 0,
            y: 0,
            r: R * 0.42,
            fill: hot ? PAL.accent : PAL.card,
            stroke: hot ? PAL.accent : PAL.line,
            sw: hot ? 0 : 2,
          }),
          Text({
            x: 0,
            y: R * 0.15,
            text: nums[i],
            family: 'Archivo800',
            size: R * 0.4,
            weight: 800,
            fill: hot ? PAL.card : PAL.ink,
            align: 'center',
          }),
        ],
      }),
    );
  }
  return [
    Raw({
      draw: (ctx) => {
        ctx.save();
        ctx.strokeStyle = rgb(hex(PAL.line), 0.9);
        ctx.lineWidth = 4;
        ctx.setLineDash([3, 12]);
        ctx.beginPath();
        ctx.moveTo(cx - R * 1.6, cy);
        ctx.lineTo(cx + R * 1.6, cy);
        ctx.stroke();
        ctx.restore();
      },
    }),
    ...items,
    Raw({
      draw: (ctx) => {
        const p = reveal(t, 1.0, 0.5, easeOutCubic);
        ctx.save();
        ctx.globalAlpha = p;
        ctx.translate(cx, b.y + b.h * 0.84);
        ctx.fillStyle = PAL.inkSoft;
        ctx.font = '500 30px Space500';
        ctx.textAlign = 'center';
        ctx.fillText('E M P A T   B E L A S   A B A D', 0, 0);
        ctx.fillStyle = PAL.accent;
        ctx.font = '900 130px Archivo900';
        ctx.fillText('0', 0, 118);
        ctx.fillStyle = PAL.ink;
        ctx.font = '500 32px Space500';
        ctx.fillText('I N S T R U M E N', 0, 168);
        ctx.restore();
      },
    }),
  ];
}

// ================================================================ OUTRO =====
export function OutroArt(t: number, b: Box): Op[] {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h * 0.42;
  const p = reveal(t, 0.15, 0.6, easeOutBack);
  return [
    Raw({
      draw: (ctx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(p, p);
        // big question mark ring
        ctx.strokeStyle = PAL.accent;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(b.w, b.h) * 0.3, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = PAL.ink;
        ctx.font = '900 260px Archivo900';
        ctx.textAlign = 'center';
        ctx.fillText('?', 0, 90);
        ctx.restore();
      },
    }),
    Group({
      x: cx,
      y: b.y + b.h * 0.8,
      scale: reveal(t, 0.55, 0.5, easeOutBack),
      opacity: reveal(t, 0.55, 0.5),
      children: [
        Raw({
          draw: (ctx) => {
            ctx.save();
            ctx.fillStyle = PAL.ink;
            const w = 560;
            const h = 108;
            roundRectPath(ctx, -w / 2, -h / 2, w, h, 54);
            ctx.fill();
            ctx.fillStyle = '#F3ECDF';
            ctx.font = '800 48px Archivo800';
            ctx.textAlign = 'center';
            ctx.fillText(BRAND, 0, 16);
            ctx.restore();
          },
        }),
      ],
    }),
  ];
}

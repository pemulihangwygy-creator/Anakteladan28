// ---------------------------------------------------------------------------
// op.ts — tiny declarative scene graph (JSX friendly) + canvas interpreter
// ---------------------------------------------------------------------------
import {
  W,
  H,
  clamp,
  lerp,
  rgb,
  hex,
  mix,
  fontCss,
  textWidth,
  wrapText,
  drawTracked,
  roundRectPath,
} from './util';

export type PV = number | string | boolean | PV[] | object | ((t: number) => any);

export interface Props {
  [k: string]: PV;
}

export interface Op {
  kind: string;
  props: Props;
  children?: Op[];
  draw?: (ctx: any, t: number) => void;
}

/** JSX factory — see tsconfig jsxFactory. */
export function h(type: (props: any) => Op, props: any): Op {
  return type(props || {});
}

export function Fragment(props: any): Op {
  return { kind: 'frag', props: {}, children: props.children || [] };
}

const R = (v: PV, t: number, d?: any): any => (typeof v === 'function' ? v(t) : v);

function num(v: PV | undefined, t: number, d = 0): number {
  const r = R(v as PV, t);
  return typeof r === 'number' ? r : d;
}
function str(v: PV | undefined, t: number, d = ''): string {
  const r = R(v as PV, t);
  return r == null ? d : String(r);
}
function bool(v: PV | undefined, t: number, d = false): boolean {
  const r = R(v as PV, t);
  return r == null ? d : Boolean(r);
}

// ------------------------------------------------------------------ nodes ---
export const Group = (p: any): Op => ({ kind: 'group', props: p, children: p.children });
export const Rect = (p: any): Op => ({ kind: 'rect', props: p });
export const Circle = (p: any): Op => ({ kind: 'circle', props: p });
export const Ellipse = (p: any): Op => ({ kind: 'ellipse', props: p });
export const Line = (p: any): Op => ({ kind: 'line', props: p });
export const Text = (p: any): Op => ({ kind: 'text', props: p });
export const Path = (p: any): Op => ({ kind: 'path', props: p });
export const Raw = (p: any): Op => ({ kind: 'raw', props: p, draw: p.draw });

// --------------------------------------------------------------- interpreter -
function applyAlpha(ctx: any, op: Op, t: number) {
  const o = num(op.props.opacity, t, 1);
  if (o !== 1) ctx.globalAlpha *= clamp(o, 0, 1);
}

export function drawOp(ctx: any, op: Op, t: number) {
  switch (op.kind) {
    case 'frag':
      for (const c of op.children || []) drawOp(ctx, c, t);
      return;

    case 'group': {
      ctx.save();
      const x = num(op.props.x, t, 0);
      const y = num(op.props.y, t, 0);
      const s = num(op.props.scale, t, 1);
      const sx = num(op.props.sx, t, s);
      const sy = num(op.props.sy, t, s);
      const rot = num(op.props.rotate, t, 0);
      const ox = num(op.props.ox, t, 0);
      const oy = num(op.props.oy, t, 0);
      if (x || y) ctx.translate(x, y);
      if (rot) {
        ctx.translate(ox, oy);
        ctx.rotate(rot);
        ctx.translate(-ox, -oy);
      }
      if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
      applyAlpha(ctx, op, t);
      if (op.props.clip) {
        ctx.beginPath();
        const cw = num(op.props.clipW, t, W);
        const ch = num(op.props.clipH, t, H);
        roundRectPath(ctx, num(op.props.clipX, t, 0), num(op.props.clipY, t, 0), cw, ch, num(op.props.clipR, t, 0));
        ctx.clip();
      }
      for (const c of op.children || []) drawOp(ctx, c, t);
      ctx.restore();
      return;
    }

    case 'rect': {
      ctx.save();
      applyAlpha(ctx, op, t);
      const x = num(op.props.x, t, 0);
      const y = num(op.props.y, t, 0);
      const w = num(op.props.w, t, 0);
      const h = num(op.props.h, t, 0);
      const r = num(op.props.r, t, 0);
      if (op.props.shadow) {
        ctx.shadowColor = str(op.props.shadowColor, t, 'rgba(0,0,0,0.25)');
        ctx.shadowBlur = num(op.props.shadowBlur, t, 24);
        ctx.shadowOffsetX = num(op.props.shadowX, t, 0);
        ctx.shadowOffsetY = num(op.props.shadowY, t, 12);
      }
      roundRectPath(ctx, x, y, w, h, r);
      const fill = op.props.fill;
      if (fill !== null && fill !== undefined && fill !== 'none') {
        ctx.fillStyle = gradient(ctx, fill, x, y, w, h) as any;
        ctx.fill();
      }
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      const stroke = op.props.stroke;
      if (stroke) {
        ctx.strokeStyle = stroke as any;
        ctx.lineWidth = num(op.props.sw, t, 2);
        ctx.lineCap = str(op.props.lineCap, t, 'round');
        if (op.props.dash) ctx.setLineDash(op.props.dash as any);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
      return;
    }

    case 'circle': {
      ctx.save();
      applyAlpha(ctx, op, t);
      const x = num(op.props.x, t, 0);
      const y = num(op.props.y, t, 0);
      const r = num(op.props.r, t, 0);
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
      paint(ctx, op.props.fill, x - r, y - r, r * 2, r * 2, x, y);
      const stroke = op.props.stroke;
      if (stroke) {
        ctx.strokeStyle = stroke as any;
        ctx.lineWidth = num(op.props.sw, t, 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    case 'ellipse': {
      ctx.save();
      applyAlpha(ctx, op, t);
      const x = num(op.props.x, t, 0);
      const y = num(op.props.y, t, 0);
      const rx = num(op.props.rx, t, 0);
      const ry = num(op.props.ry, t, 0);
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), num(op.props.rot, t, 0), 0, Math.PI * 2);
      paint(ctx, op.props.fill, x - rx, y - ry, rx * 2, ry * 2, x, y);
      const stroke = op.props.stroke;
      if (stroke) {
        ctx.strokeStyle = stroke as any;
        ctx.lineWidth = num(op.props.sw, t, 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    case 'line': {
      ctx.save();
      applyAlpha(ctx, op, t);
      ctx.beginPath();
      ctx.moveTo(num(op.props.x1, t, 0), num(op.props.y1, t, 0));
      ctx.lineTo(num(op.props.x2, t, 0), num(op.props.y2, t, 0));
      ctx.strokeStyle = str(op.props.stroke, t, '#000');
      ctx.lineWidth = num(op.props.sw, t, 2);
      ctx.lineCap = str(op.props.lineCap, t, 'round');
      if (op.props.dash) ctx.setLineDash(op.props.dash as any);
      ctx.stroke();
      ctx.restore();
      return;
    }

    case 'text': {
      ctx.save();
      applyAlpha(ctx, op, t);
      const size = num(op.props.size, t, 40);
      const family = str(op.props.family, t, 'Inter');
      const weight = op.props.weight !== undefined ? R(op.props.weight, t) : 700;
      const style = str(op.props.style, t, 'normal');
      const ls = num(op.props.ls, t, 0);
      ctx.font = fontCss({ family, weight, size, style });
      ctx.fillStyle = str(op.props.fill, t, '#1C1A17');
      if (op.props.stroke) {
        ctx.strokeStyle = op.props.stroke as any;
        ctx.lineWidth = num(op.props.sw, t, 1);
      }
      const align = str(op.props.align, t, 'left') as 'left' | 'center' | 'right';
      ctx.textAlign = align;
      ctx.textBaseline = str(op.props.base, t, 'alphabetic');
      const x = num(op.props.x, t, 0);
      const y = num(op.props.y, t, 0);
      const raw = str(op.props.text, t, '');
      const rtl = bool(op.props.rtl, t, false);
      ctx.direction = rtl ? 'rtl' : 'ltr';
      const maxW = op.props.maxWidth !== undefined ? num(op.props.maxWidth, t, 0) : 0;
      const leading = num(op.props.leading, t, size * 1.28);
      if (rtl) {
        // Arabic: single line, shaped by the engine
        ctx.textAlign = 'right';
        ctx.fillText(raw, x, y);
      } else if (maxW > 0) {
        const lines = wrapText(ctx, raw, { family, weight, size, style }, maxW, ls);
        let ly = y;
        const total = lines.length * leading;
        if (ctx.textBaseline === 'middle') ly = y - (total - leading) / 2;
        if (ctx.textBaseline === 'bottom') ly = y - (total - leading);
        for (const ln of lines) {
          if (ls > 0) drawTracked(ctx, ln, x, ly, ls, align);
          else ctx.fillText(ln, x, ly);
          ly += leading;
        }
      } else if (ls > 0) {
        drawTracked(ctx, raw, x, y, ls, align);
      } else {
        ctx.fillText(raw, x, y);
      }
      ctx.restore();
      return;
    }

    case 'path': {
      ctx.save();
      applyAlpha(ctx, op, t);
      const d = str(op.props.d, t, '');
      const p = parsePath(d);
      if (p) {
        ctx.beginPath();
        buildPath(ctx, p);
        if (op.props.close !== false) ctx.closePath();
        const bb = (op.props._bb as number[] | undefined) || [0, 0, W, H];
        paint(ctx, op.props.fill, bb[0], bb[1], bb[2], bb[3], 0, 0);
        const stroke = op.props.stroke;
        if (stroke) {
          ctx.strokeStyle = stroke as any;
          ctx.lineWidth = num(op.props.sw, t, 2);
          ctx.lineCap = str(op.props.lineCap, t, 'round');
          ctx.lineJoin = str(op.props.lineJoin, t, 'round');
          if (op.props.dash) ctx.setLineDash(op.props.dash as any);
          ctx.stroke();
        }
      }
      ctx.restore();
      return;
    }

    case 'raw': {
      ctx.save();
      applyAlpha(ctx, op, t);
      op.draw!(ctx, t);
      ctx.restore();
      return;
    }
  }
}

function paint(ctx: any, fill: PV | undefined, x: number, y: number, w: number, h: number, cx = 0, cy = 0) {
  if (fill === null || fill === undefined || fill === 'none') return;
  ctx.fillStyle = gradient(ctx, fill, x, y, w, h, cx, cy) as any;
  ctx.fill();
}

function gradient(ctx: any, fill: any, x: number, y: number, w: number, h: number, cx = 0, cy = 0): any {
  if (fill && typeof fill === 'object' && fill.__grad) {
    const g = fill;
    let gr: any;
    if (g.type === 'linear') {
      gr = ctx.createLinearGradient(g.x1 ?? x, g.y1 ?? y, g.x2 ?? x + w, g.y2 ?? y + h);
    } else {
      const r = g.r ?? Math.max(w, h) / 2;
      gr = ctx.createRadialGradient(g.cx ?? cx, g.cy ?? cy, g.r0 ?? 0, g.cx ?? cx, g.cy ?? cy, r);
    }
    for (const [o, c] of g.stops as [number, string][]) gr.addColorStop(o, c);
    return gr;
  }
  return fill;
}

export function lin(stops: [number, string][], x1: number, y1: number, x2: number, y2: number) {
  return { __grad: true, type: 'linear', stops, x1, y1, x2, y2 };
}
export function rad(stops: [number, string][], cx: number, cy: number, r: number, r0 = 0) {
  return { __grad: true, type: 'radial', stops, cx, cy, r, r0 };
}

// ------------------------------------------------------- tiny SVG path parser
type Seg = { c: string; n: number[] };
function parsePath(d: string): Seg[] | null {
  const segs: Seg[] = [];
  const re = /([MmLlCcQqHhVvZz])\s*([^MmLlCcQqHhVvZz]*)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(d))) {
    const c = m[1];
    const nums = (m[2].match(/-?\d*\.?\d+(?:e[-+]?\d+)?/g) || []).map(Number);
    segs.push({ c, n: nums });
  }
  return segs.length ? segs : null;
}

function buildPath(ctx: any, segs: Seg[]) {
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  for (const s of segs) {
    const n = s.n;
    switch (s.c) {
      case 'M': cx = n[0]; cy = n[1]; sx = cx; sy = cy; ctx.moveTo(cx, cy); break;
      case 'm': cx += n[0]; cy += n[1]; sx = cx; sy = cy; ctx.moveTo(cx, cy); break;
      case 'L': cx = n[0]; cy = n[1]; ctx.lineTo(cx, cy); break;
      case 'l': cx += n[0]; cy += n[1]; ctx.lineTo(cx, cy); break;
      case 'H': cx = n[0]; ctx.lineTo(cx, cy); break;
      case 'h': cx += n[0]; ctx.lineTo(cx, cy); break;
      case 'V': cy = n[0]; ctx.lineTo(cx, cy); break;
      case 'v': cy += n[0]; ctx.lineTo(cx, cy); break;
      case 'C': ctx.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]); cx = n[4]; cy = n[5]; break;
      case 'c':
        ctx.bezierCurveTo(cx + n[0], cy + n[1], cx + n[2], cy + n[3], cx + n[4], cy + n[5]);
        cx += n[4]; cy += n[5]; break;
      case 'Q': ctx.quadraticCurveTo(n[0], n[1], n[2], n[3]); cx = n[2]; cy = n[3]; break;
      case 'q': ctx.quadraticCurveTo(cx + n[0], cy + n[1], cx + n[2], cy + n[3]); cx += n[2]; cy += n[3]; break;
      case 'Z': case 'z': ctx.closePath(); cx = sx; cy = sy; break;
    }
  }
}

export { lerp, mix, hex, rgb };

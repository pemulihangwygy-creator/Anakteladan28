// ---------------------------------------------------------------------------
// scenes.tsx — editorial scene compositions + global chrome
// ---------------------------------------------------------------------------
/** @jsx h */
/** @jsxFrag Fragment */
import { h, Fragment, Rect, Circle, Text, Line, Raw, Group, lin, rad } from '../engine/op';
import {
  W,
  H,
  clamp,
  lerp,
  inv,
  reveal,
  easeOutCubic,
  easeOutBack,
  easeInOutCubic,
  hex,
  rgb,
  mix,
  roundRectPath,
} from '../engine/util';
import { PAL, TYPE, MARGIN, BRAND, FACTS, HOOK, INTRO, OUTRO, Fact } from '../content';
import { SeaArt, EmbryoArt, MountainArt, CloudArt, HookArt, IntroArt, OutroArt, Box } from './art';

export interface SceneDef {
  id: string;
  start: number;
  end: number;
  base: string;
  wash: string;
  render: (t: number) => any[];
}

// ---------------------------------------------------------------- helpers ---
function slide(t: number, start: number, dur = 0.6, ease: (x: number) => number = easeOutCubic) {
  const p = reveal(t, start, dur, ease);
  return { dy: lerp(34, 0, p), o: p };
}

function kicker(text: string, t: number, color = PAL.accent): any {
  const s = slide(t, 0.06, 0.5);
  return Group({
    y: s.dy,
    opacity: s.o,
    children: [
      Rect({ x: MARGIN, y: 266, w: 62, h: 6, r: 3, fill: color }),
      Text({ x: MARGIN + 84, y: 258, text, family: 'Space500', size: 30, weight: 500, fill: color, ls: 7 }),
    ],
  });
}

function headline(lines: string[], t: number, color = PAL.ink, size = 92, leading = 100, x = MARGIN, y0 = 372): any[] {
  return lines.map((ln, i) => {
    const s = slide(t, 0.14 + i * 0.11, 0.55);
    return Text({
      x,
      y: y0 + i * leading + (s.dy as number),
      text: ln,
      family: 'Archivo800',
      size,
      weight: 800,
      fill: color,
      opacity: s.o,
    });
  });
}

function bodyLines(lines: string[], t: number, y0: number, size = 42, leading = 60, color = PAL.inkSoft, family = 'Inter400', weight = 400): any[] {
  return lines.map((ln, i) => {
    const s = slide(t, 0.4 + i * 0.1, 0.5);
    return Text({
      x: MARGIN,
      y: y0 + i * leading + (s.dy as number),
      text: ln,
      family,
      size,
      weight,
      fill: color,
      opacity: s.o,
    });
  });
}

/** A flowing paragraph: the Text op wraps it to the safe content width. */
function bodyParagraph(text: string, t: number, y0: number, size = 44, leading = 60, color = PAL.inkSoft, family = 'Inter400', weight = 400): any {
  const s = slide(t, 0.4, 0.5);
  return Group({
    y: s.dy,
    opacity: s.o,
    children: [
      Text({
        x: MARGIN,
        y: y0,
        text,
        family,
        size,
        weight,
        fill: color,
        maxWidth: W - MARGIN * 2,
        leading,
      }),
    ],
  });
}

function scienceBlock(label: string, lines: string[], t: number, y0 = 902): any {
  const s = slide(t, 0.72, 0.55);
  return Group({
    y: s.dy,
    opacity: s.o,
    children: [
      Text({ x: MARGIN, y: y0, text: label, family: 'Space500', size: 27, weight: 500, fill: PAL.accent, ls: 6 }),
      Text({
        x: MARGIN,
        y: y0 + 48,
        text: lines.join(' '),
        family: 'Inter500',
        size: 39,
        weight: 500,
        fill: PAL.ink,
        maxWidth: W - MARGIN * 2,
        leading: 54,
      }),
    ],
  });
}

function quoteCard(fact: Fact, t: number): any {
  const s = slide(t, 0.86, 0.55, easeOutBack);
  const x = MARGIN;
  const y = 1085;
  const w = W - MARGIN * 2;
  const h = 182;
  const arSize = fact.arabic.length > 2 ? 34 : 42;
  const arLead = fact.arabic.length > 2 ? 44 : 52;
  return Group({
    y: s.dy,
    opacity: s.o,
    children: [
      Rect({
        x,
        y,
        w,
        h,
        r: 26,
        fill: PAL.card,
        stroke: rgb(hex(fact.tint), 0.45),
        sw: 2,
        shadow: true,
        shadowColor: 'rgba(40,30,15,0.12)',
        shadowBlur: 26,
        shadowY: 12,
      }),
      Rect({ x: x + 26, y: y + 26, w: 6, h: h - 52, r: 3, fill: rgb(hex(fact.tint), 0.85) }),
      ...fact.arabic.map((ln, i) =>
        Text({
          x: x + w - 26,
          y: y + 44 + i * arLead,
          text: ln,
          family: 'Amiri700',
          size: arSize,
          weight: 700,
          fill: rgb(hex(fact.ink), 0.92),
          align: 'right',
          rtl: true,
        }),
      ),
      Text({
        x: x + w - 26,
        y: y + h - 18,
        text: fact.arabicRef,
        family: 'Space500',
        size: 23,
        weight: 500,
        fill: PAL.inkFaint,
        align: 'right',
        ls: 3,
      }),
      Text({
        x: x + 56,
        y: y + 58,
        text: fact.translationShort,
        family: 'Inter500',
        size: 30,
        weight: 500,
        fill: PAL.inkSoft,
        maxWidth: 350,
        leading: 40,
      }),
    ],
  });
}

function artBox(t: number, b: Box, draw: (t: number, b: Box) => any[], delay = 0.5): any {
  const s = reveal(t, delay, 0.7, easeOutBack);
  return Group({
    x: b.x + b.w / 2,
    y: b.y + b.h / 2,
    scale: lerp(0.94, 1, s),
    opacity: s,
    children: [
      Group({
        x: -(b.x + b.w / 2),
        y: -(b.y + b.h / 2),
        children: draw(t, b),
      }),
    ],
  });
}

function heroNumber(num: string, t: number, color: string): any {
  const s = reveal(t, 0.1, 0.8, easeOutCubic);
  return Text({
    x: W - MARGIN,
    y: 430,
    text: num,
    family: 'Archivo900',
    size: 330,
    weight: 900,
    fill: rgb(hex(color), 0.13 * s),
    align: 'right',
    opacity: s,
  });
}

// ------------------------------------------------------------------ scenes --
const ART_DELAY = 0.55;

export function buildScenes(tl: { hook: number; intro: number; facts: number[]; outro: number }): SceneDef[] {
  const scenes: SceneDef[] = [];

  // ---- HOOK -------------------------------------------------------------
  scenes.push({
    id: 'hook',
    start: 0,
    end: tl.hook,
    base: PAL.paper,
    wash: '#E7C98A',
    render: (t) => [
      kicker(HOOK.kicker, t),
      ...headline(HOOK.titleLines, t, PAL.ink, 92, 100, MARGIN, 360),
      ...bodyLines(HOOK.subs, t, 660, 42, 62, PAL.inkSoft),
      Group({
        x: MARGIN,
        y: 1000,
        children: [
          Text({ x: 0, y: 0, text: HOOK.big, family: 'Archivo900', size: 190, weight: 900, fill: PAL.accent }),
          Text({ x: 2, y: 56, text: HOOK.bigLabel, family: 'Space500', size: 34, weight: 500, fill: PAL.ink, ls: 12 }),
        ],
      }),
      artBox(t, { x: MARGIN, y: 1090, w: W - MARGIN * 2, h: 720 }, HookArt, 0.7),
    ],
  });

  // ---- INTRO ------------------------------------------------------------
  scenes.push({
    id: 'intro',
    start: tl.hook,
    end: tl.hook + tl.intro,
    base: PAL.paper,
    wash: '#DCC79A',
    render: (t) => [
      kicker(INTRO.kicker, t),
      ...headline(INTRO.lines, t, PAL.ink, 88, 98, MARGIN, 372),
      bodyParagraph(INTRO.tail, t, 736, 42, 62, PAL.inkSoft),
      artBox(t, { x: MARGIN, y: 856, w: W - MARGIN * 2, h: 980 }, IntroArt, 0.35),
    ],
  });

  // ---- FACTS ------------------------------------------------------------
  const artDraw: Record<string, (t: number, b: Box) => any[]> = {
    sea: SeaArt,
    embryo: EmbryoArt,
    mountain: MountainArt,
    cloud: CloudArt,
  };

  FACTS.forEach((fact, i) => {
    const start = tl.hook + tl.intro + tl.facts.slice(0, i).reduce((a, b) => a + b, 0);
    const end = start + tl.facts[i];
    scenes.push({
      id: 'fact-' + fact.id,
      start,
      end,
      base: PAL.paper,
      wash: fact.tint,
      render: (t) => [
        // tinted paper wash
        Rect({ x: 0, y: 0, w: W, h: H, fill: rad([[0, rgb(hex(fact.tint), 0.16)], [0.6, rgb(hex(fact.tint), 0.05)], [1, 'rgba(0,0,0,0)']], W / 2, H * 0.28, H * 0.75) }),
        heroNumber(fact.num, t, fact.tint),
        kicker(`FAKTA ${fact.num} · ${fact.kicker}`, t),
        ...headline(fact.titleLines, t, PAL.ink, 92, 100),
        bodyParagraph(fact.body.join(' '), t, 648),
        scienceBlock(fact.scienceLabel, fact.science, t, 892),
        quoteCard(fact, t),
        artBox(t, { x: MARGIN, y: 1300, w: W - MARGIN * 2, h: 585 }, artDraw[fact.id], ART_DELAY),
      ],
    });
  });

  // ---- OUTRO ------------------------------------------------------------
  const outroStart = tl.hook + tl.intro + tl.facts.reduce((a, b) => a + b, 0);
  scenes.push({
    id: 'outro',
    start: outroStart,
    end: outroStart + tl.outro,
    base: PAL.paper,
    wash: PAL.accent,
    render: (t) => [
      Rect({ x: 0, y: 0, w: W, h: H, fill: rad([[0, rgb(hex(PAL.accent), 0.14)], [1, 'rgba(0,0,0,0)']], W / 2, H * 0.3, H * 0.7) }),
      kicker('PENUTUP', t),
      ...headline(OUTRO.questionLines, t, PAL.ink, 92, 100, MARGIN, 350),
      ...bodyLines([OUTRO.cta, OUTRO.cta2], t, 700, 46, 64, PAL.inkSoft, 'Inter500', 500),
      artBox(t, { x: MARGIN, y: 860, w: W - MARGIN * 2, h: 1000 }, OutroArt, 0.3),
    ],
  });

  return scenes;
}

// ------------------------------------------------------------- global chrome
export function watermark(t: number, o = 1): any {
  const w = 336;
  const h = 68;
  const x = W - MARGIN - w;
  const y = 50;
  return Group({
    x,
    y,
    opacity: o,
    children: [
      Rect({
        x: 0,
        y: 0,
        w,
        h,
        r: 34,
        fill: PAL.card,
        stroke: PAL.line,
        sw: 2,
        shadow: true,
        shadowColor: 'rgba(40,30,15,0.16)',
        shadowBlur: 18,
        shadowY: 8,
      }),
      Circle({ x: 36, y: h / 2, r: 23, fill: PAL.accent }),
      Text({ x: 36, y: h / 2 + 12, text: 'A', family: 'Archivo800', size: 30, weight: 800, fill: PAL.card, align: 'center' }),
      Text({ x: 74, y: h / 2 + 11, text: BRAND, family: 'Space500', size: 31, weight: 500, fill: PAL.ink, ls: 1 }),
    ],
  });
}

export function grainOverlay(t: number, tile: any): any {
  const f = Math.floor(t * 12);
  const ox = (f * 137) % 251;
  const oy = (f * 89) % 239;
  return Raw({
    draw: (ctx) => {
      ctx.save();
      ctx.globalAlpha = 0.055;
      ctx.globalCompositeOperation = 'overlay';
      const pat = ctx.createPattern(tile.canvas, 'repeat');
      if (pat) {
        ctx.translate(-ox, -oy);
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, W + 400, H + 400);
      }
      ctx.restore();
    },
  });
}

export function vignette(): any {
  return Raw({
    draw: (ctx) => {
      const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.3, W / 2, H * 0.52, H * 0.78);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(30,22,12,0.13)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    },
  });
}

/** Paper curtain wipe used at scene boundaries. */
export function curtain(px: number, tint: string): any {
  return Raw({
    draw: (ctx) => {
      ctx.save();
      ctx.fillStyle = tint;
      ctx.fillRect(px - W, 0, W, H);
      // leading edge accent
      const g = ctx.createLinearGradient(px - 70, 0, px + 8, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(40,28,14,0.16)');
      ctx.fillStyle = g;
      ctx.fillRect(px - 70, 0, 78, H);
      ctx.fillStyle = PAL.accent;
      ctx.fillRect(px - 2, 0, 4, H);
      ctx.restore();
    },
  });
}

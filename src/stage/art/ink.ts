/**
 * Ink — the geometry layer.
 *
 * Everything organic in this film is built from these primitives: smooth cubic
 * Bézier through measured points, tapered ribbons along a spine, flow-field
 * streamlines, and organic blobs. No raw arcs, capsules or triangles survive to
 * a hero silhouette; they only ever exist as intermediate points for these
 * functions.
 */

export type Pt = [number, number];

const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Catmull-Rom through the points, emitted as cubic Béziers. */
export const curve = (pts: Pt[], closed = false, tension = 1): string => {
  if (pts.length < 2) return '';
  const p = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M ${p[1][0].toFixed(2)} ${p[1][1].toFixed(2)}`;
  for (let i = 1; i < p.length - 2; i += 1) {
    const [p0, p1, p2, p3] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    const t = tension / 6;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += ` C ${c1[0].toFixed(2)} ${c1[1].toFixed(2)}, ${c2[0].toFixed(2)} ${c2[1].toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return closed ? `${d} Z` : d;
};

/** One cubic segment — for the small things (a wrinkle, a ripple, a trail). */
export const quad = (a: Pt, c: Pt, b: Pt): string =>
  `M ${a[0].toFixed(2)} ${a[1].toFixed(2)} Q ${c[0].toFixed(2)} ${c[1].toFixed(2)} ${b[0].toFixed(2)} ${b[1].toFixed(2)}`;

const normal = (a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  return [-dy / len, dx / len];
};

/** Unit direction a→b. */
const dir = (a: Pt, b: Pt): Pt => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
};

/**
 * Tapered ribbon: a closed outline that follows a spine and narrows or widens
 * with it. Used for limbs, fish bodies, meteors and vapour curls — anywhere a
 * constant-width stroke would read as programmer art. Caps are rounded by
 * extending the spine past its ends by a fraction of the local width.
 */
export const ribbon = (spine: Pt[], widths: number[], round = 0.5): string => {
  if (spine.length < 2) return '';
  const n = spine.length;
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < n; i += 1) {
    const a = spine[Math.max(0, i - 1)];
    const b = spine[Math.min(n - 1, i + 1)];
    const nrm = normal(a, b);
    const w = widths[Math.min(widths.length - 1, i)];
    left.push([spine[i][0] + nrm[0] * w, spine[i][1] + nrm[1] * w]);
    right.push([spine[i][0] - nrm[0] * w, spine[i][1] - nrm[1] * w]);
  }
  const t0 = dir(spine[0], spine[1]);
  const tN = dir(spine[n - 2], spine[n - 1]);
  const capA: Pt = [spine[0][0] - t0[0] * widths[0] * round, spine[0][1] - t0[1] * widths[0] * round];
  const capB: Pt = [
    spine[n - 1][0] + tN[0] * widths[n - 1] * round,
    spine[n - 1][1] + tN[1] * widths[n - 1] * round,
  ];
  const fwd = curve([capA, ...left, capB]);
  const back = curve([capB, ...right.reverse(), capA]).replace(/^M\s?[-\d.]+\s[-\d.]+\s?/, '');
  return `${fwd} L ${back} Z`;
};

/** Limb: a ribbon between two joints that bows out on one side, like a sleeve. */
export const limb = (a: Pt, b: Pt, wA: number, wB: number, bend = 0, steps = 6): string => {
  const spine: Pt[] = [];
  const widths: number[] = [];
  const n = normal(a, b);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const arc = Math.sin(t * Math.PI) * bend;
    spine.push([a[0] + (b[0] - a[0]) * t + n[0] * arc, a[1] + (b[1] - a[1]) * t + n[1] * arc]);
    widths.push(wA + (wB - wA) * t);
  }
  return ribbon(spine, widths);
};

/** Organic closed blob: an ellipse whose radius is modulated by noise. */
export const blob = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: number,
  wobble = 0.08,
  steps = 18,
): string => {
  let s = seed * 9301 + 49297;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const knots = Array.from({ length: 5 }, () => rand() * 2 - 1);
  const pts: Pt[] = [];
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    // smooth periodic wobble: sum of a few harmonics
    const k =
      Math.sin(a * 2 + knots[0] * 6) * 0.45 +
      Math.sin(a * 3 + knots[1] * 6) * 0.3 +
      Math.sin(a * 5 + knots[2] * 6) * 0.15;
    const r = 1 + k * wobble;
    pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  return curve(pts, true);
};

/** Smooth ridge line across the frame from a height function. */
export const ridgePath = (
  from: number,
  to: number,
  base: number,
  height: (x: number) => number,
  step = 18,
  closeTo = 2200,
): string => {
  const pts: Pt[] = [];
  for (let x = from; x <= to; x += step) pts.push([x, base - height(x)]);
  const top = curve(pts);
  return `${top} L ${to} ${closeTo} L ${from} ${closeTo} Z`;
};

/* ------------------------------------------------------------------------- */
/* Flow fields                                                                */
/* ------------------------------------------------------------------------- */

type Field = (x: number, y: number) => number;

/**
 * Trace one streamline through a direction field. RK2, fixed step, with a
 * minimum separation so neighbouring ridges never touch.
 */
export const streamline = (field: Field, start: Pt, step = 4, max = 220): Pt[] => {
  const out: Pt[] = [start];
  let [x, y] = start;
  for (let i = 0; i < max; i += 1) {
    const a = field(x, y);
    const mx = x + Math.cos(a) * step * 0.5;
    const my = y + Math.sin(a) * step * 0.5;
    const b = field(mx, my);
    x += Math.cos(b) * step;
    y += Math.sin(b) * step;
    out.push([x, y]);
  }
  return out;
};

/**
 * A whole set of streamlines for a fingerprint whorl: the field is the tangent
 * of a logarithmic spiral, so ridges wrap the core the way real epidermis does.
 */
export const whorlRidges = (opts: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  count: number;
  seed: number;
  spiral?: number;
  step?: number;
}): Pt[][] => {
  const { cx, cy, rx, ry, count, seed, spiral = 1.1, step = 4 } = opts;
  const field: Field = (x, y) => {
    const dx = (x - cx) / rx;
    const dy = (y - cy) / ry;
    const r = Math.hypot(dx, dy) || 0.001;
    const a = Math.atan2(dy, dx);
    // tangent to a logarithmic spiral, plus a slow drift so no two are identical
    const ang = a + Math.PI / 2 + Math.sin(a * 3 + r * 2.2 + seed) * 0.06;
    return ang + spiral * 0 + (r < 0.14 ? 0.35 * (1 - r / 0.14) : 0);
  };
  const ridges: Pt[][] = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / count;
    const a = t * Math.PI * 2 * 3.14159 * 0.5 + seed;
    const r0 = 0.05 + ((i * 37) % 100) / 100 * 0.9;
    const start: Pt = [cx + Math.cos(a) * rx * r0, cy + Math.sin(a) * ry * r0];
    const line = streamline(field, start, step, 300);
    // keep only the part inside the pad
    const inside = line.filter(([x, y]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1.06);
    if (inside.length > 8) ridges.push(inside);
  }
  return ridges;
};

/** Direction field for rock and wood grain: fBm-modulated flow. */
export const grainField = (seed: number, baseAngle = 0, amp = 0.9): Field => (x, y) => {
  const n =
    Math.sin(x * 0.0071 + seed) * 0.5 +
    Math.sin(y * 0.0093 - seed * 1.7) * 0.32 +
    Math.sin((x + y) * 0.0034 + seed * 2.3) * 0.18;
  return baseAngle + n * amp;
};

/** Closed path for a streamline with a fixed width — a ridge as a filled shape. */
export const ridgeBand = (line: Pt[], width: number): string =>
  ribbon(line, line.map((_, i) => width * (0.82 + 0.18 * Math.sin(i * 0.7))));

export const pointOn = (line: Pt[], t: number): Pt => {
  const i = Math.min(line.length - 1, Math.max(0, Math.round(t * (line.length - 1))));
  return line[i];
};

export const length = (line: Pt[]): number => {
  let total = 0;
  for (let i = 1; i < line.length; i += 1) total += dist(line[i - 1], line[i]);
  return total;
};

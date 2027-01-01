import { interpolate } from 'remotion';

/* ------------------------------------------------------------------------- */
/* Clocks and easing                                                          */
/* ------------------------------------------------------------------------- */

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Normalised progress of a frame inside a window. */
export const span = (frame: number, from: number, to: number) =>
  clamp01((frame - from) / Math.max(1, to - from));

export const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

export const easeIn = (t: number) => clamp01(t) ** 3;
export const easeOut = (t: number) => 1 - (1 - clamp01(t)) ** 3;
export const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const ramp = (frame: number, from: number, to: number, a: number, b: number) =>
  mix(a, b, clamp01((frame - from) / Math.max(1, to - from)));

/* ------------------------------------------------------------------------- */
/* Spring physics                                                             */
/* ------------------------------------------------------------------------- */

/**
 * Under-damped spring, sampled analytically in seconds so it is deterministic
 * and cheap. Returns 0..~1 with a natural overshoot before settling.
 */
export const spring = (t: number, freq = 1.6, zeta = 0.52) => {
  if (t <= 0) return 0;
  const w = Math.PI * 2 * freq;
  const wd = w * Math.sqrt(Math.max(0.0001, 1 - zeta * zeta));
  const e = Math.exp(-zeta * w * t);
  return 1 - e * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
};

/** Spring that travels from a to b over a start frame; `t` is in seconds. */
export const springTo = (frame: number, start: number, from: number, to: number, freq = 1.6, zeta = 0.52) =>
  mix(from, to, spring((frame - start) / 60, freq, zeta));

/** Damped settle around a target — used for camera micro drift and cloth. */
export const settle = (t: number, freq = 0.85, zeta = 0.35, amp = 1) =>
  amp * Math.exp(-zeta * Math.PI * 2 * freq * t) * Math.cos(Math.PI * 2 * freq * t);

/* ------------------------------------------------------------------------- */
/* Deterministic noise                                                        */
/* ------------------------------------------------------------------------- */

const PHASES = [0.7231, 1.9137, 3.3771, 5.0177, 0.4129, 2.6113, 4.7311, 1.2409];

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Smooth 1D value noise, -1..1, seeded. */
export const noise = (t: number, seed = 0) => {
  const i = Math.floor(t);
  const f = t - i;
  const a = hash(i + seed * 71.3) * 2 - 1;
  const b = hash(i + 1 + seed * 71.3) * 2 - 1;
  return mix(a, b, smooth(f));
};

/** Layered noise: slow drift + fine texture. */
export const fbm = (t: number, seed = 0) =>
  noise(t, seed) * 0.62 + noise(t * 2.7 + 11, seed + 3) * 0.26 + noise(t * 6.1 + 5, seed + 7) * 0.12;

/** Sine-based ambient bob. */
export const bob = (frame: number, amp: number, period = 120, phase = 0) =>
  Math.sin((frame / period) * Math.PI * 2 + phase) * amp;

/** Secondary follow-through: offset lags the driver by `lag` frames. */
export const trail = (frame: number, lag: number, amp: number, period = 90, phase = 0) =>
  Math.sin(((frame - lag) / period) * Math.PI * 2 + phase) * amp;

/* ------------------------------------------------------------------------- */
/* Arcs, squash, cloth                                                        */
/* ------------------------------------------------------------------------- */

/** Quadratic Bezier point — the backbone of every thrown object. */
export const arc = (p: number, a: [number, number], b: [number, number], lift: number) => {
  const t = clamp01(p);
  const cx = (a[0] + b[0]) / 2;
  const cy = Math.min(a[1], b[1]) - lift;
  const u = 1 - t;
  return {
    x: u * u * a[0] + 2 * u * t * cx + t * t * b[0],
    y: u * u * a[1] + 2 * u * t * cy + t * t * b[1],
  };
};

/** Squash & stretch pair that conserves volume. */
export const squash = (p: number, amount = 0.18) => {
  const k = Math.sin(clamp01(p) * Math.PI) * amount;
  return { sx: 1 + k, sy: 1 - k };
};

/** Wind-driven cloth wave for banners, sails, robes. */
export const cloth = (frame: number, seed = 0, speed = 42) => {
  const t = frame / speed;
  return {
    a: Math.sin(t + seed) * 3.1 + Math.sin(t * 2.3 + seed * 2) * 1.4,
    b: Math.sin(t * 0.8 + seed * 3.1) * 2.2,
  };
};

/** Rotational drift for hand-held camera feel. */
export const handHeld = (frame: number, seed = 0) =>
  fbm(frame / 210, seed) * 0.34 + fbm(frame / 61, seed + 5) * 0.11;

export const PHASE = PHASES;

/** Standard Remotion interpolation shortcut with clamping. */
export const tween = (frame: number, from: number, to: number, a: number, b: number) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Small deterministic RNG, shared by every procedural detail that must repeat. */
export const seeded = (seed: number) => {
  let a = seed * 1664525 + 1013904223;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
};

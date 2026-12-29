/**
 * Shared physics for the shots, written once so the picture and the QA gate can
 * never disagree about where something is allowed to be.
 */

import RULES from './rules.json';

/** The density front in the strait, as a function of depth. */
export const straitFront = (y: number): number =>
  RULES.frontBase + (y - RULES.frontOrigin) * RULES.frontSlope + Math.sin(y * RULES.frontWaveFreq) * RULES.frontWave;

/** Minimum clearance a fish body must keep from the front, in stage px. */
export const FRONT_CLEARANCE = RULES.clearance;

/**
 * Constrained steering: a fish is pushed back to its own water mass whenever the
 * raw path would take it across the front.
 */
export const steerFish = (rawX: number, y: number, side: 1 | -1): { x: number; pushed: boolean } => {
  const limit = straitFront(y) + FRONT_CLEARANCE * side;
  const x = side < 0 ? Math.min(rawX, limit) : Math.max(rawX, limit);
  return { x, pushed: x !== rawX };
};

/** Horizontal drift of a fish school over time (used by picture and QA alike). */
export const fishPath = (opts: {
  cx: number;
  cy: number;
  ax: number;
  ay: number;
  amp: number;
  off: number;
  bob: number;
  ph: number;
  speed: number;
  t: number;
}): { x: number; y: number } => {
  const { cx, cy, ax, ay, amp, off, bob, ph, speed, t } = opts;
  const phase = t * speed + ph;
  return {
    x: cx + Math.sin(phase) * ax * amp + off,
    y: cy + Math.sin(phase * 0.68 + ph * 1.3) * ay * amp * 0.55 + bob,
  };
};

import { Easing } from 'remotion';

export const W = 1080;
export const H = 1920;
export const FPS = 60;

/** Editorial paper palette: warm stock, ink, muted gold, deep teal. No neon. */
export const C = {
  paper: '#F4ECE0',
  paperWarm: '#EBDFC9',
  paperDeep: '#DFD0B6',
  paperShade: '#D2C0A2',
  ink: '#141D26',
  inkSoft: '#31404E',
  inkMute: '#6C7986',
  inkLine: 'rgba(20,29,38,0.14)',
  gold: '#AC802A',
  goldLight: '#D6B36A',
  goldPale: '#EFE0BE',
  teal: '#1C574F',
  tealLight: '#3D8579',
  tealPale: '#CBDDD6',
  rust: '#9F432B',
  white: '#FFFDF6',
} as const;

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  soft: Easing.bezier(0.33, 1, 0.68, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  linear: Easing.linear,
} as const;

/** Layout rhythm for a 1080x1920 vertical frame. */
export const M = {
  side: 88,
  top: 168,
  bottom: 176,
  watermark: 70,
} as const;

export const TRACK = {
  kicker: 3.2,
  body: 0,
  title: -1.4,
  line: -0.3,
} as const;

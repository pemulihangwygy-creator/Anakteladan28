export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const clamp = (value, min = 0, max = 1) =>
  Math.max(min, Math.min(max, value));

export const clamp01 = (value) => clamp(value, 0, 1);

export const lerp = (from, to, amount) =>
  from + (to - from) * amount;

export const invLerp = (from, to, value) =>
  from === to ? 0 : clamp01((value - from) / (to - from));

export const smooth = (value) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

export const easeOutCubic = (value) => {
  const t = clamp01(value);
  return 1 - Math.pow(1 - t, 3);
};

export const easeInCubic = (value) => {
  const t = clamp01(value);
  return t * t * t;
};

export const easeInOutCubic = (value) => {
  const t = clamp01(value);
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export const backOut = (value) => {
  const t = clamp01(value);
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const settle = (value) => {
  const t = clamp01(value);
  return 1 - Math.exp(-6.5 * t) * Math.cos(t * Math.PI * 2.2);
};

export const seconds = (frame) => frame / FPS;

export const anchor = (scene, key, fallback = 0) =>
  scene?.resolvedAnchors?.[key] ?? fallback;

export const windowed = (
  frame,
  startSeconds,
  durationSeconds,
  easing = smooth,
) => easing((seconds(frame) - startSeconds) / Math.max(0.001, durationSeconds));

export const after = (
  scene,
  frame,
  key,
  durationSeconds = 0.65,
  offsetSeconds = -0.08,
  easing = smooth,
) => windowed(frame, anchor(scene, key) + offsetSeconds, durationSeconds, easing);

export const between = (
  scene,
  frame,
  fromKey,
  toKey,
  leadSeconds = -0.1,
  tailSeconds = -0.05,
  easing = smooth,
) => {
  const start = anchor(scene, fromKey) + leadSeconds;
  const end = Math.max(start + 0.15, anchor(scene, toKey) + tailSeconds);
  return windowed(frame, start, end - start, easing);
};

export const localRange = (
  frame,
  startSeconds,
  endSeconds,
  easing = smooth,
) => windowed(
  frame,
  startSeconds,
  Math.max(0.15, endSeconds - startSeconds),
  easing,
);

export const singlePulse = (frame, centerSeconds, widthSeconds = 0.8) => {
  const x = (seconds(frame) - centerSeconds) / Math.max(0.05, widthSeconds);
  if (x <= 0 || x >= 1) return 0;
  return Math.sin(x * Math.PI);
};

export const wave = (frame, periodFrames = 90, phase = 0) =>
  Math.sin(((frame + phase) / periodFrames) * Math.PI * 2);

export const breath = (frame, phase = 0) =>
  Math.sin(((frame + phase) / 108) * Math.PI * 2);

export const gait = (frame, speed = 1, phase = 0) => {
  const cycle = (frame * speed + phase) * 0.18;
  return {
    frontA: Math.sin(cycle) * 17,
    frontB: Math.sin(cycle + Math.PI) * 17,
    backA: Math.sin(cycle + Math.PI * 0.85) * 15,
    backB: Math.sin(cycle + Math.PI * 1.85) * 15,
    bob: Math.abs(Math.sin(cycle)) * -4,
    head: Math.sin(cycle * 0.5) * 2.5,
  };
};

export const hash = (seed) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return value - Math.floor(value);
};

export const hexRgb = (hex) => {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((ch) => ch + ch).join('')
    : clean;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
};

export const mix = (colorA, colorB, amount) => {
  const t = clamp01(amount);
  const a = hexRgb(colorA);
  const b = hexRgb(colorB);
  const channels = a.map((value, index) =>
    Math.round(lerp(value, b[index], t))
      .toString(16)
      .padStart(2, '0'),
  );
  return `#${channels.join('')}`;
};

export const rgba = (hex, alpha) => {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha)})`;
};

export const polar = (cx, cy, radius, angleDegrees) => {
  const angle = (angleDegrees * Math.PI) / 180;
  return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
};

export const pointsToPath = (points, close = false) => {
  if (!points.length) return '';
  const body = points
    .slice(1)
    .map(([x, y]) => `L ${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(' ');
  return `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)} ${body}${close ? ' Z' : ''}`;
};

export const catmullRomPath = (points) => {
  if (points.length < 2) return pointsToPath(points);
  let d = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
};

export const arcPath = (cx, cy, radius, startDeg, endDeg) => {
  const [x1, y1] = polar(cx, cy, radius, startDeg);
  const [x2, y2] = polar(cx, cy, radius, endDeg);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = endDeg > startDeg ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${large} ${sweep} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

export const transformAt = (
  x,
  y,
  scale = 1,
  rotate = 0,
  flip = false,
) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rotate.toFixed(2)}) scale(${(flip ? -scale : scale).toFixed(4)} ${scale.toFixed(4)})`;

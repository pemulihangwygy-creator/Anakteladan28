export const identity = Object.freeze({
  name: 'Celestial Desert Astrolabe',
  palette: ['#070b16', '#18243a', '#e7b65d', '#de7850', '#f9f0d9'],
  watermark: 'Anakteladan28',
  source: 'https://sunnah.com/muslim:680a',
  characterPolicy: 'No figurative representation of the Prophet',
  graphicPolicy: 'SVG and CSS only; no generated images and no 3D',
});

export const eased = (x) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

export const lerp = (a, b, t) => a + (b - a) * t;

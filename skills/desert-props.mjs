import {
  C,
  ContactShadow,
  Diamond,
  E,
  El,
  G,
  KilimBand,
  L,
  P,
  PAL,
  Poly,
  R,
  StitchLine,
  T,
  Tassels,
  paint,
  pointedArch,
  strokePath,
} from './svg-kit.mjs';
import {arcPath, breath, clamp01, hash, lerp, mix, rgba, transformAt, wave} from './motion.mjs';

export function SkyDome({
  id = 'lk',
  dawn = 0,
  day = 0,
  sunX = 815,
  sunY = 690,
  moonX = 205,
  moonY = 355,
}) {
  const d = clamp01(dawn);
  const daylight = clamp01(day);
  const moonOpacity = clamp01(1 - d * 1.25) * (1 - daylight);
  return G(
    null,
    R(0, 0, 1080, 1920, paint(id, 'sky-night')),
    d > 0 ? R(0, 0, 1080, 1920, paint(id, 'sky-dawn'), {opacity: d}) : null,
    daylight > 0 ? R(0, 0, 1080, 1920, paint(id, 'sky-day'), {opacity: daylight}) : null,
    P('M 0 540 C 220 510 390 565 610 535 S 910 505 1080 530 L 1080 610 C 850 590 700 618 470 600 S 190 585 0 612 Z', rgba(PAL.ivory, 0.035 + d * 0.05)),
    P('M 0 650 C 250 628 480 665 730 638 S 960 628 1080 642 L 1080 686 C 840 672 610 698 360 680 S 130 680 0 690 Z', rgba(PAL.coral, 0.04 + d * 0.09)),
    moonOpacity > 0.01 ? G(
      {opacity: moonOpacity},
      C(moonX, moonY, 74, paint(id, 'lamp-halo'), {opacity: 0.32}),
      P(`M ${moonX + 10} ${moonY - 34} A 35 35 0 1 0 ${moonX + 24} ${moonY + 25} A 29 29 0 0 1 ${moonX + 10} ${moonY - 34} Z`, PAL.ivory),
    ) : null,
    d > 0.05 ? G(
      {opacity: clamp01(d * 1.2)},
      C(sunX, sunY, 190, paint(id, 'sun-halo')),
    ) : null,
  );
}

export function SunRise({id = 'lk', x, y, radius = 58, opacity = 1, rise = 1}) {
  return G(
    {opacity: clamp01(opacity)},
    C(x, y, radius * 3.2, paint(id, 'sun-halo')),
    C(x, y, radius * 1.28, rgba(PAL.marigold, 0.18 * rise)),
    C(x, y, radius, mix(PAL.marigold, PAL.ivory, 0.55), {
      stroke: rgba(PAL.ivory, 0.65),
      strokeWidth: 2,
    }),
    P(arcPath(x, y, radius * 0.72, 195, 345), 'none', {
      stroke: rgba(PAL.ivory, 0.55),
      strokeWidth: 2,
      strokeLinecap: 'round',
    }),
  );
}

export function LayeredDesert({
  id = 'lk',
  frame = 0,
  dawn = 0,
  day = 0,
  horizon = 790,
  shift = 0,
}) {
  const light = Math.max(clamp01(dawn) * 0.65, clamp01(day));
  const far = mix('#1B3150', '#8C6A62', light);
  const mid = mix('#223C55', '#AD775E', light);
  const near = mix('#2B4256', '#C38B63', light);
  const front = mix('#182B40', '#8B5946', light);
  const ripples = [];
  for (let index = 0; index < 15; index += 1) {
    const y = horizon + 265 + index * 36;
    const x = -90 + hash(index + 9) * 240 + ((index % 3) * 290);
    const length = 220 + hash(index + 40) * 240;
    ripples.push(P(
      `M ${x} ${y} C ${x + length * 0.3} ${y - 12} ${x + length * 0.65} ${y + 10} ${x + length} ${y - 4}`,
      'none',
      {
        key: `r-${index}`,
        stroke: rgba(light > 0.4 ? PAL.marigold : PAL.slate, 0.22),
        strokeWidth: 2,
      },
    ));
  }
  return G(
    null,
    G(
      {transform: `translate(${shift * 0.12} 0)`},
      P(`M -100 ${horizon + 30} L 80 ${horizon - 85} L 205 ${horizon - 38} L 335 ${horizon - 128} L 470 ${horizon - 62} L 625 ${horizon - 145} L 790 ${horizon - 66} L 930 ${horizon - 115} L 1180 ${horizon - 15} L 1180 1500 L -100 1500 Z`, far),
      strokePath(`M 50 ${horizon - 35} L 110 ${horizon - 70} L 175 ${horizon - 48}`, rgba(PAL.ivory, 0.10), 2),
      strokePath(`M 580 ${horizon - 95} L 630 ${horizon - 132} L 690 ${horizon - 96}`, rgba(PAL.ivory, 0.12), 2),
    ),
    G(
      {transform: `translate(${shift * 0.25} 0)`},
      P(`M -120 ${horizon + 145} C 90 ${horizon + 15} 240 ${horizon + 30} 410 ${horizon + 92} C 585 ${horizon + 152} 720 ${horizon + 5} 920 ${horizon + 32} C 1040 ${horizon + 48} 1120 ${horizon + 82} 1200 ${horizon + 112} L 1200 1550 L -120 1550 Z`, mid),
      P(`M -80 ${horizon + 136} C 110 ${horizon + 38} 245 ${horizon + 52} 390 ${horizon + 102}`, 'none', {
        stroke: rgba(PAL.ink, 0.22),
        strokeWidth: 3,
      }),
    ),
    G(
      {transform: `translate(${shift * 0.48} 0)`},
      P(`M -120 ${horizon + 280} C 80 ${horizon + 172} 275 ${horizon + 190} 470 ${horizon + 252} C 650 ${horizon + 308} 820 ${horizon + 168} 1200 ${horizon + 215} L 1200 1920 L -120 1920 Z`, near),
      P(`M -80 ${horizon + 282} C 90 ${horizon + 195} 260 ${horizon + 205} 445 ${horizon + 258}`, 'none', {
        stroke: rgba(PAL.ivory, 0.12),
        strokeWidth: 2.5,
      }),
    ),
    G(
      {transform: `translate(${shift * 0.72} 0)`},
      P(`M -120 ${horizon + 470} C 180 ${horizon + 365} 450 ${horizon + 430} 660 ${horizon + 468} C 860 ${horizon + 505} 1020 ${horizon + 405} 1200 ${horizon + 430} L 1200 1920 L -120 1920 Z`, front),
      R(-100, horizon + 470, 1280, 620, paint(id, 'linen'), {opacity: 0.08}),
      ...ripples,
    ),
  );
}

export function DatePalm({x, y, scale = 1, lean = -6, frame = 0, phase = 0, dark = false}) {
  const trunk = dark ? '#253238' : '#5B4034';
  const ring = dark ? '#34464A' : '#876047';
  const frond = dark ? '#183B3D' : PAL.palm;
  const frondLight = dark ? '#245052' : PAL.palmLight;
  const sway = wave(frame, 150, phase) * 1.2;
  const leaflets = [];
  const frondAngles = [-164, -140, -116, -88, -62, -36, -12];
  frondAngles.forEach((angle, index) => {
    const rad = ((angle + sway) * Math.PI) / 180;
    const length = 74 + (index % 3) * 10;
    const endX = Math.cos(rad) * length;
    const endY = Math.sin(rad) * length * 0.58 + 18;
    const midX = Math.cos(rad) * length * 0.52;
    const midY = Math.sin(rad) * length * 0.35 - 14;
    leaflets.push(P(
      `M 0 0 Q ${midX} ${midY} ${endX} ${endY}`,
      'none',
      {key: `fm-${index}`, stroke: frondLight, strokeWidth: 3, strokeLinecap: 'round'},
    ));
    for (let step = 2; step <= 7; step += 1) {
      const t = step / 8;
      const px = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * midX + t * t * endX;
      const py = 2 * (1 - t) * t * midY + t * t * endY;
      const spread = (1 - t * 0.55) * 15;
      leaflets.push(L(px, py, px - 6, py + spread, frond, {
        key: `la-${index}-${step}`,
        strokeWidth: 2.4,
        strokeLinecap: 'round',
      }));
      leaflets.push(L(px, py, px + 7, py + spread * 0.85, frondLight, {
        key: `lb-${index}-${step}`,
        strokeWidth: 2,
        strokeLinecap: 'round',
      }));
    }
  });
  const scars = [];
  for (let index = 0; index < 8; index += 1) {
    const sy = -22 - index * 21;
    const sx = (index / 8) * lean;
    scars.push(P(`M ${sx - 9} ${sy} L ${sx} ${sy + 6} L ${sx + 9} ${sy - 1}`, 'none', {
      key: index,
      stroke: ring,
      strokeWidth: 2.2,
    }));
  }
  return G(
    {transform: `translate(${x} ${y}) scale(${scale})`},
    El(8, 3, 34, 8, rgba(PAL.ink, 0.25)),
    P(`M -12 0 Q -7 -82 ${lean - 9} -184 L ${lean + 9} -184 Q 8 -82 13 0 Z`, trunk, {
      stroke: PAL.ink,
      strokeWidth: 1.6,
    }),
    ...scars,
    G(
      {transform: `translate(${lean} -184)`},
      ...leaflets,
      G(
        {transform: 'translate(-8 10)'},
        C(0, 0, 8, dark ? '#2D3433' : '#8B4D32'),
        C(7, 8, 7, dark ? '#2D3433' : '#A35C37'),
        C(-6, 10, 6.5, dark ? '#2D3433' : '#7E412D'),
      ),
    ),
  );
}

export function KhaibarOasis({id = 'lk', x = 0, y = 760, scale = 1, night = 1, frame = 0}) {
  const opacity = lerp(1, 0.78, 1 - night);
  const wall = night > 0.5 ? paint(id, 'mudbrick') : '#8C624E';
  const merlons = [];
  for (let index = 0; index < 12; index += 1) {
    merlons.push(R(18 + index * 30, -112, 18, 18, night > 0.5 ? '#8E604A' : '#7B5748', {
      key: index,
      stroke: PAL.ink,
      strokeWidth: 1.2,
    }));
  }
  return G(
    {transform: `translate(${x} ${y}) scale(${scale})`, opacity},
    P('M -60 10 Q 80 -28 205 -14 T 470 4 L 480 40 L -60 40 Z', darkRock(night)),
    P('M 15 -65 L 45 -95 L 82 -78 L 118 -104 L 156 -82 L 190 -96 L 245 -62 Z', rgba(PAL.ink, 0.42)),
    DatePalm({x: 12, y: 4, scale: 0.86, lean: -10, frame, phase: 3, dark: night > 0.6}),
    DatePalm({x: 345, y: 6, scale: 0.98, lean: 8, frame, phase: 14, dark: night > 0.6}),
    DatePalm({x: 390, y: 10, scale: 0.72, lean: -5, frame, phase: 26, dark: night > 0.6}),
    R(10, -96, 345, 98, wall, {stroke: PAL.ink, strokeWidth: 2}),
    ...merlons,
    R(45, -142, 58, 144, wall, {stroke: PAL.ink, strokeWidth: 2}),
    R(268, -150, 62, 152, wall, {stroke: PAL.ink, strokeWidth: 2}),
    R(40, -146, 68, 10, '#6E493B', {stroke: PAL.ink, strokeWidth: 1.2}),
    R(263, -154, 72, 10, '#6E493B', {stroke: PAL.ink, strokeWidth: 1.2}),
    P(pointedArch(158, -78, 48, 80), '#17263A', {stroke: '#5D3E34', strokeWidth: 3}),
    L(182, -76, 182, 2, '#4D352E', {strokeWidth: 2}),
    R(67, -118, 10, 22, '#1A2A3E', {rx: 4}),
    R(293, -124, 10, 22, '#1A2A3E', {rx: 4}),
    R(123, -62, 12, 18, '#223149', {rx: 5}),
    R(232, -62, 12, 18, '#223149', {rx: 5}),
    P('M 20 -28 Q 110 -40 210 -28 T 350 -30', 'none', {stroke: rgba(PAL.ivory, 0.14), strokeWidth: 2}),
    P('M -20 8 Q 130 18 380 12', 'none', {stroke: rgba(PAL.turquoise, 0.42), strokeWidth: 4}),
  );
}

const darkRock = (night) => night > 0.5 ? '#17263A' : '#5D4B47';

export function CampMat({id = 'lk', x, y, width = 190, height = 76, rotate = 0, tone = 'cinnabar', opacity = 1}) {
  const outer = tone === 'cinnabar' ? PAL.cinnabar : PAL.turquoise;
  const inner = tone === 'cinnabar' ? PAL.marigold : PAL.cinnabar;
  const points = [[-width / 2, -height * 0.28], [width * 0.42, -height * 0.5], [width / 2, height * 0.28], [-width * 0.42, height * 0.5]];
  const motifs = [];
  for (let index = 0; index < 4; index += 1) {
    motifs.push(Diamond({
      key: index,
      x: -width * 0.27 + index * width * 0.18,
      y: 0,
      size: Math.min(12, height * 0.18),
      outer,
      inner,
    }));
  }
  return G(
    {transform: `translate(${x} ${y}) rotate(${rotate})`, opacity},
    Poly(points.map(([px, py]) => [px + 6, py + 7]), rgba(PAL.ink, 0.25)),
    Poly(points, PAL.indigo, {stroke: PAL.ink, strokeWidth: 2}),
    Poly([[-width * 0.43, -height * 0.23], [width * 0.35, -height * 0.41], [width * 0.43, height * 0.23], [-width * 0.35, height * 0.41]], 'none', {
      stroke: outer,
      strokeWidth: 3,
    }),
    ...motifs,
    Tassels({x: -width * 0.42, y: height * 0.49, width: width * 0.84, count: 10, length: 8, color: PAL.linen}),
  );
}

export function LowCanopy({id = 'lk', x, y, scale = 1, dawn = 0, frame = 0}) {
  const sway = breath(frame, 8) * 1.2;
  return G(
    {transform: `translate(${x} ${y}) scale(${scale})`},
    El(0, 4, 150, 18, rgba(PAL.ink, 0.24)),
    strokePath('M -118 -156 L -154 -3 M 118 -156 L 154 -3', PAL.linen, 1.8),
    R(-157, -7, 9, 12, '#4C342B', {rx: 2}),
    R(149, -7, 9, 12, '#4C342B', {rx: 2}),
    L(-112, -168, -108, 0, '#5A3C2F', {strokeWidth: 7, strokeLinecap: 'round'}),
    L(112, -168, 108, 0, '#5A3C2F', {strokeWidth: 7, strokeLinecap: 'round'}),
    P(`M -132 -164 Q -50 -178 0 ${-168 + sway} Q 55 -178 132 -164 L 118 -132 Q 45 -142 0 ${-134 + sway} Q -50 -142 -118 -132 Z`, '#342D35', {
      stroke: PAL.ink,
      strokeWidth: 2,
    }),
    P(`M -124 -153 Q -45 -165 0 ${-157 + sway} Q 55 -165 124 -153`, 'none', {
      stroke: dawn > 0.5 ? PAL.coral : PAL.slate,
      strokeWidth: 4,
    }),
    StitchLine({x1: -112, y1: -140, x2: 112, y2: -140, color: PAL.linen, opacity: 0.35}),
    P('M -104 -132 L -92 -35 L 92 -35 L 104 -132 Z', rgba(PAL.night, 0.22)),
  );
}

export function WaterSkin({x, y, scale = 1, rotate = 0}) {
  return G(
    {transform: `translate(${x} ${y}) rotate(${rotate}) scale(${scale})`},
    ContactShadow({x: 0, y: 2, rx: 30, ry: 7}),
    strokePath('M -8 -62 Q -36 -48 -31 -14', '#8D6A4C', 3),
    P('M -9 -57 L 8 -57 L 10 -46 Q 31 -31 27 -8 Q 0 5 -28 -8 Q -31 -31 -10 -46 Z', '#5A382E', {
      stroke: PAL.ink,
      strokeWidth: 1.8,
    }),
    P('M -6 -45 Q -19 -27 -15 -10', 'none', {stroke: '#946B4D', strokeWidth: 3, strokeLinecap: 'round'}),
    L(-10, -51, 10, -51, PAL.marigold, {strokeWidth: 2.4}),
    R(-6, -64, 12, 8, '#3B2925', {rx: 2, stroke: PAL.ink, strokeWidth: 1}),
    StitchLine({x1: -21, y1: -10, x2: 21, y2: -10, color: '#B38A63'}),
  );
}

export function TravelBundle({id = 'lk', x, y, scale = 1}) {
  return G(
    {transform: `translate(${x} ${y}) scale(${scale})`},
    ContactShadow({id, x: 0, y: 2, rx: 42, ry: 9}),
    R(-38, -46, 68, 44, '#694736', {rx: 7, stroke: PAL.ink, strokeWidth: 2}),
    R(-31, -38, 54, 28, '#835B42', {rx: 4, stroke: '#B48B64', strokeWidth: 1.4}),
    L(-18, -46, -18, -2, PAL.linen, {strokeWidth: 3}),
    L(11, -46, 11, -2, PAL.linen, {strokeWidth: 3}),
    G(
      {transform: 'translate(5 -51) rotate(-5)'},
      R(-35, -9, 72, 16, PAL.cinnabarDark, {rx: 8, stroke: PAL.ink, strokeWidth: 1.8}),
      El(35, -1, 6, 8, PAL.cinnabar, {stroke: PAL.ink, strokeWidth: 1.2}),
      P('M 34 -5 A 4 4 0 1 1 34 3', 'none', {stroke: PAL.marigold, strokeWidth: 1.3}),
      L(-14, -9, -14, 7, PAL.marigold, {strokeWidth: 2.5}),
      L(15, -9, 15, 7, PAL.turquoise, {strokeWidth: 2.5}),
    ),
  );
}

export function GlazedEwer({id = 'lk', x, y, scale = 1, tilt = 0}) {
  return G(
    {transform: `translate(${x} ${y}) scale(${scale}) rotate(${tilt})`},
    P('M 25 -82 Q 62 -80 58 -45 Q 55 -19 30 -18', 'none', {
      stroke: PAL.ink,
      strokeWidth: 10,
      strokeLinecap: 'round',
    }),
    P('M 25 -82 Q 60 -79 55 -45 Q 52 -22 30 -20', 'none', {
      stroke: '#2A8B8E',
      strokeWidth: 6,
      strokeLinecap: 'round',
    }),
    P('M -14 -102 L -10 -82 Q -34 -63 -31 -33 Q -27 -6 0 -3 Q 27 -6 31 -33 Q 34 -63 10 -82 L 14 -102 Z', paint(id, 'glaze'), {
      stroke: PAL.ink,
      strokeWidth: 2,
    }),
    P('M -14 -102 L -10 -82 Q -34 -63 -31 -33 Q -27 -6 0 -3 Q 27 -6 31 -33 Q 34 -63 10 -82 L 14 -102 Z', paint(id, 'crackle')),
    P('M -13 -94 L -36 -88 Q -47 -85 -49 -93 L -17 -103 Z', paint(id, 'glaze'), {
      stroke: PAL.ink,
      strokeWidth: 1.8,
    }),
    El(0, -103, 16, 5, '#63CFC4', {stroke: PAL.ink, strokeWidth: 1.6}),
    El(0, -3, 23, 5, '#164E59', {stroke: PAL.ink, strokeWidth: 1.6}),
    P('M -28 -48 Q 0 -38 28 -48 L 29 -36 Q 0 -27 -29 -36 Z', PAL.indigo, {
      stroke: PAL.marigold,
      strokeWidth: 1.3,
    }),
    Diamond({x: -12, y: -41, size: 6, outer: PAL.cinnabar, inner: PAL.marigold}),
    Diamond({x: 5, y: -41, size: 6, outer: PAL.cinnabar, inner: PAL.marigold}),
    Diamond({x: 20, y: -42, size: 5, outer: PAL.cinnabar, inner: PAL.marigold}),
    P('M -12 -76 Q -23 -56 -19 -24', 'none', {stroke: rgba(PAL.ivory, 0.48), strokeWidth: 3, strokeLinecap: 'round'}),
  );
}

export function CopperBasin({id = 'lk', x, y, scale = 1, frame = 0, active = 0}) {
  const ripple = (frame % 36) / 36;
  return G(
    {transform: `translate(${x} ${y}) scale(${scale})`},
    El(0, 5, 66, 13, rgba(PAL.ink, 0.30)),
    P('M -64 -22 Q -56 9 0 12 Q 56 9 64 -22 Z', paint(id, 'copper'), {
      stroke: PAL.ink,
      strokeWidth: 2,
    }),
    El(0, -22, 65, 17, '#D69267', {stroke: PAL.ink, strokeWidth: 2}),
    El(0, -21, 56, 12, paint(id, 'water')),
    El(0, -21, 22 + ripple * 26, 4 + ripple * 5, 'none', {
      stroke: rgba(PAL.ivory, (1 - ripple) * 0.7 * (0.35 + active * 0.65)),
      strokeWidth: 1.8,
    }),
    P('M -46 -12 Q 0 2 46 -12', 'none', {stroke: rgba(PAL.marigold, 0.55), strokeWidth: 2}),
    L(-38, 10, -42, 18, '#4B3028', {strokeWidth: 5, strokeLinecap: 'round'}),
    L(38, 10, 42, 18, '#4B3028', {strokeWidth: 5, strokeLinecap: 'round'}),
  );
}

export function PouringWater({id = 'lk', x1, y1, x2, y2, amount = 1, frame = 0}) {
  if (amount <= 0.02) return null;
  const sway = wave(frame, 24) * 1.5;
  const d = `M ${x1} ${y1} C ${x1 - 4} ${lerp(y1, y2, 0.35)} ${x2 + sway} ${lerp(y1, y2, 0.72)} ${x2} ${y2}`;
  return G(
    {opacity: clamp01(amount)},
    strokePath(d, rgba(PAL.turquoiseDark, 0.45), 9),
    strokePath(d, paint(id, 'water'), 6),
    strokePath(`M ${x1 - 1} ${y1} Q ${x1 - 2} ${(y1 + y2) / 2} ${x2 - 1} ${y2}`, rgba(PAL.ivory, 0.75), 1.6),
    El(x2, y2 + 2, 12 + amount * 7, 3.5, 'none', {stroke: PAL.ivory, strokeWidth: 1.8, strokeOpacity: 0.75}),
  );
}

export function EastHorizon({x, y, progress = 0, label = 'TIMUR'}) {
  const p = clamp01(progress);
  return G(
    {transform: `translate(${x} ${y})`},
    L(-120, 0, 120, 0, rgba(PAL.marigold, 0.35 + p * 0.5), {strokeWidth: 2}),
    P('M -90 0 A 90 90 0 0 1 90 0', 'none', {
      stroke: rgba(PAL.coral, 0.25 + p * 0.55),
      strokeWidth: 3,
      strokeDasharray: `${(p * 280).toFixed(1)} 300`,
    }),
    L(0, -8, 0, -46, PAL.marigold, {strokeWidth: 2}),
    Poly([[0, -54], [-6, -43], [6, -43]], PAL.marigold),
    T(0, -66, label, {
      textAnchor: 'middle',
      fontSize: 18,
      fontWeight: 800,
      letterSpacing: 3,
      fill: PAL.marigold,
    }),
  );
}

export function OldCampTrace({x, y, active = 1}) {
  return G(
    {transform: `translate(${x} ${y})`, opacity: 0.35 + active * 0.5},
    El(0, 0, 95, 24, 'none', {
      stroke: PAL.linen,
      strokeWidth: 2,
      strokeDasharray: '8 7',
    }),
    R(-92, -6, 8, 12, '#4C342B', {rx: 2}),
    R(84, -6, 8, 12, '#4C342B', {rx: 2}),
    T(0, 38, 'TEMPAT SEMULA', {
      textAnchor: 'middle',
      fontSize: 16,
      fontWeight: 800,
      letterSpacing: 2,
      fill: PAL.linen,
    }),
  );
}

export {transformAt};

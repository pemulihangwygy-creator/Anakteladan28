import {
  C,
  ContactShadow,
  Diamond,
  E,
  El,
  G,
  KilimBand,
  L,
  Mashrabiya,
  P,
  PAL,
  Poly,
  R,
  StitchLine,
  T,
  Tassels,
  paint,
  polyPath,
  roundedArch,
  strokePath,
} from './svg-kit.mjs';
import {PrayerRug} from './subject-rigs.mjs';
import {breath, clamp01, lerp, rgba, wave} from './motion.mjs';

function modernHead({x, y, angle = 0, cap = false, eyes = 'open', skin = '#9A674B'}) {
  return G(
    {transform: `translate(${x} ${y}) rotate(${angle})`},
    R(-7, 9, 14, 13, skin, {rx: 4}),
    P('M -14 -8 Q -14 -24 1 -25 Q 16 -23 16 -7 L 14 7 Q 5 16 -5 12 Q -14 8 -14 -8 Z', skin, {
      stroke: PAL.ink,
      strokeWidth: 1.6,
    }),
    P('M -15 -9 Q -17 -27 2 -29 Q 17 -26 17 -11 Q 7 -17 -2 -16 Q -10 -13 -15 -9 Z', '#18202B'),
    cap ? G(
      null,
      P('M -15 -15 Q -13 -29 1 -30 Q 15 -28 17 -15 Q 1 -19 -15 -15 Z', PAL.ivory, {
        stroke: PAL.ink,
        strokeWidth: 1.3,
      }),
      StitchLine({x1: -11, y1: -18, x2: 13, y2: -18, color: PAL.turquoiseDark, width: 1.2}),
    ) : null,
    eyes === 'closed'
      ? strokePath('M 5 -6 Q 9 -3 13 -6', PAL.ink, 1.7)
      : G(null, strokePath('M 5 -7 L 12 -7', PAL.ink, 1.4), C(10, -7, 1.3, PAL.ink)),
    strokePath('M 13 -7 Q 18 -2 14 0', '#C08A67', 1.5),
    strokePath('M 9 5 Q 12 6 14 4', '#4A2B26', 1.3),
    C(-12, -2, 3, '#B47D5C', {stroke: PAL.ink, strokeWidth: 1}),
  );
}

function modernLimb(points, color, width = 12) {
  return G(
    null,
    strokePath(polyPath(points), rgba(PAL.ink, 0.65), width + 3),
    strokePath(polyPath(points), color, width),
  );
}

export function ModernMan({
  id = 'lk',
  x = 0,
  y = 0,
  scale = 1,
  flip = false,
  pose = 'stand',
  frame = 0,
  cap = false,
  shirt = PAL.turquoiseDark,
  trousers = PAL.indigo,
  phase = 0,
}) {
  const b = breath(frame, phase);
  const skin = '#9A674B';
  let content;
  if (pose === 'bow') {
    content = G(
      null,
      ContactShadow({id, rx: 34, ry: 8}),
      modernLimb([[-9, -82], [-12, -42], [-14, -4]], '#142B49', 13),
      modernLimb([[9, -82], [12, -42], [15, -4]], trousers, 13),
      El(-12, -1, 11, 4, '#2D2422'),
      El(17, -1, 11, 4, '#2D2422'),
      G(
        {transform: 'translate(0 -82) rotate(72)'},
        P('M -20 0 Q -23 -40 -19 -74 Q 0 -82 20 -74 L 22 0 Z', shirt, {stroke: PAL.ink, strokeWidth: 2}),
        modernLimb([[16, -67], [22, -40], [18, -7]], shirt, 11),
        C(18, -5, 5.5, skin),
        modernHead({x: 0, y: -90, angle: 4, cap, eyes: 'closed', skin}),
      ),
    );
  } else if (pose === 'prostrate') {
    content = G(
      null,
      ContactShadow({id, x: 4, rx: 52, ry: 8}),
      P('M -44 -5 Q -46 -22 -26 -27 L -2 -22 L 8 -5 Z', trousers, {stroke: PAL.ink, strokeWidth: 1.8}),
      P(`M -26 -25 Q -8 ${-59 + b} 18 ${-54 + b} L 38 -14 L 20 -6 L -12 -12 Z`, shirt, {
        stroke: PAL.ink,
        strokeWidth: 2,
      }),
      modernLimb([[13, -49], [34, -31], [48, -7]], shirt, 11),
      C(50, -6, 5, skin),
      modernHead({x: 43, y: -16, angle: 75, cap, eyes: 'closed', skin}),
    );
  } else if (pose === 'sit') {
    content = G(
      null,
      ContactShadow({id, x: 8, rx: 42, ry: 8}),
      P('M -18 -42 L 34 -30 L 48 -5 L -8 -6 Z', trousers, {stroke: PAL.ink, strokeWidth: 2}),
      P('M -22 -45 Q -25 -86 -18 -116 Q 0 -124 20 -113 L 22 -44 Z', shirt, {stroke: PAL.ink, strokeWidth: 2}),
      modernLimb([[16, -108], [31, -77], [20, -58]], shirt, 11),
      C(20, -57, 5, skin),
      modernHead({x: -2, y: -136, angle: -6, cap, skin}),
    );
  } else {
    const wash = pose === 'wash';
    const pray = pose === 'pray';
    const walk = pose === 'walk' ? Math.sin(frame * 0.22 + phase) : 0;
    const handL = wash ? [38, -103] : pray ? [4, -113] : [-29 - walk * 8, -78];
    const handR = wash ? [48, -111] : pray ? [-3, -111] : [29 + walk * 8, -78];
    content = G(
      null,
      ContactShadow({id, rx: 32, ry: 8}),
      modernLimb([[-10, -82], [-13 - walk * 10, -43], [-15 - walk * 16, -4]], '#10233F', 13),
      modernLimb([[10, -82], [13 + walk * 10, -43], [15 + walk * 16, -4]], trousers, 13),
      El(-13 - walk * 16, -1, 11, 4, '#2D2422'),
      El(18 + walk * 16, -1, 11, 4, '#2D2422'),
      P(`M -22 -82 L ${-23 - b * 0.3} -139 Q 0 -149 ${23 + b * 0.3} -139 L 22 -82 Q 0 -77 -22 -82 Z`, shirt, {
        stroke: PAL.ink,
        strokeWidth: 2,
      }),
      P('M 3 -143 L 20 -138 L 19 -84 L 7 -81 Z', rgba(PAL.ink, 0.18)),
      cap ? StitchLine({x1: 0, y1: -136, x2: 0, y2: -86, color: PAL.marigold, width: 1.4}) : null,
      modernLimb([[-19, -134], wash ? [18, -120] : [-29, -108], handL], shirt, 11),
      C(handL[0], handL[1], 5.2, skin, {stroke: PAL.ink, strokeWidth: 1}),
      modernLimb([[19, -134], wash ? [30, -126] : [29, -108], handR], shirt, 11.5),
      C(handR[0], handR[1], 5.3, skin, {stroke: PAL.ink, strokeWidth: 1}),
      modernHead({x: 0, y: -164, angle: wash ? 9 : pray ? 5 : 0, cap, skin}),
    );
  }
  return G(
    {
      transform: `translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`,
      'data-subject': 'ModernMan',
    },
    content,
  );
}

export function AnalogClock({x, y, scale = 1, minuteAngle = 12, hourAngle = 182, ringing = 0, accent = PAL.cinnabar}) {
  return G(
    {transform: `translate(${x} ${y}) scale(${scale})`},
    El(0, 4, 28, 6, rgba(PAL.ink, 0.3)),
    P('M -20 -32 L -30 -43 Q -20 -52 -10 -44 Z', accent, {stroke: PAL.ink, strokeWidth: 1.5}),
    P('M 20 -32 L 30 -43 Q 20 -52 10 -44 Z', accent, {stroke: PAL.ink, strokeWidth: 1.5}),
    L(-17, -5, -22, 3, PAL.ink, {strokeWidth: 4, strokeLinecap: 'round'}),
    L(17, -5, 22, 3, PAL.ink, {strokeWidth: 4, strokeLinecap: 'round'}),
    C(0, -24, 26, accent, {stroke: PAL.ink, strokeWidth: 2}),
    C(0, -24, 21, PAL.ivory, {stroke: PAL.marigold, strokeWidth: 1.4}),
    L(0, -41, 0, -37, PAL.ink, {strokeWidth: 1.8}),
    L(17, -24, 13, -24, PAL.ink, {strokeWidth: 1.8}),
    L(0, -7, 0, -11, PAL.ink, {strokeWidth: 1.8}),
    L(-17, -24, -13, -24, PAL.ink, {strokeWidth: 1.8}),
    L(0, -24, Math.sin((hourAngle * Math.PI) / 180) * 10, -24 - Math.cos((hourAngle * Math.PI) / 180) * 10, PAL.ink, {
      strokeWidth: 3,
      strokeLinecap: 'round',
    }),
    L(0, -24, Math.sin((minuteAngle * Math.PI) / 180) * 15, -24 - Math.cos((minuteAngle * Math.PI) / 180) * 15, PAL.cinnabarDark, {
      strokeWidth: 2,
      strokeLinecap: 'round',
    }),
    C(0, -24, 2.5, PAL.cinnabar),
  );
}

export function PhoneAlarm({x, y, scale = 1, active = 1, label = 'SUBUH'}) {
  return G(
    {transform: `translate(${x} ${y}) scale(${scale})`},
    El(0, 3, 24, 5, rgba(PAL.ink, 0.35)),
    R(-18, -58, 36, 58, '#111927', {rx: 6, stroke: '#38465B', strokeWidth: 2}),
    R(-14, -51, 28, 42, active > 0.2 ? '#173F59' : '#1D2738', {rx: 3}),
    C(0, -33, 8, 'none', {stroke: active > 0.2 ? PAL.marigold : PAL.slate, strokeWidth: 2}),
    L(0, -33, 0, -39, PAL.marigold, {strokeWidth: 1.8, strokeLinecap: 'round'}),
    L(0, -33, 5, -31, PAL.marigold, {strokeWidth: 1.8, strokeLinecap: 'round'}),
    T(0, -17, label, {textAnchor: 'middle', fontSize: 6.5, fontWeight: 800, fill: PAL.ivory, letterSpacing: 0.5}),
    L(-6, -5, 6, -5, '#5C6B7D', {strokeWidth: 1.5, strokeLinecap: 'round'}),
    active > 0.2 ? G(
      {opacity: active},
      P('M -27 -48 Q -33 -38 -28 -27 M 27 -48 Q 33 -38 28 -27', 'none', {
        stroke: PAL.marigold,
        strokeWidth: 2,
        strokeLinecap: 'round',
      }),
    ) : null,
  );
}

export function BedroomWindow({id = 'lk', x, y, width = 290, height = 350, sun = 1, blind = 0.35}) {
  const slats = [];
  const visibleSlats = Math.round(10 * clamp01(blind));
  for (let index = 0; index < visibleSlats; index += 1) {
    slats.push(R(12, 14 + index * 16, width - 24, 7, '#8A674A', {
      key: index,
      stroke: '#4D382D',
      strokeWidth: 1,
      opacity: 0.9,
    }));
  }
  return G(
    {transform: `translate(${x} ${y})`},
    R(-12, -12, width + 24, height + 24, '#4E352B', {rx: 4, stroke: PAL.ink, strokeWidth: 2}),
    R(0, 0, width, height, paint(id, 'sky-dawn')),
    C(width * 0.68, height * 0.64, 46 + sun * 14, paint(id, 'sun-halo')),
    C(width * 0.68, height * 0.64, 30, PAL.ivory, {opacity: clamp01(sun)}),
    P(`M 0 ${height * 0.78} Q ${width * 0.3} ${height * 0.68} ${width * 0.55} ${height * 0.8} T ${width} ${height * 0.75} L ${width} ${height} L 0 ${height} Z`, '#5F4E57'),
    L(width / 2, 0, width / 2, height, '#5B3E30', {strokeWidth: 10}),
    L(0, height * 0.52, width, height * 0.52, '#5B3E30', {strokeWidth: 9}),
    ...slats,
    L(width - 24, 10, width - 24, height * 0.62, PAL.linen, {strokeWidth: 2}),
    C(width - 24, height * 0.64, 4, PAL.marigold),
    R(-20, height, width + 40, 16, paint(id, 'teak'), {rx: 3, stroke: PAL.ink, strokeWidth: 2}),
  );
}

export function TeakBed({id = 'lk', x, y, width = 500, wake = 0, frame = 0}) {
  const b = breath(frame, 12) * (1 - wake) * 2;
  return G(
    {transform: `translate(${x} ${y})`},
    El(width * 0.5, 14, width * 0.53, 22, rgba(PAL.ink, 0.32)),
    R(-8, -250, 36, 250, paint(id, 'teak'), {rx: 8, stroke: PAL.ink, strokeWidth: 2}),
    R(20, -212, 105, 150, 'none', {stroke: '#7B5742', strokeWidth: 8, rx: 8}),
    Diamond({x: 72, y: -142, size: 30, outer: '#7B5742', inner: PAL.turquoiseDark}),
    R(12, -98, width, 92, '#D9CBB0', {rx: 16, stroke: PAL.ink, strokeWidth: 2}),
    R(6, -34, width + 14, 44, paint(id, 'teak'), {rx: 5, stroke: PAL.ink, strokeWidth: 2}),
    R(18, 6, 22, 24, '#3E2A24', {rx: 3}),
    R(width - 6, 6, 22, 24, '#3E2A24', {rx: 3}),
    G({opacity: 1 - clamp01(wake * 1.4)},
      P('M 62 -104 Q 100 -126 142 -104 Q 144 -84 116 -80 L 62 -84 Z', PAL.ivory, {
        stroke: '#A89679',
        strokeWidth: 1.8,
      }),
      modernHead({x: 125, y: -104, angle: -62, eyes: 'closed'}),
      P(`M 146 -100 Q 210 ${-126 + b} 300 ${-108 + b} L ${width - 12} -92 L ${width - 12} -28 L 146 -30 Z`, PAL.indigo, {
        stroke: PAL.ink,
        strokeWidth: 2,
      }),
      KilimBand({x: 158, y: -80, width: width - 182, height: 30, step: 38}),
      StitchLine({x1: 160, y1: -40, x2: width - 22, y2: -40, color: PAL.turquoise}),
    ),
    wake > 0.05 ? G(
      {opacity: clamp01(wake)},
      P('M 62 -104 Q 100 -126 142 -104 Q 144 -84 116 -80 L 62 -84 Z', PAL.ivory, {stroke: '#A89679', strokeWidth: 1.8}),
      ModernMan({id, x: 152, y: -38, scale: 0.92, pose: 'sit', frame, shirt: '#2C7D7B'}),
      P(`M 232 -62 Q 330 -88 ${width - 8} -70 L ${width - 8} -28 L 224 -28 Z`, PAL.indigo, {stroke: PAL.ink, strokeWidth: 2}),
      KilimBand({x: 250, y: -60, width: width - 270, height: 24, step: 34}),
    ) : null,
  );
}

export function AlarmDresser({id = 'lk', x, y, scale = 1, frame = 0, ring = 0, secondAlarm = 1}) {
  const jitter = ring > 0.2 ? wave(frame, 6) * 2.2 * ring : 0;
  return G(
    {transform: `translate(${x} ${y}) scale(${scale})`},
    El(80, 6, 98, 13, rgba(PAL.ink, 0.3)),
    R(0, -126, 162, 126, paint(id, 'teak'), {rx: 5, stroke: PAL.ink, strokeWidth: 2}),
    L(8, -83, 154, -83, '#2E211E', {strokeWidth: 2}),
    L(8, -42, 154, -42, '#2E211E', {strokeWidth: 2}),
    R(66, -108, 30, 5, '#B4875D', {rx: 2}),
    R(66, -66, 30, 5, '#B4875D', {rx: 2}),
    R(66, -25, 30, 5, '#B4875D', {rx: 2}),
    G(
      {transform: `translate(${jitter} 0)`},
      AnalogClock({x: 42, y: -128, scale: 1.05, minuteAngle: 30, hourAngle: 140, ringing: ring, accent: PAL.cinnabar}),
      PhoneAlarm({x: 112, y: -128, scale: 1.05, active: secondAlarm}),
      ring > 0.2 ? R(-10, -208, 182, 88, 'none', {
        rx: 14,
        stroke: PAL.marigold,
        strokeWidth: 3,
        strokeOpacity: ring * 0.85,
      }) : null,
    ),
  );
}

export function ModernSink({id = 'lk', x, y, scale = 1, frame = 0, water = 1}) {
  const ripple = (frame % 30) / 30;
  return G(
    {transform: `translate(${x} ${y}) scale(${scale})`},
    R(-74, -12, 148, 88, '#C9D5D0', {rx: 10, stroke: PAL.ink, strokeWidth: 2}),
    El(0, -12, 76, 22, '#EEF3EC', {stroke: '#7C918E', strokeWidth: 2}),
    El(0, -10, 56, 13, '#8AC8C4', {opacity: 0.75}),
    El(0, -10, 12 + ripple * 28, 3 + ripple * 5, 'none', {
      stroke: rgba(PAL.ivory, (1 - ripple) * water),
      strokeWidth: 1.8,
    }),
    P('M -8 -34 L -8 -68 Q -8 -80 8 -80 L 28 -80 L 28 -68', 'none', {
      stroke: '#A9BEC0',
      strokeWidth: 9,
      strokeLinecap: 'round',
    }),
    P('M -8 -34 L -8 -68 Q -8 -80 8 -80 L 28 -80', 'none', {
      stroke: '#E4F0EC',
      strokeWidth: 3,
      strokeLinecap: 'round',
    }),
    water > 0.05 ? L(28, -66, 28, -12, paint(id, 'water'), {
      strokeWidth: 7 * water,
      strokeLinecap: 'round',
    }) : null,
    C(28, -9, 8, PAL.ivory, {opacity: 0.7 * water}),
  );
}

export function BedroomShell({
  id = 'lk',
  frame = 0,
  sun = 1,
  wake = 0,
  showDresser = true,
  ring = 0,
  showPerson = null,
  showPrayer = false,
  distance = 0,
}) {
  return G(
    null,
    R(0, 0, 1080, 1120, '#17304B'),
    R(0, 0, 1080, 1120, paint(id, 'linen'), {opacity: 0.08}),
    R(0, 720, 1080, 400, '#11253E'),
    KilimBand({x: 0, y: 710, width: 1080, height: 34, step: 54, opacity: 0.72}),
    L(0, 1118, 1080, 1118, '#0B182C', {strokeWidth: 10}),
    Poly([[0, 1120], [1080, 1120], [1080, 1920], [0, 1920]], paint(id, 'floor-tile')),
    forPerspectiveLines(),
    BedroomWindow({id, x: 610, y: 255, width: 315, height: 360, sun, blind: lerp(0.8, 0.25, sun)}),
    Poly([[630, 610], [905, 610], [610, 1370], [210, 1370]], rgba(PAL.marigold, 0.10 + sun * 0.13)),
    Poly([[705, 615], [760, 615], [440, 1320], [365, 1320]], rgba(PAL.ivory, 0.05 + sun * 0.06)),
    TeakBed({id, x: 70, y: 1245, width: 510, wake, frame}),
    showDresser ? AlarmDresser({id, x: 810, y: 1175, scale: 1.08, frame, ring, secondAlarm: 1}) : null,
    distance > 0.05 ? G(
      {opacity: distance},
      P('M 600 1320 Q 720 1370 835 1305', 'none', {
        stroke: PAL.marigold,
        strokeWidth: 3,
        strokeDasharray: '9 7',
      }),
      Poly([[844, 1300], [829, 1298], [834, 1312]], PAL.marigold),
      R(620, 1350, 210, 38, PAL.night, {rx: 19, stroke: PAL.marigold, strokeWidth: 1.5}),
      T(725, 1376, 'JAUH DARI KASUR', {
        textAnchor: 'middle',
        fontSize: 17,
        fontWeight: 800,
        letterSpacing: 1.5,
        fill: PAL.marigold,
      }),
    ) : null,
    showPrayer ? G(
      null,
      PrayerRug({id, x: 630, y: 1205, width: 120, height: 205, tone: 'turquoise'}),
      ModernMan({id, x: 690, y: 1375, scale: 1.05, pose: 'pray', frame, cap: true, shirt: PAL.ivory}),
    ) : null,
    showPerson,
  );
}

function forPerspectiveLines() {
  return G(
    null,
    L(540, 1120, 380, 1650, rgba(PAL.clay, 0.24), {strokeWidth: 2}),
    L(540, 1120, 700, 1650, rgba(PAL.clay, 0.24), {strokeWidth: 2}),
    L(300, 1120, 40, 1650, rgba(PAL.clay, 0.24), {strokeWidth: 2}),
    L(780, 1120, 1040, 1650, rgba(PAL.clay, 0.24), {strokeWidth: 2}),
    L(0, 1250, 1080, 1250, rgba(PAL.clay, 0.22), {strokeWidth: 2}),
    L(0, 1430, 1080, 1430, rgba(PAL.clay, 0.22), {strokeWidth: 2}),
  );
}

export function FoldedSajadah({x, y, scale = 1}) {
  return G(
    {transform: `translate(${x} ${y}) scale(${scale})`},
    R(-44, -30, 88, 28, PAL.turquoiseDark, {rx: 4, stroke: PAL.ink, strokeWidth: 1.8}),
    KilimBand({x: -40, y: -24, width: 80, height: 15, step: 20}),
    Tassels({x: -40, y: -2, width: 80, count: 8, length: 7, color: PAL.linen}),
  );
}

export function Doorway({id = 'lk', x, y, width = 210, height = 460, open = 0.6}) {
  return G(
    {transform: `translate(${x} ${y})`},
    P(roundedArch(0, 0, width, height), '#0A172B', {stroke: '#5A3E31', strokeWidth: 14}),
    P(roundedArch(12, 14, width - 24, height - 14), rgba(PAL.marigold, 0.08 + open * 0.12)),
    Mashrabiya({id, x: width * (1 - open * 0.55), y: 30, width: width * open * 0.42, height: height - 40, color: '#4F372E', stroke: 4}),
    C(width * 0.78, height * 0.55, 5, PAL.marigold),
  );
}

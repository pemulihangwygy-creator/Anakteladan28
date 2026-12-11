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
  Tassels,
  paint,
  polyPath,
  strokePath,
} from './svg-kit.mjs';
import {breath, clamp01, gait, lerp, rgba, transformAt} from './motion.mjs';

const ROBES = {
  bilal: {
    main: '#1B4967',
    shade: '#102F49',
    light: '#2B6882',
    trim: '#39B8AE',
    sash: '#D8C8AC',
    wrap: '#EEE4CE',
    wrapShade: '#C9B998',
    skin: '#5B392D',
    skinLight: '#79503D',
    beard: '#161B23',
  },
  cinnabar: {
    main: '#A94436',
    shade: '#743029',
    light: '#CA6250',
    trim: '#F0C778',
    sash: '#254E5A',
    wrap: '#E4D5B8',
    wrapShade: '#BFA984',
    skin: '#946247',
    skinLight: '#B27D5B',
    beard: '#2C2423',
  },
  palm: {
    main: '#245C58',
    shade: '#173E3E',
    light: '#3A7A6E',
    trim: '#D9553F',
    sash: '#C59A6B',
    wrap: '#D9C9AA',
    wrapShade: '#AC9674',
    skin: '#7B503D',
    skinLight: '#9B6B50',
    beard: '#201D20',
  },
  plum: {
    main: '#563F62',
    shade: '#392B46',
    light: '#755A7E',
    trim: '#39B8AE',
    sash: '#B77A55',
    wrap: '#E9DCC2',
    wrapShade: '#BDAA89',
    skin: '#A46F50',
    skinLight: '#C08B67',
    beard: '#3A2B27',
  },
  sand: {
    main: '#9B7658',
    shade: '#6D503F',
    light: '#BC9570',
    trim: '#1F7776',
    sash: '#7E352E',
    wrap: '#E7D9BC',
    wrapShade: '#B8A27E',
    skin: '#875941',
    skinLight: '#A97656',
    beard: '#272123',
  },
};

function twoBone(start, target, lengthA, lengthB, bend = 1) {
  const dx = target[0] - start[0];
  const dy = target[1] - start[1];
  const rawDistance = Math.hypot(dx, dy);
  const distance = Math.max(2, Math.min(lengthA + lengthB - 0.5, rawDistance));
  const ux = rawDistance ? dx / rawDistance : 0;
  const uy = rawDistance ? dy / rawDistance : 1;
  const along = (lengthA * lengthA - lengthB * lengthB + distance * distance) / (2 * distance);
  const height = Math.sqrt(Math.max(0, lengthA * lengthA - along * along));
  return [
    start[0] + ux * along - uy * height * bend,
    start[1] + uy * along + ux * height * bend,
  ];
}

function limbPath(points, width, color, underColor = PAL.ink) {
  const d = polyPath(points);
  return G(
    null,
    strokePath(d, rgba(underColor, 0.65), width + 3),
    strokePath(d, color, width),
    strokePath(d, rgba(PAL.ivory, 0.16), Math.max(1.5, width * 0.22), {
      transform: `translate(${-width * 0.18} 0)`,
    }),
  );
}

function sandal(x, y, angle = 0, scale = 1) {
  return G(
    {transform: `translate(${x} ${y}) rotate(${angle}) scale(${scale})`},
    P('M -10 -4 Q -3 -8 10 -4 Q 15 -2 13 2 L -9 2 Q -13 0 -10 -4 Z', '#3A2823', {
      stroke: PAL.ink,
      strokeWidth: 1.4,
    }),
    strokePath('M -5 -4 Q 1 -1 8 -4', '#A87955', 2),
    L(-8, 3, 13, 3, '#1B1718', {strokeWidth: 2, strokeLinecap: 'round'}),
  );
}

function hand(x, y, angle, skin, skinLight, scale = 1) {
  return G(
    {transform: `translate(${x} ${y}) rotate(${angle}) scale(${scale})`},
    P('M -5 -5 Q 2 -8 7 -3 L 9 4 Q 4 8 -3 6 Q -7 2 -5 -5 Z', skin, {
      stroke: PAL.ink,
      strokeWidth: 1.2,
    }),
    strokePath('M 1 -2 L 6 2 M -1 1 L 4 5', skinLight, 1.1),
  );
}

function turbanHead(style, {
  droop = 0,
  eyes = 'open',
  mouth = 'calm',
  back = false,
  beard = true,
} = {}) {
  const eyePath = eyes === 'closed'
    ? 'M 5 -7 Q 9 -4 13 -7'
    : 'M 6 -8 Q 9 -10 12 -8';
  return G(
    {transform: `rotate(${droop})`},
    P('M -12 10 L -11 19 L 9 19 L 10 9 Z', style.skin, {stroke: PAL.ink, strokeWidth: 1.3}),
    P('M -14 -12 Q -13 -27 2 -29 Q 16 -27 17 -11 L 15 5 Q 8 15 -3 13 Q -14 9 -14 -12 Z', style.skin, {
      stroke: PAL.ink,
      strokeWidth: 1.6,
    }),
    P('M 4 -25 Q 15 -21 16 -10 L 14 3 Q 10 9 5 10 Q 10 1 8 -8 Z', style.skinLight, {opacity: 0.48}),
    back ? G(
      null,
      P('M -14 -12 Q 0 -20 16 -10 L 15 5 Q 1 12 -13 5 Z', style.wrapShade),
      P('M 5 6 L 15 20 L 8 22 L 0 9 Z', style.wrap, {stroke: PAL.ink, strokeWidth: 1.1}),
      P('M -3 7 L -8 22 L -14 19 L -10 5 Z', style.wrapShade, {stroke: PAL.ink, strokeWidth: 1.1}),
    ) : G(
      null,
      C(15, -4, 3.2, style.skinLight, {stroke: PAL.ink, strokeWidth: 1}),
      strokePath('M 13 -9 Q 18 -5 15 -1', style.skinLight, 1.5),
      strokePath(eyePath, PAL.ink, eyes === 'closed' ? 1.8 : 1.6),
      eyes === 'open' ? C(10, -8.2, 1.35, PAL.ink) : null,
      strokePath('M 5 -12 Q 10 -14 14 -11', style.beard, 1.7),
      beard ? P('M 14 -1 Q 15 9 7 15 Q -1 16 -6 10 Q 4 12 9 5 Z', style.beard, {opacity: 0.92}) : null,
      mouth === 'speak'
        ? El(11, 3, 2.6, 2, '#3B2020')
        : strokePath('M 9 3 Q 12 4 14 2', '#3B2020', 1.2),
    ),
    P('M -16 -15 Q -15 -31 1 -34 Q 17 -32 19 -17 Q 8 -22 -16 -15 Z', style.wrap, {
      stroke: PAL.ink,
      strokeWidth: 1.5,
    }),
    P('M -17 -17 Q -2 -24 19 -18 L 18 -13 Q 2 -18 -16 -12 Z', style.wrapShade, {
      stroke: PAL.ink,
      strokeWidth: 1.1,
    }),
    strokePath('M -10 -24 Q 1 -29 12 -24 M -6 -18 Q 4 -22 15 -19', rgba(PAL.ochre, 0.42), 1.2),
    P('M -15 -14 L -20 8 L -12 12 L -7 -14 Z', style.wrap, {
      stroke: PAL.ink,
      strokeWidth: 1.2,
    }),
    StitchLine({x1: -13, y1: -10, x2: -17, y2: 6, color: style.wrapShade, opacity: 0.8, width: 1.2}),
  );
}

function robeBody(style, {
  lean = 0,
  hemLeft = -27,
  hemRight = 28,
  hemY = -16,
  shoulderY = -157,
  hipY = -91,
  back = false,
  breathe = 0,
}) {
  const topWidth = 24 + breathe;
  const d = [
    `M ${-topWidth + lean} ${shoulderY + 4}`,
    `Q ${lean} ${shoulderY - 6} ${topWidth + lean} ${shoulderY + 4}`,
    `L ${22} ${hipY}`,
    `Q ${hemRight + 5} ${(hipY + hemY) / 2} ${hemRight} ${hemY}`,
    `Q 2 ${hemY + 6} ${hemLeft} ${hemY}`,
    `Q ${hemLeft - 3} ${(hipY + hemY) / 2} ${-22} ${hipY}`,
    'Z',
  ].join(' ');
  return G(
    null,
    P(d, style.main, {stroke: PAL.ink, strokeWidth: 2, strokeLinejoin: 'round'}),
    P(`M ${topWidth + lean - 3} ${shoulderY + 6} L ${21} ${hipY} Q ${hemRight} -55 ${hemRight} ${hemY} L 9 ${hemY + 2} Q 12 -92 7 ${shoulderY + 6} Z`, style.shade, {
      opacity: 0.68,
    }),
    P(`M ${-topWidth + lean + 4} ${shoulderY + 8} Q -12 -120 ${hemLeft + 9} ${hemY + 1} L ${hemLeft + 18} ${hemY + 2} Q -4 -112 ${-topWidth + lean + 11} ${shoulderY + 7} Z`, style.light, {
      opacity: 0.55,
    }),
    P(`M ${-22 + lean * 0.7} ${hipY - 4} Q 0 ${hipY + 2} ${22} ${hipY - 4} L ${22} ${hipY + 5} Q 0 ${hipY + 10} ${-22} ${hipY + 5} Z`, style.sash, {
      stroke: PAL.ink,
      strokeWidth: 1.2,
    }),
    P('M -18 -26 Q 0 -22 25 -27', 'none', {stroke: style.trim, strokeWidth: 2.2}),
    StitchLine({x1: hemLeft + 4, y1: hemY - 5, x2: hemRight - 4, y2: hemY - 5, color: style.trim}),
    strokePath(`M ${-7 + lean * 0.5} ${shoulderY + 12} Q -4 -112 -8 ${hemY - 8}`, rgba(PAL.ink, 0.36), 1.5),
    strokePath(`M ${10 + lean * 0.4} ${shoulderY + 15} Q 6 -105 14 ${hemY - 8}`, rgba(PAL.ivory, 0.18), 1.4),
    back
      ? strokePath(`M ${lean} ${shoulderY + 6} Q -2 -125 0 ${hipY - 6}`, rgba(PAL.ink, 0.3), 2)
      : G(
          null,
          P(`M ${-8 + lean} ${shoulderY + 1} L ${lean + 1} ${shoulderY + 18} L ${9 + lean} ${shoulderY + 1}`, 'none', {
            stroke: style.trim,
            strokeWidth: 2.2,
          }),
          P(`M ${-18 + lean} ${shoulderY + 8} Q -2 -116 ${16} ${hipY - 6}`, 'none', {
            stroke: rgba(style.trim, 0.75),
            strokeWidth: 3,
          }),
        ),
  );
}

function standingRig(style, {
  frame,
  pose,
  walkAmount,
  droop,
  eyes,
  mouth,
  back,
  phase,
  breathe,
}) {
  const cycle = gait(frame, walkAmount > 0.05 ? 1.15 : 0, phase);
  const w = walkAmount;
  const leftFoot = [-14 + cycle.frontA * w, -Math.max(0, -cycle.frontB) * 0.24 * w];
  const rightFoot = [14 + cycle.frontB * w, -Math.max(0, cycle.frontB) * 0.24 * w];
  const bob = cycle.bob * w;
  const hipL = [-10, -88 + bob];
  const hipR = [10, -88 + bob];
  const kneeL = twoBone(hipL, [leftFoot[0], leftFoot[1] - 5], 43, 42, 1);
  const kneeR = twoBone(hipR, [rightFoot[0], rightFoot[1] - 5], 43, 42, -1);
  const shoulderL = [-21, -150 + bob];
  const shoulderR = [21, -150 + bob];
  let handL = [-31 + cycle.backA * 0.45 * w, -96 + bob];
  let handR = [33 + cycle.frontA * 0.45 * w, -96 + bob];
  let bendL = -1;
  let bendR = 1;
  if (pose === 'lead') {
    handR = [56, -126 + bob];
    handL = [-26, -102 + bob];
  } else if (pose === 'pray') {
    handL = [5, -122 + bob];
    handR = [-3, -119 + bob];
    bendL = 1;
    bendR = -1;
  } else if (pose === 'iqamah') {
    handL = [-18, -186 + bob];
    handR = [18, -186 + bob];
    bendL = -1;
    bendR = 1;
  } else if (pose === 'wash') {
    handL = [42, -112 + bob];
    handR = [52, -118 + bob];
    bendL = 1;
    bendR = 1;
  } else if (pose === 'point') {
    handR = [58, -142 + bob];
  }
  const elbowL = twoBone(shoulderL, handL, 32, 31, bendL);
  const elbowR = twoBone(shoulderR, handR, 32, 31, bendR);
  return G(
    null,
    ContactShadow({x: 0, y: 2, rx: 34 + w * 8, ry: 8}),
    limbPath([hipR, kneeR, [rightFoot[0], rightFoot[1] - 4]], 11, style.shade),
    sandal(rightFoot[0], rightFoot[1], -cycle.frontB * 0.25 * w, 0.9),
    limbPath([hipL, kneeL, [leftFoot[0], leftFoot[1] - 4]], 11, style.main),
    sandal(leftFoot[0], leftFoot[1], -cycle.frontA * 0.25 * w, 0.9),
    limbPath([shoulderL, elbowL, handL], 13, style.shade),
    hand(handL[0], handL[1], -15, style.skin, style.skinLight, 0.82),
    G(
      {transform: `translate(0 ${bob})`},
      robeBody(style, {
        back,
        breathe: breathe * 0.7,
        hemLeft: -27 - Math.max(0, cycle.frontA) * 0.12 * w,
        hemRight: 28 + Math.max(0, cycle.frontB) * 0.12 * w,
      }),
      G({transform: `translate(0 -192) scale(0.94)`}, turbanHead(style, {droop, eyes, mouth, back})),
    ),
    limbPath([shoulderR, elbowR, handR], 13.5, style.main),
    P(`M ${handR[0] - 6} ${handR[1] - 8} L ${handR[0] + 5} ${handR[1] - 9}`, 'none', {
      stroke: style.trim,
      strokeWidth: 2,
    }),
    hand(handR[0], handR[1], 12, style.skin, style.skinLight, 0.84),
  );
}

function bowingRig(style, {back = false, breathe = 0}) {
  return G(
    null,
    ContactShadow({x: 2, y: 2, rx: 36, ry: 8}),
    limbPath([[8, -87], [13, -47], [17, -5]], 11, style.shade),
    sandal(18, 0, 0, 0.9),
    limbPath([[-8, -87], [-12, -47], [-15, -5]], 11, style.main),
    sandal(-14, 0, 0, 0.9),
    P('M -18 -90 Q -14 -52 -19 -23 Q 0 -18 23 -24 L 21 -86 Z', style.shade, {
      stroke: PAL.ink,
      strokeWidth: 1.8,
    }),
    G(
      {transform: 'translate(-4 -89) rotate(72)'},
      robeBody(style, {back, breathe: breathe * 0.5, hemY: -20, hemLeft: -22, hemRight: 22}),
      limbPath([[20, -148], [27, -115], [24, -70]], 12.5, style.main),
      hand(24, -68, 80, style.skin, style.skinLight, 0.8),
      G({transform: 'translate(0 -190) scale(0.92)'}, turbanHead(style, {droop: 5, back})),
    ),
  );
}

function prostrateRig(style, {phase = 0}) {
  const settleY = breath(phase) * 0.5;
  return G(
    null,
    ContactShadow({x: 8, y: 2, rx: 55, ry: 8}),
    P('M -42 -5 Q -48 -20 -31 -29 L -5 -31 L 10 -9 Z', style.shade, {stroke: PAL.ink, strokeWidth: 1.8}),
    sandal(-42, -4, -20, 0.85),
    P(`M -30 -28 Q -12 ${-67 + settleY} 15 ${-61 + settleY} L 40 -18 Q 12 -10 -15 -17 Z`, style.main, {
      stroke: PAL.ink,
      strokeWidth: 2,
    }),
    P('M -12 -58 Q 8 -58 25 -27 L 9 -20 Q -2 -40 -18 -42 Z', style.light, {opacity: 0.45}),
    limbPath([[12, -55], [36, -36], [51, -8]], 12, style.main),
    hand(52, -6, 0, style.skin, style.skinLight, 0.8),
    G({transform: 'translate(45 -19) rotate(76) scale(0.88)'}, turbanHead(style, {eyes: 'closed'})),
    StitchLine({x1: -20, y1: -29, x2: 25, y2: -22, color: style.trim}),
  );
}

function seatedRig(style, {
  frame,
  startled = 0,
  droop = 0,
  mouth = 'calm',
  phase = 0,
}) {
  const lift = startled;
  const torsoY = lerp(-42, -58, lift);
  const lean = lerp(-9, 4, lift);
  const headDroop = lerp(droop, -5, lift);
  const b = breath(frame, phase) * (1 - lift);
  const handBack = [-32, -4];
  const handFront = lift > 0.3 ? [22, -92 - lift * 18] : [38, -31];
  const elbowFront = twoBone([18 + lean, torsoY - 61], handFront, 30, 29, 1);
  return G(
    null,
    ContactShadow({x: 8, y: 2, rx: 52, ry: 9}),
    P('M -19 -35 Q 10 -43 39 -27 L 55 -7 Q 26 -2 -7 -8 Z', style.shade, {stroke: PAL.ink, strokeWidth: 1.8}),
    sandal(57, -4, -6, 0.9),
    sandal(42, -2, 4, 0.82),
    limbPath([[-17 + lean, torsoY - 55], [-29, -31], handBack], 12, style.shade),
    hand(handBack[0], handBack[1], -10, style.skin, style.skinLight, 0.8),
    G(
      {transform: `translate(${lean} ${torsoY + 91 + 58 * (1 - lift)})`},
      robeBody(style, {
        lean: lerp(-7, 2, lift),
        hemY: -49,
        hemLeft: -28,
        hemRight: 38,
        breathe: b,
      }),
      G({transform: 'translate(-5 -191) scale(0.93)'}, turbanHead(style, {
        droop: headDroop,
        eyes: lift > 0.4 ? 'open' : droop > 0.45 ? 'closed' : 'open',
        mouth,
      })),
    ),
    limbPath([[18 + lean, torsoY - 61], elbowFront, handFront], 12.5, style.main),
    hand(handFront[0], handFront[1], 18, style.skin, style.skinLight, 0.82),
  );
}

function sleepingRig(style, {frame, id, phase = 0, wake = 0}) {
  if (wake > 0.03) {
    return G(
      {style: {opacity: 1}},
      G({opacity: 1 - wake},
        P('M -62 -6 Q -52 -34 -18 -31 Q 15 -38 54 -14 L 62 -4 Z', style.main, {stroke: PAL.ink, strokeWidth: 1.8}),
      ),
      seatedRig(style, {frame, startled: wake, phase}),
    );
  }
  const b = breath(frame, phase) * 1.8;
  return G(
    null,
    ContactShadow({x: 0, y: 1, rx: 76, ry: 8, opacity: 0.28}),
    P('M -45 -18 Q -10 -33 48 -21 L 69 -6 L -42 -5 Z', style.shade, {stroke: PAL.ink, strokeWidth: 1.6}),
    P(`M -42 -17 Q -16 ${-43 + b} 22 ${-39 + b} Q 46 -34 65 -9 L 58 -4 L -40 -5 Z`, style.main, {
      stroke: PAL.ink,
      strokeWidth: 1.8,
    }),
    P(`M -28 -21 Q -8 ${-38 + b} 18 ${-35 + b} L 30 -8 L -24 -7 Z`, paint(id, 'linen'), {opacity: 0.8}),
    L(-19, -13, 50, -10, style.trim, {strokeWidth: 3}),
    Diamond({x: -2, y: -20, size: 8, outer: style.trim, inner: PAL.marigold}),
    Diamond({x: 22, y: -18, size: 8, outer: PAL.marigold, inner: style.trim}),
    Tassels({x: 55, y: -10, width: 10, count: 4, length: 9, color: PAL.linen, direction: 1}),
    sandal(66, -6, 18, 0.8),
    P('M -72 -7 Q -63 -16 -47 -11 L -45 -3 L -72 -2 Z', PAL.linen, {stroke: PAL.ink, strokeWidth: 1.2}),
    G({transform: 'translate(-55 -18) rotate(-72) scale(0.86)'}, turbanHead(style, {eyes: 'closed'})),
  );
}

export function Companion({
  id = 'lk',
  x = 0,
  y = 0,
  scale = 1,
  flip = false,
  rotate = 0,
  variant = 'cinnabar',
  pose = 'stand',
  frame = 0,
  walk = 0,
  droop = 0,
  startled = 0,
  wake = 0,
  eyes = 'open',
  mouth = 'calm',
  back = false,
  phase = 0,
  opacity = 1,
}) {
  const style = ROBES[variant] ?? ROBES.cinnabar;
  const b = breath(frame, phase);
  let body;
  if (pose === 'sleep') {
    body = sleepingRig(style, {frame, id, phase, wake});
  } else if (pose === 'sit' || pose === 'lean') {
    body = seatedRig(style, {frame, startled, droop, mouth, phase});
  } else if (pose === 'bow') {
    body = bowingRig(style, {back, breathe: b});
  } else if (pose === 'prostrate') {
    body = prostrateRig(style, {phase});
  } else {
    body = standingRig(style, {
      frame,
      pose,
      walkAmount: clamp01(walk),
      droop,
      eyes,
      mouth,
      back,
      phase,
      breathe: b,
    });
  }
  return G(
    {
      transform: transformAt(x, y, scale, rotate, flip),
      opacity,
      'data-subject': variant === 'bilal' ? 'Bilal' : 'Companion',
    },
    body,
  );
}

function camelLeg(points, near, coat, shade) {
  return G(
    null,
    strokePath(polyPath(points), PAL.ink, near ? 15 : 13, {strokeOpacity: 0.6}),
    strokePath(polyPath(points), near ? coat : shade, near ? 12 : 10),
    C(points[1][0], points[1][1], near ? 6.5 : 5.5, near ? coat : shade, {stroke: PAL.ink, strokeWidth: 1}),
    P(`M ${points[2][0] - 8} ${points[2][1] - 3} Q ${points[2][0]} ${points[2][1] - 7} ${points[2][0] + 10} ${points[2][1] - 2} L ${points[2][0] + 9} ${points[2][1] + 3} L ${points[2][0] - 9} ${points[2][1] + 3} Z`, '#4B352D', {
      stroke: PAL.ink,
      strokeWidth: 1.2,
    }),
    L(points[2][0], points[2][1] - 2, points[2][0] + 1, points[2][1] + 3, '#251D1D', {strokeWidth: 1.2}),
  );
}

export function Dromedary({
  id = 'lk',
  x = 0,
  y = 0,
  scale = 1,
  flip = false,
  state = 'stand',
  frame = 0,
  walk = 0,
  pack = true,
  reinTo = null,
  coat = '#A97855',
  coatLight = '#C8996D',
  coatShade = '#76513F',
  phase = 0,
}) {
  const couched = state === 'couch';
  const drop = couched ? 56 : 0;
  const cycle = gait(frame, walk > 0.05 ? 0.9 : 0, phase);
  const w = clamp01(walk);
  const bob = couched ? breath(frame, phase) * 0.8 : cycle.bob * w;
  const bodyY = drop + bob;
  const legs = [];
  if (couched) {
    legs.push({key: 'bfar', pts: [[-72, -98 + drop], [-92, -38], [-68, -5]], near: false});
    legs.push({key: 'ffar', pts: [[64, -98 + drop], [82, -34], [58, -4]], near: false});
    legs.push({key: 'bnear', pts: [[-65, -94 + drop], [-83, -30], [-46, -4]], near: true});
    legs.push({key: 'fnear', pts: [[70, -94 + drop], [91, -26], [66, -3]], near: true});
  } else {
    const backFarFoot = [-72 + cycle.backB * 0.75 * w, -Math.max(0, cycle.backA) * 0.2 * w];
    const frontFarFoot = [68 + cycle.frontB * 0.7 * w, -Math.max(0, cycle.frontA) * 0.2 * w];
    const backNearFoot = [-60 + cycle.backA * 0.8 * w, -Math.max(0, cycle.backB) * 0.2 * w];
    const frontNearFoot = [80 + cycle.frontA * 0.75 * w, -Math.max(0, cycle.frontB) * 0.2 * w];
    const bfKnee = twoBone([-68, -108 + bodyY], backFarFoot, 56, 55, -1);
    const ffKnee = twoBone([66, -108 + bodyY], frontFarFoot, 56, 55, 1);
    const bnKnee = twoBone([-58, -108 + bodyY], backNearFoot, 56, 55, -1);
    const fnKnee = twoBone([76, -108 + bodyY], frontNearFoot, 56, 55, 1);
    legs.push({key: 'bfar', pts: [[-68, -108 + bodyY], bfKnee, backFarFoot], near: false});
    legs.push({key: 'ffar', pts: [[66, -108 + bodyY], ffKnee, frontFarFoot], near: false});
    legs.push({key: 'bnear', pts: [[-58, -108 + bodyY], bnKnee, backNearFoot], near: true});
    legs.push({key: 'fnear', pts: [[76, -108 + bodyY], fnKnee, frontNearFoot], near: true});
  }
  const farLegs = legs.filter((leg) => !leg.near);
  const nearLegs = legs.filter((leg) => leg.near);
  const headNod = cycle.head * w + (couched ? breath(frame, phase + 20) * 1.5 : 0);
  const bridlePoint = [172, -228 + bodyY + headNod];
  return G(
    {
      transform: transformAt(x, y, scale, 0, flip),
      'data-subject': 'Dromedary',
    },
    ContactShadow({id, x: 4, y: 2, rx: couched ? 118 : 105, ry: couched ? 13 : 10, opacity: 0.32}),
    ...farLegs.map((leg) => G({key: leg.key}, camelLeg(leg.pts, false, coat, coatShade))),
    G(
      {transform: `translate(0 ${bodyY})`},
      strokePath('M -102 -128 Q -130 -119 -136 -92 Q -139 -80 -146 -76', coatShade, 6),
      P('M -151 -80 Q -143 -84 -137 -75 Q -142 -65 -150 -69 Z', '#3F302B'),
      P([
        'M -108 -132',
        'Q -96 -158 -62 -157',
        'Q -40 -208 -8 -211',
        'Q 24 -207 43 -165',
        'Q 72 -163 91 -143',
        'L 96 -111',
        'Q 48 -91 -10 -96',
        'Q -72 -94 -108 -111',
        'Z',
      ].join(' '), coat, {stroke: PAL.ink, strokeWidth: 2.2}),
      P('M -94 -131 Q -65 -151 -42 -153 Q -25 -195 -6 -198 Q 11 -197 23 -169 Q -12 -156 -34 -117 Q -65 -110 -96 -116 Z', coatLight, {
        opacity: 0.52,
      }),
      P('M 32 -104 Q 69 -109 94 -125 L 95 -111 Q 49 -92 -5 -96 Z', coatShade, {opacity: 0.62}),
      strokePath('M -48 -151 Q -31 -169 -17 -190 M -84 -123 Q -63 -116 -45 -118', rgba(PAL.date, 0.34), 2),
      P('M -39 -164 L 37 -165 L 32 -151 L -34 -150 Z', '#4D3328', {stroke: PAL.ink, strokeWidth: 1.8}),
      P('M -47 -155 L 45 -156 L 51 -111 Q 2 -101 -52 -112 Z', PAL.indigo, {stroke: PAL.ink, strokeWidth: 1.8}),
      KilimBand({x: -47, y: -148, width: 92, height: 22, step: 23}),
      StitchLine({x1: -46, y1: -119, x2: 45, y2: -119, color: PAL.turquoise}),
      Tassels({x: -46, y: -111, width: 90, count: 10, length: 11, color: PAL.marigold}),
      pack ? G(
        null,
        P('M -54 -156 Q -68 -150 -65 -119 L -45 -116 L -42 -153 Z', '#674434', {stroke: PAL.ink, strokeWidth: 1.6}),
        R(-62, -143, 15, 16, '#8A6046', {rx: 3, stroke: PAL.linen, strokeWidth: 1}),
        P('M 41 -155 Q 57 -149 55 -121 L 39 -117 Z', '#5B3D32', {stroke: PAL.ink, strokeWidth: 1.6}),
        G({transform: 'translate(-28 -173) rotate(-3)'},
          R(-26, -7, 54, 13, PAL.cinnabarDark, {rx: 6, stroke: PAL.ink, strokeWidth: 1.5}),
          L(-12, -7, -12, 6, PAL.marigold, {strokeWidth: 2}),
          L(13, -7, 13, 6, PAL.marigold, {strokeWidth: 2}),
        ),
      ) : null,
      G(
        {transform: `translate(78 -143) rotate(${headNod})`},
        P('M -8 6 Q 24 -18 37 -59 Q 45 -86 66 -91 L 80 -77 Q 61 -62 58 -35 Q 51 -2 18 25 Z', coat, {
          stroke: PAL.ink,
          strokeWidth: 2.1,
        }),
        P('M 3 3 Q 30 -24 42 -61 Q 49 -80 62 -84 Q 50 -62 48 -36 Q 39 -9 14 14 Z', coatLight, {opacity: 0.55}),
        strokePath('M 16 8 Q 38 -17 48 -50', rgba(PAL.date, 0.35), 2),
        G(
          {transform: 'translate(67 -86)'},
          P('M -9 -5 Q 3 -16 20 -10 L 39 -3 Q 45 3 38 10 L 15 12 Q 1 12 -10 4 Z', coat, {
            stroke: PAL.ink,
            strokeWidth: 1.9,
          }),
          P('M 19 1 L 41 2 Q 44 6 37 10 L 18 11 Z', coatLight, {opacity: 0.6}),
          P('M -5 -9 L -9 -23 Q 1 -22 5 -11 Z', coatShade, {stroke: PAL.ink, strokeWidth: 1.4}),
          P('M 7 -11 L 9 -23 Q 16 -19 15 -9 Z', coat, {stroke: PAL.ink, strokeWidth: 1.4}),
          C(11, -3, 2.8, PAL.ink),
          C(11.8, -3.8, 0.8, PAL.ivory),
          El(34, 3, 2.2, 1.4, PAL.date),
          strokePath('M 24 8 Q 32 10 39 7', PAL.date, 1.3),
          strokePath('M 19 -7 L 22 10 M 4 -9 L 7 10 M 21 4 L 39 5', PAL.cinnabarDark, 2.1),
          C(23, 9, 3, PAL.marigold, {stroke: PAL.ink, strokeWidth: 1}),
        ),
      ),
    ),
    ...nearLegs.map((leg) => G({key: leg.key}, camelLeg(leg.pts, true, coat, coatShade))),
    reinTo ? strokePath(
      `M ${bridlePoint[0] - 2} ${bridlePoint[1] + 11} Q ${(bridlePoint[0] + reinTo[0]) / 2} ${Math.max(bridlePoint[1], reinTo[1]) + 24} ${reinTo[0]} ${reinTo[1]}`,
      PAL.linen,
      2.2,
      {strokeDasharray: 'none'},
    ) : null,
  );
}

export function PrayerRug({
  id = 'lk',
  x,
  y,
  width = 110,
  height = 180,
  rotate = 0,
  tone = 'turquoise',
}) {
  const base = tone === 'cinnabar' ? PAL.cinnabarDark : PAL.turquoiseDark;
  const trim = tone === 'cinnabar' ? PAL.marigold : PAL.cinnabar;
  return G(
    {transform: `translate(${x} ${y}) rotate(${rotate})`},
    ContactShadow({id, x: width / 2, y: height, rx: width * 0.48, ry: 8, opacity: 0.2}),
    R(0, 0, width, height, base, {rx: 4, stroke: PAL.ink, strokeWidth: 1.8}),
    R(6, 6, width - 12, height - 12, 'none', {stroke: PAL.marigold, strokeWidth: 2}),
    R(11, 11, width - 22, height - 22, paint(id, 'linen'), {stroke: trim, strokeWidth: 1.5}),
    P(`M 18 ${height - 18} L 18 52 Q 18 28 ${width / 2} 18 Q ${width - 18} 28 ${width - 18} 52 L ${width - 18} ${height - 18} Z`, rgba(PAL.night, 0.24), {
      stroke: PAL.marigold,
      strokeWidth: 1.8,
    }),
    Diamond({x: width / 2, y: height * 0.58, size: Math.min(18, width * 0.17), outer: trim, inner: PAL.marigold}),
    KilimBand({x: 8, y: height - 26, width: width - 16, height: 16, step: 18, base: PAL.indigo, outer: trim}),
    Tassels({x: 4, y: height, width: width - 8, count: 9, length: 9, color: PAL.linen}),
    Tassels({x: 4, y: 0, width: width - 8, count: 9, length: 8, color: PAL.linen, direction: -1}),
  );
}

export {ROBES};

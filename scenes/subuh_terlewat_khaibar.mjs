import React from 'react';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/fraunces/600.css';
import '@fontsource/fraunces/700.css';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {
  activeCaption,
  sceneAtFrame,
  scenes,
  totalFrames,
} from './timeline.mjs';
import {
  FPS,
  after,
  anchor,
  backOut,
  between,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  localRange,
  mix,
  polar,
  rgba,
  seconds,
  singlePulse,
  smooth,
  wave,
  windowed,
  catmullRomPath,
} from '../skills/motion.mjs';
import {
  C,
  CompassTickRing,
  Diamond,
  DISPLAY,
  E,
  El,
  G,
  KilimBand,
  L,
  MaterialDefs,
  P,
  PAL,
  Poly,
  R,
  SANS,
  StitchLine,
  T,
  Tassels,
  paint,
  pointedArch,
  roundedArch,
  strokePath,
} from '../skills/svg-kit.mjs';
import {
  Companion,
  Dromedary,
  PrayerRug,
} from '../skills/subject-rigs.mjs';
import {
  CampMat,
  CopperBasin,
  DatePalm,
  EastHorizon,
  GlazedEwer,
  KhaibarOasis,
  LayeredDesert,
  LowCanopy,
  OldCampTrace,
  PouringWater,
  SkyDome,
  SunRise,
  TravelBundle,
  WaterSkin,
} from '../skills/desert-props.mjs';
import {
  AlarmDresser,
  AnalogClock,
  BedroomShell,
  Doorway,
  FoldedSajadah,
  ModernMan,
  ModernSink,
  PhoneAlarm,
} from '../skills/modern-room.mjs';

export {totalFrames};

const ID = 'lk';
const h = React.createElement;
const ART_TOP = 232;
const ART_BOTTOM = 1450;

function StageSvg(props, ...rest) {
  const children = rest.length ? rest : props?.children;
  return E(
    'svg',
    {
      viewBox: '0 0 1080 1920',
      width: 1080,
      height: 1920,
      style: {
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
      },
    },
    h(MaterialDefs, {id: ID}),
    children,
  );
}

function Camera2D({
  x = 0,
  y = 0,
  zoom = 1,
  pivotX = 540,
  pivotY = 860,
  opacity = 1,
  children,
}) {
  return G(
    {
      transform: [
        `translate(${x.toFixed(2)} ${y.toFixed(2)})`,
        `translate(${pivotX} ${pivotY})`,
        `scale(${zoom.toFixed(4)})`,
        `translate(${-pivotX} ${-pivotY})`,
      ].join(' '),
      opacity: clamp01(opacity),
    },
    children,
  );
}

function CategoryPill({
  x,
  y,
  label,
  tone = 'fact',
  width,
  opacity = 1,
}) {
  const colors = {
    fact: [PAL.turquoiseDark, PAL.water],
    science: [PAL.lapis, PAL.marigold],
    takeaway: [PAL.cinnabarDark, PAL.ivory],
    limit: [PAL.plum, PAL.linen],
  };
  const [fill, ink] = colors[tone] ?? colors.fact;
  const pillWidth = width ?? Math.max(180, label.length * 10.2 + 34);
  return G(
    {opacity: clamp01(opacity)},
    R(x, y, pillWidth, 36, rgba(PAL.night, 0.84), {
      rx: 18,
      stroke: fill,
      strokeWidth: 1.8,
    }),
    C(x + 18, y + 18, 4.5, ink),
    T(x + 31, y + 24, label, {
      fontSize: 16,
      fontWeight: 800,
      letterSpacing: 1.4,
      fill: ink,
    }),
  );
}

function plateProgress(scene, frame, inKey, outKey, inOffset = -0.06, outOffset = -0.30) {
  const enter = after(scene, frame, inKey, 0.22, inOffset, easeOutCubic);
  const leave = outKey ? after(scene, frame, outKey, 0.22, outOffset, smooth) : 0;
  return clamp01(enter * (1 - leave));
}

function FloorPrayerMat({x, y, width = 190, height = 82, accent = PAL.marigold}) {
  const outer = [
    [x - width * 0.42, y - height * 0.5],
    [x + width * 0.42, y - height * 0.5],
    [x + width * 0.5, y + height * 0.5],
    [x - width * 0.5, y + height * 0.5],
  ];
  const inner = [
    [x - width * 0.34, y - height * 0.36],
    [x + width * 0.34, y - height * 0.36],
    [x + width * 0.41, y + height * 0.35],
    [x - width * 0.41, y + height * 0.35],
  ];
  return G(
    null,
    Poly(outer.map(([px, py]) => [px + 5, py + 6]), rgba(PAL.ink, 0.28)),
    Poly(outer, '#2E7D7B', {stroke: PAL.ink, strokeWidth: 2}),
    Poly(inner, '#235F66', {stroke: PAL.ivory, strokeWidth: 3}),
    P(`M ${x - width * 0.18} ${y + height * 0.24} L ${x - width * 0.15} ${y - height * 0.14} Q ${x} ${y - height * 0.38} ${x + width * 0.15} ${y - height * 0.14} L ${x + width * 0.18} ${y + height * 0.24}`, 'none', {
      stroke: accent,
      strokeWidth: 2.6,
    }),
    Tassels({x: x - width * 0.46, y: y + height * 0.5, width: width * 0.92, count: 11, length: 8, color: PAL.linen}),
  );
}

function camelRein(camelX, camelY, camelScale, couched, leadX, leadY, leadScale) {
  return [
    (leadX + 56 * leadScale - camelX) / camelScale,
    (leadY - 126 * leadScale - camelY) / camelScale - (couched ? 0 : 0),
  ];
}

function CalloutPlate({
  x,
  y,
  width,
  kicker,
  title,
  body,
  accent = PAL.turquoise,
  progress = 1,
  align = 'left',
}) {
  const p = clamp01(progress);
  const slide = (1 - easeOutCubic(p)) * 24;
  const textX = align === 'center' ? x + width / 2 : x + 26;
  return G(
    {
      transform: `translate(0 ${slide})`,
      opacity: p,
    },
    R(x + 5, y + 8, width, body ? 142 : 112, rgba(PAL.ink, 0.32), {rx: 18}),
    R(x, y, width, body ? 142 : 112, rgba(PAL.night, 0.88), {
      rx: 18,
      stroke: rgba(accent, 0.75),
      strokeWidth: 2,
    }),
    R(x, y + 16, 6, body ? 110 : 80, accent, {rx: 3}),
    T(textX, y + 31, kicker, {
      fontSize: 15,
      fontWeight: 800,
      letterSpacing: 2,
      fill: accent,
      textAnchor: align === 'center' ? 'middle' : 'start',
    }),
    T(textX, y + 70, title, {
      fontFamily: DISPLAY,
      fontSize: title.length > 31 ? 27 : 31,
      fontWeight: 700,
      fill: PAL.ivory,
      textAnchor: align === 'center' ? 'middle' : 'start',
    }),
    body ? T(textX, y + 108, body, {
      fontSize: 21,
      fontWeight: 600,
      fill: PAL.linen,
      textAnchor: align === 'center' ? 'middle' : 'start',
    }) : null,
  );
}

function SubjectTag({
  x,
  y,
  label,
  sublabel,
  accent = PAL.turquoise,
  targetX,
  targetY,
  opacity = 1,
}) {
  const width = Math.max(150, label.length * 11 + 34);
  return G(
    {opacity: clamp01(opacity)},
    targetX !== undefined ? G(
      null,
      L(x + width * 0.5, y + 48, targetX, targetY, accent, {
        strokeWidth: 2,
        strokeDasharray: '5 5',
      }),
      C(targetX, targetY, 5, accent, {stroke: PAL.night, strokeWidth: 2}),
    ) : null,
    R(x, y, width, sublabel ? 58 : 40, rgba(PAL.night, 0.9), {
      rx: 12,
      stroke: accent,
      strokeWidth: 1.8,
    }),
    T(x + 16, y + 26, label, {
      fontSize: 20,
      fontWeight: 800,
      fill: PAL.ivory,
    }),
    sublabel ? T(x + 16, y + 47, sublabel, {
      fontSize: 14,
      fontWeight: 600,
      fill: accent,
    }) : null,
  );
}

function NumberDisc({x, y, value, active = 1, accent = PAL.marigold, radius = 23}) {
  return G(
    {opacity: 0.45 + clamp01(active) * 0.55},
    C(x, y, radius + 4, rgba(PAL.night, 0.75), {
      stroke: rgba(accent, 0.3 + active * 0.7),
      strokeWidth: 2,
    }),
    C(x, y, radius - 3, active > 0.5 ? accent : PAL.slate),
    T(x, y + 8, String(value).padStart(2, '0'), {
      textAnchor: 'middle',
      fontSize: 19,
      fontWeight: 800,
      fill: active > 0.5 ? PAL.night : PAL.ivory,
    }),
  );
}

function TriadRail({
  items,
  progress = [],
  y = 1195,
  kicker = 'TIGA PELAJARAN',
}) {
  const cardWidth = 304;
  const gap = 22;
  const startX = 55;
  return G(
    null,
    progress[0] > 0.02 ? T(startX, y - 22, kicker, {
      fontSize: 17,
      fontWeight: 800,
      letterSpacing: 2.4,
      fill: PAL.marigold,
      opacity: clamp01(progress[0]),
    }) : null,
    ...items.map((item, index) => {
      const p = backOut(progress[index] ?? 0);
      const x = startX + index * (cardWidth + gap);
      const lift = (1 - p) * 34;
      return G(
        {
          key: item.title,
          transform: `translate(0 ${lift})`,
          opacity: clamp01(p),
        },
        R(x + 4, y + 7, cardWidth, 172, rgba(PAL.ink, 0.3), {rx: 18}),
        R(x, y, cardWidth, 172, rgba(PAL.indigo, 0.94), {
          rx: 18,
          stroke: item.color,
          strokeWidth: 2.2,
        }),
        KilimBand({
          x: x + 14,
          y: y + 14,
          width: cardWidth - 28,
          height: 22,
          step: 32,
          base: PAL.night,
          outer: item.color,
        }),
        NumberDisc({x: x + 40, y: y + 72, value: index + 1, active: p, accent: item.color, radius: 20}),
        T(x + 72, y + 80, item.title, {
          fontSize: 25,
          fontWeight: 800,
          fill: PAL.ivory,
        }),
        T(x + 22, y + 122, item.line1, {
          fontSize: 20,
          fontWeight: 600,
          fill: PAL.linen,
        }),
        item.line2 ? T(x + 22, y + 149, item.line2, {
          fontSize: 20,
          fontWeight: 600,
          fill: PAL.linen,
        }) : null,
      );
    }),
  );
}

function OrderRail({
  items,
  activeIndex,
  progress,
  y = 1300,
}) {
  const width = 304;
  const gap = 22;
  return G(
    {opacity: clamp01(progress)},
    R(48, y - 18, 984, 126, rgba(PAL.night, 0.88), {
      rx: 22,
      stroke: rgba(PAL.turquoise, 0.45),
      strokeWidth: 2,
    }),
    ...items.map((item, index) => {
      const x = 64 + index * (width + gap);
      const active = index === activeIndex;
      const done = index < activeIndex;
      const accent = active ? PAL.marigold : done ? PAL.turquoise : PAL.slate;
      return G(
        {key: item.title},
        R(x, y, width, 90, active ? rgba(PAL.lapis, 0.96) : rgba(PAL.indigo, 0.7), {
          rx: 14,
          stroke: accent,
          strokeWidth: active ? 2.8 : 1.5,
        }),
        NumberDisc({x: x + 34, y: y + 45, value: index + 1, active: active || done ? 1 : 0, accent, radius: 19}),
        T(x + 66, y + 39, item.title, {
          fontSize: 23,
          fontWeight: 800,
          fill: active ? PAL.marigold : PAL.ivory,
        }),
        T(x + 66, y + 67, item.subtitle, {
          fontSize: 17,
          fontWeight: 600,
          fill: PAL.linen,
        }),
        index < items.length - 1 ? Poly([
          [x + width + 5, y + 45],
          [x + width + 17, y + 39],
          [x + width + 17, y + 51],
        ], PAL.marigold, {opacity: done || active ? 0.9 : 0.3}) : null,
      );
    }),
  );
}

function SourceSeal({x, y, progress = 1}) {
  const p = clamp01(progress);
  return G(
    {transform: `translate(${x} ${y}) scale(${lerp(0.88, 1, backOut(p))})`, opacity: p},
    R(-176, -54, 352, 112, rgba(PAL.night, 0.86), {
      rx: 18,
      stroke: PAL.marigold,
      strokeWidth: 2,
    }),
    CompassTickRing({cx: -124, cy: 2, radius: 35, count: 24, color: PAL.turquoise, progress: p}),
    T(-124, 14, '680', {
      textAnchor: 'middle',
      fontFamily: DISPLAY,
      fontSize: 27,
      fontWeight: 700,
      fill: PAL.marigold,
    }),
    T(-72, -13, 'RIWAYAT ABU HURAIRAH', {
      fontSize: 15,
      fontWeight: 800,
      letterSpacing: 1.5,
      fill: PAL.turquoise,
    }),
    T(-72, 19, 'Shahih Muslim', {
      fontFamily: DISPLAY,
      fontSize: 28,
      fontWeight: 700,
      fill: PAL.ivory,
    }),
    T(-72, 43, 'Kitab tempat-tempat shalat', {
      fontSize: 15,
      fontWeight: 600,
      fill: PAL.linen,
    }),
  );
}

function SceneOne({scene, frame}) {
  const sunIn = after(scene, frame, 'hookSun', 1.1);
  const realize = after(scene, frame, 'realize', 0.65, -0.05, easeOutCubic);
  const question = after(scene, frame, 'question', 0.45);
  const desert = after(scene, frame, 'khaibar', 1.05, -0.18, easeInOutCubic);
  const triad = after(scene, frame, 'triad', 0.45);
  const second = after(scene, frame, 'triad', 0.5, 0.65);
  const third = after(scene, frame, 'prevent', 0.5);
  const roomOpacity = 1 - desert;
  const march = between(scene, frame, 'khaibar', 'triad', -0.1, 0.2);
  return StageSvg(
    null,
    roomOpacity > 0.01 ? G(
      {opacity: roomOpacity},
      h(BedroomShell, {
        id: ID,
        frame,
        sun: 0.7 + sunIn * 0.3,
        wake: realize,
        showDresser: true,
        ring: 0,
      }),
      R(0, 230, 1080, 520, rgba(PAL.night, 0.25)),
      G(
        {
          opacity: question * roomOpacity,
          transform: `translate(0 ${(1 - backOut(question)) * 24})`,
        },
        T(60, 325, 'MATAHARI SUDAH TERBIT.', {
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: 2.6,
          fill: PAL.marigold,
        }),
        T(56, 405, 'Subuh', {
          fontFamily: DISPLAY,
          fontSize: 88,
          fontWeight: 700,
          fill: PAL.ivory,
        }),
        T(56, 488, 'terlewat?', {
          fontFamily: DISPLAY,
          fontSize: 88,
          fontWeight: 700,
          fill: PAL.coral,
        }),
        L(62, 516, 365, 516, PAL.turquoise, {
          strokeWidth: 5,
          strokeLinecap: 'round',
        }),
        T(62, 556, 'Apa langkah pertama yang benar?', {
          fontSize: 25,
          fontWeight: 700,
          fill: PAL.ivory,
        }),
      ),
      SubjectTag({
        x: 62,
        y: 1015,
        label: 'Terbangun setelah terbit',
        sublabel: 'Ilustrasi kamar masa kini',
        accent: PAL.marigold,
        targetX: 224,
        targetY: 1105,
        opacity: realize * (1 - question * 0.25),
      }),
    ) : null,
    desert > 0.01 ? G(
      {opacity: desert},
      h(SkyDome, {id: ID, dawn: 0.86, day: 0.12, sunX: 830, sunY: 705}),
      h(KhaibarOasis, {id: ID, x: -25, y: 860, scale: 1.24, night: 0.35, frame}),
      h(LayeredDesert, {id: ID, frame, dawn: 0.72, day: 0.12, horizon: 830}),
      h(SunRise, {id: ID, x: 835, y: 720, radius: 48, opacity: 0.85}),
      h(CampMat, {id: ID, x: 170, y: 1285, width: 190, height: 66, tone: 'cinnabar', opacity: 0.85}),
      h(TravelBundle, {id: ID, x: 945, y: 1245, scale: 1.05}),
      G(
        {transform: `translate(${lerp(-45, 55, march)} 0)`},
        h(Dromedary, {
          id: ID,
          x: 585,
          y: 1205,
          scale: 1.38,
          state: 'walk',
          frame,
          walk: 1 - triad * 0.75,
          reinTo: camelRein(585, 1205, 1.38, false, 335, 1215, 1.26),
        }),
        h(Companion, {
          id: ID,
          x: 335,
          y: 1215,
          scale: 1.26,
          variant: 'bilal',
          pose: 'lead',
          frame,
          walk: 1 - triad * 0.75,
        }),
        h(Companion, {
          id: ID,
          x: 875,
          y: 1210,
          scale: 1.2,
          variant: 'cinnabar',
          pose: 'walk',
          frame,
          walk: 1 - triad * 0.75,
          phase: 12,
        }),
      ),
      CalloutPlate({
        x: 58,
        y: 282,
        width: 650,
        kicker: 'PERISTIWA SEPULANG KHAIBAR',
        title: 'Rasulullah, Bilal & para sahabat',
        body: 'Rasulullah tidak digambarkan secara figuratif.',
        accent: PAL.turquoise,
        progress: plateProgress(scene, frame, 'khaibar', 'triad', 0.05, -1.35),
      }),
      h(TriadRail, {
        y: 1195,
        kicker: 'RESPONS YANG LUGAS · TIGA PELAJARAN',
        progress: [triad, second, third],
        items: [
          {
            title: 'TENANG',
            line1: 'Hadapi tanpa panik',
            line2: 'atau saling menyalahkan',
            color: PAL.turquoise,
          },
          {
            title: 'PERBAIKI',
            line1: 'Berwudhu & tunaikan',
            line2: 'saat teringat',
            color: PAL.marigold,
          },
          {
            title: 'CEGAH',
            line1: 'Rapikan sistem',
            line2: 'bangun berikutnya',
            color: PAL.coral,
          },
        ],
      }),
    ) : null,
  );
}

function SceneTwo({scene, frame}) {
  const t = seconds(frame);
  const seal = after(scene, frame, 'hadithNo', 0.55);
  const marchEnd = anchor(scene, 'halt');
  const march = localRange(frame, 0.1, marchEnd + 0.25, easeInOutCubic);
  const sleepy = after(scene, frame, 'sleepy', 0.8);
  const halt = after(scene, frame, 'halt', 1.1, -0.05);
  const task = after(scene, frame, 'bilalTask', 0.55);
  const walking = clamp01(1 - halt * 1.2);
  const camelX = lerp(670, 735, march);
  const camelY = lerp(1085, 1195, march);
  const cameraX = lerp(35, -25, march);
  return StageSvg(
    null,
    h(SkyDome, {id: ID, dawn: 0.16 + sleepy * 0.08, moonX: 150, moonY: 500}),
    h(Camera2D, {x: cameraX, zoom: 1.02 + halt * 0.035, pivotY: 900},
      h(KhaibarOasis, {id: ID, x: -40, y: 855, scale: 1.32, night: 0.92, frame}),
      h(LayeredDesert, {id: ID, frame, dawn: 0.04, horizon: 835, shift: -march * 65}),
      DatePalm({x: 965, y: 1075, scale: 1.35, lean: 10, frame, dark: true}),
      P('M 120 1270 Q 470 1190 990 1240', 'none', {
        stroke: rgba(PAL.linen, 0.22),
        strokeWidth: 4,
        strokeDasharray: '14 12',
      }),
      halt > 0.15 ? G(
        {opacity: halt},
        h(CampMat, {id: ID, x: 310, y: 1265, width: 205, height: 78, tone: 'cinnabar'}),
        h(CampMat, {id: ID, x: 500, y: 1290, width: 190, height: 72, tone: 'turquoise'}),
        h(TravelBundle, {id: ID, x: 940, y: 1240, scale: 0.95}),
        h(WaterSkin, {x: 155, y: 1250, scale: 0.95}),
      ) : null,
      h(Dromedary, {
        id: ID,
        x: camelX - 35,
        y: camelY + 15,
        scale: 1.46,
        state: halt > 0.62 ? 'couch' : walking > 0.1 ? 'walk' : 'stand',
        frame,
        walk: walking,
        reinTo: halt < 0.5
          ? camelRein(camelX - 35, camelY + 15, 1.46, false, lerp(405, 450, march), lerp(1110, 1225, march) + 15, 1.28)
          : null,
      }),
      h(Companion, {
        id: ID,
        x: lerp(405, 450, march),
        y: lerp(1110, 1225, march) + 15,
        scale: 1.28,
        variant: 'bilal',
        pose: halt > 0.55 ? 'stand' : 'lead',
        frame,
        walk: walking,
      }),
      h(Companion, {
        id: ID,
        x: lerp(910, 320, halt),
        y: lerp(1140, 1255, halt),
        scale: 1.14,
        variant: 'cinnabar',
        pose: halt > 0.72 ? 'sleep' : 'walk',
        frame,
        walk: walking,
        phase: 9,
      }),
      h(Companion, {
        id: ID,
        x: lerp(1010, 500, halt),
        y: lerp(1170, 1275, halt),
        scale: 1.1,
        variant: 'palm',
        pose: halt > 0.82 ? 'sleep' : 'walk',
        frame,
        walk: walking,
        phase: 21,
      }),
      SubjectTag({
        x: 250,
        y: 825,
        label: 'Bilal menjaga malam',
        sublabel: 'Amanah untuk rombongan',
        accent: PAL.turquoise,
        targetX: 455,
        targetY: 1010,
        opacity: task,
      }),
      CategoryPill({
        x: 58,
        y: 1345,
        label: halt > 0.5 ? 'BERHENTI UNTUK BERISTIRAHAT' : 'PERJALANAN MALAM DARI KHAIBAR',
        tone: 'fact',
        opacity: after(scene, frame, 'march', 0.4),
      }),
    ),
    h(SourceSeal, {x: 835, y: 315, progress: seal}),
    CalloutPlate({
      x: 56,
      y: 275,
      width: 490,
      kicker: 'KONTEKS TEMPAT',
      title: 'Oasis Khaibar',
      body: 'Latar benteng & kebun kurma bersifat ilustratif.',
      accent: PAL.marigold,
      progress: plateProgress(scene, frame, 'khaibar', 'bilalTask', 0.05, -0.35),
    }),
    t > 0 && task > 0.2 ? G(
      {opacity: task},
      R(58, 1396, 660, 44, rgba(PAL.night, 0.82), {rx: 12}),
      T(76, 1425, '“Jagalah malam untuk kami.”', {
        fontFamily: DISPLAY,
        fontSize: 25,
        fontWeight: 600,
        fill: PAL.ivory,
      }),
      T(430, 1425, '· makna perintah dalam Muslim 680a', {
        fontSize: 17,
        fontWeight: 600,
        fill: PAL.turquoise,
      }),
    ) : null,
  );
}

function SceneThree({scene, frame}) {
  const pray = after(scene, frame, 'pray', 0.35);
  const nearDawn = after(scene, frame, 'nearDawn', 1.2, -0.15);
  const lean = between(scene, frame, 'nearDawn', 'lean', 0.35, 0.35);
  const east = after(scene, frame, 'east', 0.7, -0.2);
  const asleep = after(scene, frame, 'asleep', 1.35, -0.15, easeInOutCubic);
  const insight = after(scene, frame, 'insight', 0.5);
  const standingOpacity = clamp01(1 - lean * 1.25);
  const seatedOpacity = clamp01(lean * 1.2);
  const bowMix = localRange(frame, 1.45, 2.05, smooth) * (1 - lean);
  const droop = asleep * 34;
  const dawn = 0.34 + nearDawn * 0.34 + east * 0.14;
  return StageSvg(
    null,
    h(SkyDome, {id: ID, dawn, moonX: 150, moonY: 450}),
    R(0, 700, 1080, 160, rgba(PAL.coral, 0.08 + nearDawn * 0.16)),
    h(EastHorizon, {x: 875, y: 760, progress: nearDawn, label: 'ARAH FAJAR · TIMUR'}),
    h(LayeredDesert, {id: ID, frame, dawn: dawn * 0.92, horizon: 815}),
    h(Camera2D, {
      x: lerp(0, -36, asleep),
      zoom: lerp(1, 1.065, asleep),
      pivotX: 620,
      pivotY: 990,
    },
      h(LowCanopy, {id: ID, x: 265, y: 1180, scale: 1.12, dawn: 0, frame}),
      h(CampMat, {id: ID, x: 215, y: 1245, width: 220, height: 78, tone: 'cinnabar'}),
      h(CampMat, {id: ID, x: 405, y: 1280, width: 205, height: 74, tone: 'turquoise'}),
      h(CampMat, {id: ID, x: 665, y: 1285, width: 210, height: 76, tone: 'cinnabar'}),
      h(Companion, {
        id: ID,
        x: 210,
        y: 1255,
        scale: 1.38,
        variant: 'cinnabar',
        pose: 'sleep',
        frame,
        phase: 7,
      }),
      h(Companion, {
        id: ID,
        x: 395,
        y: 1290,
        scale: 1.32,
        variant: 'palm',
        pose: 'sleep',
        frame,
        phase: 19,
      }),
      h(TravelBundle, {id: ID, x: 95, y: 1285, scale: 0.92}),
      h(WaterSkin, {x: 935, y: 1275, scale: 1.05}),
      h(Dromedary, {
        id: ID,
        x: 700,
        y: 1225,
        scale: 1.5,
        state: 'couch',
        frame,
        phase: 11,
        pack: false,
      }),
      standingOpacity > 0.01 ? G(
        {opacity: standingOpacity},
        bowMix < 0.5 ? h(Companion, {
          id: ID,
          x: 520,
          y: 1215,
          scale: 1.55,
          variant: 'bilal',
          pose: 'pray',
          frame,
          opacity: pray,
        }) : h(Companion, {
          id: ID,
          x: 525,
          y: 1215,
          scale: 1.55,
          variant: 'bilal',
          pose: 'bow',
          frame,
        }),
      ) : null,
      seatedOpacity > 0.01 ? h(Companion, {
        id: ID,
        x: 585,
        y: 1230,
        scale: 1.55,
        variant: 'bilal',
        pose: 'lean',
        frame,
        droop,
        opacity: seatedOpacity,
        phase: 4,
      }) : null,
      SubjectTag({
        x: 65,
        y: 820,
        label: 'Rombongan tidur',
        sublabel: 'Bilal shalat semampunya',
        accent: PAL.linen,
        targetX: 300,
        targetY: 1185,
        opacity: (1 - lean) * (1 - insight),
      }),
      SubjectTag({
        x: 520,
        y: 835,
        label: asleep > 0.55 ? 'Mata akhirnya terlelap' : 'Bersandar menghadap timur',
        sublabel: asleep > 0.55 ? 'Postur merosot · tanpa niat lalai' : 'Menjelang waktu fajar',
        accent: asleep > 0.55 ? PAL.coral : PAL.marigold,
        targetX: 595,
        targetY: 1065,
        opacity: plateProgress(scene, frame, 'lean', 'insight', -0.1, -0.1),
      }),
    ),
    G(
      {
        opacity: insight,
        transform: `translate(0 ${(1 - easeOutCubic(insight)) * 24})`,
      },
      R(54, 1305, 972, 132, rgba(PAL.night, 0.92), {
        rx: 20,
        stroke: PAL.turquoise,
        strokeWidth: 2.2,
      }),
      CategoryPill({x: 76, y: 1287, label: 'WAWASAN', tone: 'takeaway', width: 150}),
      T(82, 1355, 'Niat berjaga & shalat sebelumnya', {
        fontFamily: DISPLAY,
        fontSize: 31,
        fontWeight: 700,
        fill: PAL.ivory,
      }),
      T(82, 1401, 'tidak membuat tubuh kebal terhadap kantuk.', {
        fontSize: 25,
        fontWeight: 700,
        fill: PAL.marigold,
      }),
      Diamond({x: 945, y: 1368, size: 34, outer: PAL.cinnabar, inner: PAL.marigold}),
    ),
  );
}

function pointAlong(points, progress) {
  const p = clamp01(progress);
  const scaled = p * (points.length - 1);
  const index = Math.min(points.length - 2, Math.floor(scaled));
  const local = scaled - index;
  const a = points[index];
  const b = points[index + 1];
  return [lerp(a[0], b[0], local), lerp(a[1], b[1], local)];
}


function MiniBedSystem({x, y, color}) {
  return G(
    {transform: `translate(${x} ${y})`},
    R(-46, -10, 92, 26, color, {rx: 5, opacity: 0.85}),
    R(-48, -42, 10, 58, PAL.linen, {rx: 3}),
    R(-32, -26, 30, 14, PAL.ivory, {rx: 6}),
    P('M 4 -24 A 16 16 0 1 0 23 -2 A 13 13 0 0 1 4 -24 Z', PAL.marigold),
    L(-36, 16, -36, 24, PAL.linen, {strokeWidth: 4}),
    L(38, 16, 38, 24, PAL.linen, {strokeWidth: 4}),
  );
}

function MiniAlarmSystem({x, y}) {
  return G(
    {transform: `translate(${x} ${y})`},
    h(AnalogClock, {x: -20, y: 22, scale: 0.9, minuteAngle: 30, hourAngle: 135, accent: PAL.cinnabar}),
    h(PhoneAlarm, {x: 28, y: 22, scale: 0.85, active: 1}),
    L(-55, 25, 55, 25, PAL.marigold, {strokeWidth: 2, strokeDasharray: '5 4'}),
  );
}

function MiniBuddySystem({x, y}) {
  return G(
    {transform: `translate(${x} ${y})`},
    C(-24, -22, 12, PAL.turquoise, {stroke: PAL.ink, strokeWidth: 1.5}),
    P('M -42 22 Q -40 -6 -24 -7 Q -8 -6 -6 22 Z', PAL.turquoiseDark, {stroke: PAL.ink, strokeWidth: 1.5}),
    C(22, -22, 12, PAL.marigold, {stroke: PAL.ink, strokeWidth: 1.5}),
    P('M 4 22 Q 6 -6 22 -7 Q 38 -6 40 22 Z', PAL.cinnabarDark, {stroke: PAL.ink, strokeWidth: 1.5}),
    strokePath('M -8 3 Q 0 -4 8 3', PAL.ivory, 3),
  );
}

function SleepTwoProcessPlate({scene, frame}) {
  const intro = after(scene, frame, 'science', 0.45);
  const sProgress = between(scene, frame, 'processS', 'processC', -0.1, -0.3, easeInOutCubic);
  const cProgress = between(scene, frame, 'processC', 'nightPeak', -0.1, 0.55, easeInOutCubic);
  const peak = after(scene, frame, 'nightPeak', 0.55, -0.35);
  const caveat = after(scene, frame, 'caveat', 0.45, -0.15);
  const practical = after(scene, frame, 'system', 0.55, -1.0);
  const systemA = after(scene, frame, 'system', 0.45, -0.05);
  const systemB = after(scene, frame, 'system', 0.45, 0.35);
  const systemC = after(scene, frame, 'system', 0.45, 0.75);
  const pulse = singlePulse(frame, anchor(scene, 'nightPeak') + 0.55, 1.2);
  const xTicks = ['18.00', '21.00', '00.00', '03.00', '06.00', '09.00'];
  const grid = [];
  for (let index = 0; index < xTicks.length; index += 1) {
    const x = 128 + index * 164;
    grid.push(L(x, 500, x, 955, rgba(PAL.ivory, 0.10), {
      key: `gx-${index}`,
      strokeWidth: 1.4,
    }));
    grid.push(T(x, 992, xTicks[index], {
      key: `tx-${index}`,
      textAnchor: 'middle',
      fontSize: 19,
      fontWeight: 700,
      fill: PAL.linen,
    }));
  }
  for (let index = 0; index < 4; index += 1) {
    const y = 520 + index * 140;
    grid.push(L(128, y, 948, y, rgba(PAL.ivory, 0.10), {
      key: `gy-${index}`,
      strokeWidth: 1.3,
    }));
  }
  const awakeS = [
    [128, 860],
    [292, 805],
    [456, 730],
    [620, 635],
    [784, 565],
    [948, 535],
  ];
  const sleepBranch = [
    [456, 730],
    [620, 825],
    [784, 895],
    [948, 920],
  ];
  const circadian = [
    [128, 855],
    [292, 885],
    [456, 800],
    [620, 650],
    [784, 575],
    [948, 720],
  ];
  const sPath = catmullRomPath(awakeS);
  const cPath = catmullRomPath(circadian);
  const branchPath = catmullRomPath(sleepBranch);
  const sDot = pointAlong(awakeS, sProgress);
  const cDot = pointAlong(circadian, cProgress);
  const archLines = [];
  for (let index = 0; index < 6; index += 1) {
    archLines.push(P(pointedArch(32 + index * 14, 205 + index * 12, 1016 - index * 28, 1260 - index * 24), 'none', {
      key: index,
      stroke: rgba(index % 2 ? PAL.turquoise : PAL.marigold, 0.10),
      strokeWidth: 1.4,
    }));
  }
  return StageSvg(
    null,
    R(0, 0, 1080, 1920, PAL.night),
    R(0, 0, 1080, 1500, paint(ID, 'lattice'), {opacity: 0.16}),
    ...archLines,
    G(
      {opacity: intro},
      T(60, 292, 'MODEL DUA PROSES TIDUR', {
        fontSize: 18,
        fontWeight: 800,
        letterSpacing: 2.5,
        fill: PAL.turquoise,
      }),
      T(56, 352, 'Tekanan terjaga + jam biologis', {
        fontFamily: DISPLAY,
        fontSize: 42,
        fontWeight: 700,
        fill: PAL.ivory,
      }),
      T(60, 392, 'Skema konseptual pada orang dengan ritme tidur teratur', {
        fontSize: 22,
        fontWeight: 600,
        fill: PAL.linen,
      }),
    ),
    R(54, 430, 972, 612, rgba(PAL.indigo, 0.88), {
      rx: 24,
      stroke: rgba(PAL.turquoise, 0.42),
      strokeWidth: 2,
    }),
    R(620, 500, 164, 455, rgba(PAL.marigold, 0.07 + peak * 0.12 + pulse * 0.08), {
      rx: 8,
    }),
    L(620, 500, 620, 955, rgba(PAL.marigold, 0.25 + peak * 0.45), {strokeWidth: 1.8}),
    L(784, 500, 784, 955, rgba(PAL.marigold, 0.25 + peak * 0.45), {strokeWidth: 1.8}),
    ...grid,
    L(128, 955, 960, 955, PAL.linen, {strokeWidth: 2}),
    L(128, 500, 128, 955, PAL.linen, {strokeWidth: 2}),
    T(90, 525, 'TINGGI', {
      textAnchor: 'end',
      fontSize: 15,
      fontWeight: 800,
      fill: PAL.linen,
      letterSpacing: 1,
    }),
    T(90, 950, 'RENDAH', {
      textAnchor: 'end',
      fontSize: 15,
      fontWeight: 800,
      fill: PAL.linen,
      letterSpacing: 1,
    }),
    T(98, 735, 'DORONGAN', {
      fontSize: 14,
      fontWeight: 800,
      fill: PAL.turquoise,
      transform: 'rotate(-90 98 735)',
      letterSpacing: 2,
    }),
    T(98, 755, 'TIDUR', {
      fontSize: 14,
      fontWeight: 800,
      fill: PAL.turquoise,
      transform: 'rotate(-90 98 755)',
      letterSpacing: 2,
    }),
    P(sPath, 'none', {
      stroke: PAL.coral,
      strokeWidth: 6,
      strokeLinecap: 'round',
      strokeDasharray: 1150,
      strokeDashoffset: (1 - sProgress) * 1150,
    }),
    sProgress > 0.04 ? C(sDot[0], sDot[1], 9, PAL.coral, {
      stroke: PAL.ivory,
      strokeWidth: 2.5,
    }) : null,
    sProgress > 0.55 ? P(branchPath, 'none', {
      stroke: rgba(PAL.coral, 0.5),
      strokeWidth: 3,
      strokeDasharray: '8 8',
    }) : null,
    P(cPath, 'none', {
      stroke: PAL.turquoise,
      strokeWidth: 6,
      strokeLinecap: 'round',
      strokeDasharray: 1150,
      strokeDashoffset: (1 - cProgress) * 1150,
    }),
    cProgress > 0.04 ? C(cDot[0], cDot[1], 9, PAL.turquoise, {
      stroke: PAL.ivory,
      strokeWidth: 2.5,
    }) : null,
    G(
      {opacity: clamp01(sProgress * 1.6)},
      R(150, 455, 360, 38, PAL.night, {rx: 19, stroke: PAL.coral, strokeWidth: 1.6}),
      L(170, 474, 202, 474, PAL.coral, {strokeWidth: 5, strokeLinecap: 'round'}),
      T(215, 481, 'Proses S · tekanan homeostatik', {
        fontSize: 18,
        fontWeight: 800,
        fill: PAL.ivory,
      }),
    ),
    G(
      {opacity: clamp01(cProgress * 1.6)},
      R(528, 455, 470, 38, PAL.night, {rx: 19, stroke: PAL.turquoise, strokeWidth: 1.6}),
      L(548, 474, 580, 474, PAL.turquoise, {strokeWidth: 5, strokeLinecap: 'round'}),
      T(593, 481, 'Proses C · dorongan tidur sirkadian', {
        fontSize: 18,
        fontWeight: 800,
        fill: PAL.ivory,
      }),
    ),
    sProgress > 0.65 ? G(
      {opacity: clamp01((sProgress - 0.65) * 3)},
      T(840, 520, 'Jika tetap', {fontSize: 16, fontWeight: 700, fill: PAL.coral}),
      T(840, 540, 'terjaga', {fontSize: 16, fontWeight: 700, fill: PAL.coral}),
      T(770, 930, 'Jika tidur: tekanan turun', {fontSize: 15, fontWeight: 600, fill: PAL.linen}),
    ) : null,
    cProgress > 0.25 ? G(
      {opacity: clamp01((cProgress - 0.25) * 3)},
      T(220, 905, 'Malam awal:', {fontSize: 16, fontWeight: 700, fill: PAL.turquoise}),
      T(220, 927, 'dorongan sirkadian rendah', {fontSize: 15, fontWeight: 600, fill: PAL.linen}),
    ) : null,
    G(
      {opacity: peak},
      R(610, 1010, 300, 40, rgba(PAL.marigold, 0.95), {rx: 20}),
      T(760, 1037, '03–06 · UMUMNYA KUAT', {
        textAnchor: 'middle',
        fontSize: 17,
        fontWeight: 800,
        fill: PAL.night,
        letterSpacing: 1,
      }),
    ),
    G(
      {opacity: caveat},
      R(54, 1072, 972, 76, rgba(PAL.plum, 0.78), {
        rx: 16,
        stroke: PAL.linen,
        strokeWidth: 1.8,
      }),
      C(88, 1110, 15, PAL.marigold),
      T(88, 1117, 'i', {textAnchor: 'middle', fontFamily: DISPLAY, fontSize: 22, fontWeight: 700, fill: PAL.night}),
      T(118, 1103, 'ILMU UMUM · BUKAN DIAGNOSIS ATAS BILAL', {
        fontSize: 20,
        fontWeight: 800,
        fill: PAL.marigold,
        letterSpacing: 1,
      }),
      T(118, 1131, 'Kurva bersifat konseptual, bukan rekaman medis peristiwa Khaibar.', {
        fontSize: 19,
        fontWeight: 600,
        fill: PAL.ivory,
      }),
    ),
    G(
      {opacity: practical},
      T(58, 1195, 'WAWASAN PRAKTIS · NIAT BAIK PERLU SISTEM', {
        fontSize: 18,
        fontWeight: 800,
        letterSpacing: 2,
        fill: PAL.marigold,
      }),
    ),
    ...[
      {title: 'Tidur cukup', sub: 'Kurangi tekanan S', p: systemA, icon: 'bed', color: PAL.turquoise},
      {title: 'Alarm berlapis', sub: 'Letakkan jauh dari kasur', p: systemB, icon: 'alarm', color: PAL.marigold},
      {title: 'Saling bangunkan', sub: 'Tambah lapisan pengaman', p: systemC, icon: 'buddy', color: PAL.coral},
    ].map((card, index) => {
      const x = 54 + index * 330;
      const p = backOut(card.p);
      return G(
        {
          key: card.title,
          opacity: clamp01(p),
          transform: `translate(0 ${(1 - p) * 28})`,
        },
        R(x, 1218, 312, 214, rgba(PAL.indigo, 0.95), {
          rx: 18,
          stroke: card.color,
          strokeWidth: 2,
        }),
        card.icon === 'bed' ? MiniBedSystem({x: x + 156, y: 1285, color: card.color}) : null,
        card.icon === 'alarm' ? MiniAlarmSystem({x: x + 156, y: 1285}) : null,
        card.icon === 'buddy' ? MiniBuddySystem({x: x + 156, y: 1285}) : null,
        T(x + 156, 1355, card.title, {
          textAnchor: 'middle',
          fontSize: 24,
          fontWeight: 800,
          fill: PAL.ivory,
        }),
        T(x + 156, 1388, card.sub, {
          textAnchor: 'middle',
          fontSize: 18,
          fontWeight: 600,
          fill: PAL.linen,
        }),
        L(x + 90, 1410, x + 222, 1410, card.color, {strokeWidth: 3, strokeLinecap: 'round'}),
      );
    }),
  );
}

function SceneFour({scene, frame}) {
  return h(SleepTwoProcessPlate, {scene, frame});
}

function FactChip({x, y, width, label, value, accent, progress}) {
  const p = clamp01(progress);
  return G(
    {
      opacity: p,
      transform: `translate(0 ${(1 - easeOutCubic(p)) * 18})`,
    },
    R(x, y, width, 88, rgba(PAL.night, 0.9), {
      rx: 15,
      stroke: accent,
      strokeWidth: 2,
    }),
    T(x + 18, y + 29, label, {
      fontSize: 14,
      fontWeight: 800,
      letterSpacing: 1.6,
      fill: accent,
    }),
    T(x + 18, y + 63, value, {
      fontSize: 24,
      fontWeight: 800,
      fill: PAL.ivory,
    }),
  );
}

function SceneFive({scene, frame}) {
  const sun = after(scene, frame, 'sunlight', 1.8, -0.1, easeInOutCubic);
  const firstWake = after(scene, frame, 'firstWake', 0.8, -0.1);
  const call = after(scene, frame, 'callBilal', 0.4, -0.1);
  const honest = after(scene, frame, 'honest', 0.45, -0.1);
  const noBlame = after(scene, frame, 'noBlame', 0.45, -0.1);
  const next = after(scene, frame, 'nextAction', 0.45, -0.15);
  const companionWakeA = after(scene, frame, 'firstWake', 0.85, 0.55);
  const companionWakeB = after(scene, frame, 'firstWake', 0.85, 0.95);
  const sunY = lerp(760, 610, sun);
  const lightSweep = lerp(1120, -80, sun);
  const speaking = honest > 0.3 && noBlame < 0.4 ? 'speak' : 'calm';
  return StageSvg(
    null,
    h(SkyDome, {id: ID, dawn: 0.45 + sun * 0.55, day: sun * 0.55, moonX: 160, moonY: 330}),
    h(SunRise, {id: ID, x: 835, y: sunY, radius: 64, opacity: 0.4 + sun * 0.6, rise: sun}),
    h(LayeredDesert, {id: ID, frame, dawn: 0.5 + sun * 0.5, day: sun * 0.45, horizon: 815}),
    Poly([
      [900, sunY + 20],
      [lightSweep + 560, 1350],
      [lightSweep - 420, 1350],
    ], rgba(PAL.marigold, 0.08 + sun * 0.16)),
    h(LowCanopy, {id: ID, x: 265, y: 1180, scale: 1.1, dawn: sun, frame}),
    h(CampMat, {id: ID, x: 240, y: 1245, width: 225, height: 80, tone: 'cinnabar'}),
    h(CampMat, {id: ID, x: 455, y: 1285, width: 210, height: 76, tone: 'turquoise'}),
    h(CampMat, {id: ID, x: 700, y: 1285, width: 210, height: 76, tone: 'cinnabar'}),
    P(`M 220 1255 L ${lerp(20, 160, sun)} 1285`, 'none', {
      stroke: rgba(PAL.ink, 0.25),
      strokeWidth: 18,
      strokeLinecap: 'round',
    }),
    h(Companion, {
      id: ID,
      x: 245,
      y: 1245,
      scale: 1.25,
      variant: 'cinnabar',
      pose: 'sleep',
      wake: companionWakeA,
      frame,
      phase: 5,
    }),
    h(Companion, {
      id: ID,
      x: 445,
      y: 1280,
      scale: 1.18,
      variant: 'palm',
      pose: 'sleep',
      wake: companionWakeB,
      frame,
      phase: 17,
    }),
    h(Dromedary, {
      id: ID,
      x: 725,
      y: 1218,
      scale: 1.48,
      state: 'couch',
      frame,
      pack: false,
      phase: 11,
    }),
    h(Companion, {
      id: ID,
      x: 605,
      y: 1228,
      scale: 1.56,
      variant: 'bilal',
      pose: 'lean',
      startled: call,
      droop: (1 - call) * 30,
      mouth: speaking,
      frame,
      flip: call > 0.75,
      phase: 4,
    }),
    h(CalloutPlate, {
      x: 54,
      y: 285,
      width: 972,
      kicker: 'TERBANGUN PERTAMA · MAKNA RIWAYAT',
      title: '“Wahai Bilal!”',
      body: 'Arah suara dari luar bingkai; Rasulullah tidak digambarkan.',
      accent: PAL.marigold,
      progress: plateProgress(scene, frame, 'callBilal', 'honest', -0.06, -0.30),
    }),
    h(CalloutPlate, {
      x: 54,
      y: 285,
      width: 972,
      kicker: 'JAWABAN JUJUR BILAL · MAKNA RIWAYAT',
      title: '“Kantuk yang sama menguasai diriku.”',
      body: 'Bilal menjawab jujur tanpa mengarang dalih.',
      accent: PAL.turquoise,
      progress: plateProgress(scene, frame, 'honest', null, -0.06),
    }),
    CategoryPill({
      x: 58,
      y: 1248,
      label: 'YANG TERCATAT DALAM MUSLIM 680a',
      tone: 'fact',
      width: 370,
      opacity: noBlame,
    }),
    h(FactChip, {
      x: 56,
      y: 1300,
      width: 304,
      label: 'TIDAK DIREKAM',
      value: 'Tanpa makian',
      accent: PAL.linen,
      progress: noBlame,
    }),
    h(FactChip, {
      x: 388,
      y: 1300,
      width: 304,
      label: 'TIDAK DIREKAM',
      value: 'Tanpa hukuman',
      accent: PAL.linen,
      progress: noBlame,
    }),
    h(FactChip, {
      x: 720,
      y: 1300,
      width: 304,
      label: 'ARAH PERHATIAN',
      value: 'Tindakan berikutnya',
      accent: PAL.marigold,
      progress: next,
    }),
    next > 0.05 ? G(
      {opacity: next},
      strokePath('M 805 1408 L 970 1408', PAL.marigold, 3),
      Poly([[986, 1408], [969, 1399], [969, 1417]], PAL.marigold),
    ) : null,
  );
}

function TakeawaySteps({scene, frame}) {
  const show = after(scene, frame, 'leadership', 0.4);
  const one = after(scene, frame, 'stepStop', 0.4, -0.05);
  const two = after(scene, frame, 'stepMove', 0.4, -0.05);
  const three = after(scene, frame, 'stepRepair', 0.4, -0.05);
  const items = [
    {
      title: 'Hentikan kejutan',
      sub: 'Jangan larut menyalahkan',
      p: one,
      color: PAL.turquoise,
    },
    {
      title: 'Gerakkan rombongan',
      sub: 'Beralih ke tindakan nyata',
      p: two,
      color: PAL.marigold,
    },
    {
      title: 'Mulai perbaikan',
      sub: 'Siapkan wudhu & shalat',
      p: three,
      color: PAL.coral,
    },
  ];
  return G(
    {opacity: show},
    R(48, 1178, 984, 264, rgba(PAL.night, 0.90), {
      rx: 22,
      stroke: rgba(PAL.cinnabar, 0.65),
      strokeWidth: 2,
    }),
    T(70, 1212, 'AMBILAN PELAJARAN · BUKAN KUTIPAN ALASAN DARI RIWAYAT', {
      fontSize: 16,
      fontWeight: 800,
      letterSpacing: 1.8,
      fill: PAL.coral,
    }),
    ...items.map((item, index) => {
      const x = 68 + index * 322;
      const p = backOut(item.p);
      return G(
        {
          key: item.title,
          opacity: clamp01(p),
          transform: `translate(0 ${(1 - p) * 24})`,
        },
        R(x, 1232, 300, 188, rgba(PAL.indigo, 0.96), {
          rx: 16,
          stroke: item.color,
          strokeWidth: 2,
        }),
        NumberDisc({x: x + 36, y: 1270, value: index + 1, active: p, accent: item.color, radius: 20}),
        T(x + 68, 1278, item.title, {
          fontSize: 23,
          fontWeight: 800,
          fill: PAL.ivory,
        }),
        T(x + 20, 1325, item.sub, {
          fontSize: 18,
          fontWeight: 600,
          fill: PAL.linen,
        }),
        L(x + 20, 1350, x + 280, 1350, rgba(item.color, 0.45), {strokeWidth: 2}),
        index === 0 ? P('M 120 1385 L 145 1372 L 170 1385', 'none', {
          stroke: item.color,
          strokeWidth: 3,
          strokeLinecap: 'round',
        }) : null,
        index === 1 ? G(
          null,
          L(x + 105, 1382, x + 195, 1382, item.color, {strokeWidth: 3}),
          Poly([[x + 205, 1382], [x + 190, 1374], [x + 190, 1390]], item.color),
        ) : null,
        index === 2 ? strokePath(`M ${x + 125} 1383 L ${x + 145} 1398 L ${x + 180} 1368`, item.color, 4) : null,
      );
    }),
  );
}

function SceneSix({scene, frame}) {
  const command = after(scene, frame, 'command', 0.45);
  const lead = between(scene, frame, 'lead', 'textLimit', -0.15, 1.6, easeInOutCubic);
  const textLimit = after(scene, frame, 'textLimit', 0.5, -0.2);
  const leadership = after(scene, frame, 'leadership', 0.5);
  const dx = lead * 145;
  const walking = lead > 0.02 && lead < 0.98 ? 1 : lead < 0.98 ? 0.4 : 0.1;
  return StageSvg(
    null,
    h(SkyDome, {id: ID, dawn: 0.85, day: 0.35, sunX: 860, sunY: 610}),
    h(SunRise, {id: ID, x: 860, y: 615, radius: 58, opacity: 0.9}),
    h(LayeredDesert, {id: ID, frame, dawn: 0.85, day: 0.3, horizon: 800, shift: -lead * 45}),
    h(OldCampTrace, {x: 185, y: 1300, active: 1 - lead * 0.55}),
    P('M 245 1260 C 425 1215 615 1255 885 1195', 'none', {
      stroke: rgba(PAL.marigold, 0.65),
      strokeWidth: 3.5,
      strokeDasharray: `${(lead * 600).toFixed(1)} 620`,
    }),
    G(
      {opacity: textLimit},
      h(WaterSkin, {x: 940, y: 1175, scale: 1.05}),
      h(CopperBasin, {id: ID, x: 865, y: 1200, scale: 0.8, frame, active: 0}),
      T(900, 1238, 'TEMPAT BERIKUTNYA', {
        textAnchor: 'middle',
        fontSize: 15,
        fontWeight: 800,
        letterSpacing: 1.5,
        fill: PAL.turquoise,
      }),
    ),
    G(
      {transform: `translate(${dx.toFixed(1)} ${(-lead * 22).toFixed(1)})`},
      h(Dromedary, {
        id: ID,
        x: 360,
        y: 1150,
        scale: 1.12,
        state: lead > 0.03 && lead < 0.98 ? 'walk' : 'stand',
        frame,
        walk: walking,
        reinTo: camelRein(360, 1150, 1.12, false, 150, 1165, 1.04),
      }),
      h(Companion, {
        id: ID,
        x: 150,
        y: 1165,
        scale: 1.04,
        variant: 'bilal',
        pose: 'lead',
        frame,
        walk: walking,
      }),
      h(Dromedary, {
        id: ID,
        x: 650,
        y: 1255,
        scale: 1.04,
        state: lead > 0.03 && lead < 0.98 ? 'walk' : 'stand',
        frame,
        walk: walking,
        coat: '#946B50',
        coatLight: '#B78B68',
        coatShade: '#684A3C',
        phase: 15,
        reinTo: camelRein(650, 1255, 1.04, false, 455, 1270, 1.0),
      }),
      h(Companion, {
        id: ID,
        x: 455,
        y: 1270,
        scale: 1.0,
        variant: 'cinnabar',
        pose: 'lead',
        frame,
        walk: walking,
        phase: 9,
      }),
      h(Companion, {
        id: ID,
        x: 850,
        y: 1220,
        scale: 1.0,
        variant: 'palm',
        pose: 'walk',
        frame,
        walk: walking,
        phase: 20,
      }),
    ),
    h(CalloutPlate, {
      x: 54,
      y: 276,
      width: 640,
      kicker: 'TERCATAT · MAKNA PERINTAH RASULULLAH',
      title: '“Tuntunlah tunggangan kalian…”',
      body: 'Para sahabat menuntun unta agak menjauh.',
      accent: PAL.marigold,
      progress: plateProgress(scene, frame, 'command', 'textLimit', -0.05, -0.2),
    }),
    h(CalloutPlate, {
      x: 54,
      y: 276,
      width: 972,
      kicker: 'BATAS TEKS · MUSLIM 680a',
      title: 'Alasan psikologis tidak dijabarkan',
      body: 'Riwayat mencatat perpindahannya tanpa menguraikan motif batin.',
      accent: PAL.turquoise,
      progress: plateProgress(scene, frame, 'textLimit', 'leadership', -0.05, -0.2),
    }),
    h(TakeawaySteps, {scene, frame}),
  );
}

function MacroWuduHands({frame, pour}) {
  const rub = Math.sin(frame * 0.28) * 7 * pour;
  const skin = '#A87252';
  const skinLight = '#C5906B';
  return G(
    null,
    P('M 205 820 Q 300 825 425 892 L 405 945 Q 295 892 195 882 Z', PAL.indigo, {
      stroke: PAL.ink,
      strokeWidth: 2.5,
    }),
    StitchLine({x1: 385, y1: 875, x2: 370, y2: 928, color: PAL.turquoise, width: 3}),
    P(`M 412 888 Q ${468 + rub} 894 ${500 + rub} 918 Q ${512 + rub} 934 ${492 + rub} 946 L 428 938 Q 398 924 412 888 Z`, skin, {
      stroke: PAL.ink,
      strokeWidth: 2.2,
    }),
    P(`M ${472 + rub} 907 L ${518 + rub} 924 M ${466 + rub} 918 L ${512 + rub} 936`, 'none', {
      stroke: skinLight,
      strokeWidth: 4,
      strokeLinecap: 'round',
    }),
    P('M 760 845 Q 665 860 545 925 L 566 976 Q 670 922 770 908 Z', '#1C3B5E', {
      stroke: PAL.ink,
      strokeWidth: 2.5,
    }),
    StitchLine({x1: 580, y1: 910, x2: 596, y2: 960, color: PAL.marigold, width: 3}),
    P(`M 552 922 Q ${505 - rub} 925 ${480 - rub} 952 Q ${474 - rub} 968 ${496 - rub} 978 L 556 972 Q 580 950 552 922 Z`, skin, {
      stroke: PAL.ink,
      strokeWidth: 2.2,
    }),
    P(`M ${508 - rub} 944 L ${476 - rub} 960 M ${515 - rub} 956 L ${484 - rub} 971`, 'none', {
      stroke: skinLight,
      strokeWidth: 4,
      strokeLinecap: 'round',
    }),
    pour > 0.05 ? G(
      {opacity: pour},
      C(505, 968, 5, PAL.ivory, {opacity: 0.8}),
      C(526, 992, 4, PAL.water, {opacity: 0.85}),
      C(488, 1004, 3.5, PAL.ivory, {opacity: 0.75}),
    ) : null,
  );
}

function WuduCloseup({scene, frame, opacity}) {
  const pour = between(scene, frame, 'wudu', 'iqamah', -0.1, -0.25, smooth);
  const tilt = pour * 32;
  return G(
    {opacity: clamp01(opacity)},
    R(0, 0, 1080, 1500, paint(ID, 'sky-dawn')),
    P(pointedArch(115, 265, 850, 1080), rgba(PAL.indigo, 0.82), {
      stroke: rgba(PAL.marigold, 0.45),
      strokeWidth: 5,
    }),
    P(pointedArch(145, 295, 790, 1050), paint(ID, 'lattice'), {opacity: 0.22}),
    h(LayeredDesert, {id: ID, frame, dawn: 0.9, horizon: 880}),
    h(Companion, {
      id: ID,
      x: 215,
      y: 1015,
      scale: 1.15,
      variant: 'palm',
      pose: 'stand',
      frame,
      opacity: 0.42,
    }),
    h(Companion, {
      id: ID,
      x: 865,
      y: 1025,
      scale: 1.12,
      variant: 'cinnabar',
      pose: 'stand',
      frame,
      flip: true,
      opacity: 0.38,
    }),
    h(CopperBasin, {
      id: ID,
      x: 520,
      y: 1110,
      scale: 2.25,
      frame,
      active: pour,
    }),
    h(MacroWuduHands, {frame, pour}),
    h(GlazedEwer, {
      id: ID,
      x: 610,
      y: 855,
      scale: 1.85,
      tilt,
    }),
    h(PouringWater, {
      id: ID,
      x1: lerp(522, 624, pour),
      y1: lerp(683, 661, pour),
      x2: 505,
      y2: 910,
      amount: pour,
      frame,
    }),
    h(PouringWater, {
      id: ID,
      x1: 515,
      y1: 968,
      x2: 555,
      y2: 1058,
      amount: pour * 0.78,
      frame,
    }),
    CategoryPill({
      x: 620,
      y: 340,
      label: 'MAKRO · TANPA FIGUR RASULULLAH',
      tone: 'fact',
      width: 390,
      opacity: after(scene, frame, 'wudu', 0.35),
    }),
  );
}

function IqamahMedium({scene, frame, opacity}) {
  const raise = after(scene, frame, 'iqamah', 0.35, -0.15);
  const ring = singlePulse(frame, anchor(scene, 'iqamah') + 0.45, 1.3);
  return G(
    {opacity: clamp01(opacity)},
    R(0, 0, 1080, 1500, paint(ID, 'sky-dawn')),
    h(LayeredDesert, {id: ID, frame, dawn: 0.9, horizon: 820}),
    P(pointedArch(215, 290, 650, 960), rgba(PAL.night, 0.28), {
      stroke: rgba(PAL.marigold, 0.45),
      strokeWidth: 4,
    }),
    h(CampMat, {id: ID, x: 540, y: 1260, width: 310, height: 96, tone: 'turquoise'}),
    h(Companion, {
      id: ID,
      x: 540,
      y: 1240,
      scale: 2.05,
      variant: 'bilal',
      pose: raise > 0.35 ? 'iqamah' : 'stand',
      mouth: raise > 0.5 ? 'speak' : 'calm',
      frame,
    }),
    G(
      {opacity: raise},
      P('M 622 805 A 86 86 0 0 1 625 882', 'none', {
        stroke: PAL.marigold,
        strokeWidth: 3,
        strokeLinecap: 'round',
        opacity: 0.55 + ring * 0.45,
      }),
      P('M 642 785 A 112 112 0 0 1 646 902', 'none', {
        stroke: PAL.turquoise,
        strokeWidth: 2.5,
        strokeLinecap: 'round',
        opacity: 0.4 + ring * 0.45,
      }),
    ),
    SubjectTag({
      x: 680,
      y: 650,
      label: 'Bilal · ikamah',
      sublabel: 'Shalat hendak didirikan',
      accent: PAL.marigold,
      targetX: 610,
      targetY: 850,
      opacity: raise,
    }),
  );
}

function CongregationWide({scene, frame, opacity}) {
  const bow = localRange(frame, anchor(scene, 'rows') + 0.35, anchor(scene, 'rows') + 1.15, smooth);
  const prostrate = localRange(frame, anchor(scene, 'duty') + 0.15, anchor(scene, 'duty') + 0.95, smooth);
  const standWeight = clamp01(1 - bow * 1.4);
  const bowWeight = clamp01(bow * 1.3) * (1 - prostrate);
  const sujudWeight = clamp01(prostrate * 1.25);
  const rowOne = [
    {x: 205, y: 1235, variant: 'palm', s: 1.38},
    {x: 400, y: 1250, variant: 'cinnabar', s: 1.42},
    {x: 680, y: 1250, variant: 'sand', s: 1.42},
    {x: 875, y: 1235, variant: 'plum', s: 1.38},
  ];
  const rowTwo = [
    {x: 300, y: 1355, variant: 'plum', s: 1.3},
    {x: 540, y: 1370, variant: 'palm', s: 1.34},
    {x: 780, y: 1355, variant: 'cinnabar', s: 1.3},
  ];
  const people = [...rowOne, ...rowTwo];
  return G(
    {opacity: clamp01(opacity)},
    R(0, 0, 1080, 1500, '#17314D'),
    R(0, 980, 1080, 520, '#9A7056'),
    Poly([[160, 995], [920, 995], [1040, 1450], [40, 1450]], '#6E3D35', {opacity: 0.55}),
    Poly([[190, 1005], [890, 1005], [995, 1445], [85, 1445]], 'none', {
      stroke: PAL.marigold,
      strokeWidth: 4,
      strokeOpacity: 0.7,
    }),
    R(0, 250, 1080, 745, '#24405F'),
    R(0, 250, 1080, 745, paint(ID, 'lattice'), {opacity: 0.24}),
    R(0, 850, 1080, 145, '#7B5342'),
    KilimBand({x: 0, y: 866, width: 188, height: 30, step: 38}),
    KilimBand({x: 892, y: 866, width: 188, height: 30, step: 38}),
    Diamond({x: 120, y: 560, size: 44, outer: PAL.cinnabar, inner: PAL.marigold}),
    Diamond({x: 960, y: 560, size: 44, outer: PAL.cinnabar, inner: PAL.marigold}),
    P(pointedArch(250, 265, 580, 700), paint(ID, 'sky-dawn'), {
      stroke: '#6B4A3B',
      strokeWidth: 18,
    }),
    R(190, 265, 44, 730, '#51392F', {stroke: PAL.ink, strokeWidth: 2}),
    R(846, 265, 44, 730, '#51392F', {stroke: PAL.ink, strokeWidth: 2}),
    KilimBand({x: 194, y: 900, width: 36, height: 80, step: 36}),
    KilimBand({x: 850, y: 900, width: 36, height: 80, step: 36}),
    P(pointedArch(285, 300, 510, 665), 'none', {
      stroke: PAL.marigold,
      strokeWidth: 3,
    }),
    h(SunRise, {id: ID, x: 540, y: 690, radius: 56, opacity: 0.75}),
    P('M 0 995 L 1080 995 M 0 1135 L 1080 1135', 'none', {
      stroke: rgba(PAL.ivory, 0.25),
      strokeWidth: 3,
    }),
    R(475, 965, 130, 44, rgba(PAL.marigold, 0.16), {
      rx: 8,
      stroke: rgba(PAL.marigold, 0.5),
      strokeWidth: 1.5,
      strokeDasharray: '7 6',
    }),
    T(540, 948, 'POSISI IMAM DI LUAR TAMPILAN · TIDAK DIGAMBAR', {
      textAnchor: 'middle',
      fontSize: 14,
      fontWeight: 800,
      letterSpacing: 1.2,
      fill: PAL.marigold,
    }),
    ...people.map((person, index) => G(
      {key: `${person.variant}-${index}`},
      h(CampMat, {
        id: ID,
        x: person.x,
        y: person.y + 10,
        width: 130,
        height: 50,
        tone: index % 2 ? 'cinnabar' : 'turquoise',
        opacity: 0.78,
      }),
      standWeight > 0.02 ? h(Companion, {
        id: ID,
        x: person.x,
        y: person.y,
        scale: person.s,
        variant: person.variant,
        pose: 'pray',
        back: true,
        frame,
        phase: index * 4,
        opacity: standWeight,
      }) : null,
      bowWeight > 0.02 ? h(Companion, {
        id: ID,
        x: person.x,
        y: person.y,
        scale: person.s,
        variant: person.variant,
        pose: 'bow',
        back: true,
        frame,
        opacity: bowWeight,
      }) : null,
      sujudWeight > 0.02 ? h(Companion, {
        id: ID,
        x: person.x - 10,
        y: person.y + 5,
        scale: person.s,
        variant: person.variant,
        pose: 'prostrate',
        frame,
        opacity: sujudWeight,
      }) : null,
    )),
    CategoryPill({
      x: 315,
      y: 835,
      label: 'BERBARIS · SERENTAK · BERJAMAAH',
      tone: 'fact',
      width: 450,
      opacity: after(scene, frame, 'rows', 0.4),
    }),
  );
}

function SceneSeven({scene, frame}) {
  const t = seconds(frame);
  const toIqamah = after(scene, frame, 'iqamah', 0.20, -0.22);
  const toPrayer = after(scene, frame, 'prayer', 0.20, -0.22);
  const wuduOpacity = 1 - toIqamah;
  const iqamahOpacity = toIqamah * (1 - toPrayer);
  const prayerOpacity = toPrayer;
  const activeIndex = t < anchor(scene, 'iqamah') - 0.1
    ? 0
    : t < anchor(scene, 'prayer') - 0.1
      ? 1
      : 2;
  const railIn = after(scene, frame, 'arrive', 0.45);
  return StageSvg(
    null,
    wuduOpacity > 0.01 ? h(WuduCloseup, {scene, frame, opacity: wuduOpacity}) : null,
    iqamahOpacity > 0.01 ? h(IqamahMedium, {scene, frame, opacity: iqamahOpacity}) : null,
    prayerOpacity > 0.01 ? h(CongregationWide, {scene, frame, opacity: prayerOpacity}) : null,
    R(0, 1215, 1080, 250, rgba(PAL.night, 0.35)),
    h(OrderRail, {
      y: 1310,
      activeIndex,
      progress: railIn,
      items: [
        {title: 'Berwudhu', subtitle: 'Kembali suci'},
        {title: 'Ikamah & barisan', subtitle: 'Bilal · saf rapi'},
        {title: 'Shalat Subuh', subtitle: 'Dua rakaat berjamaah'},
      ],
    }),
  );
}

function RulingCheck({x, y, size = 44, progress = 1, color = PAL.turquoise}) {
  return G(
    {transform: `translate(${x} ${y})`, opacity: clamp01(progress)},
    C(0, 0, size, rgba(PAL.night, 0.85), {stroke: color, strokeWidth: 3}),
    CompassTickRing({cx: 0, cy: 0, radius: size + 9, count: 24, color, progress}),
    strokePath(`M ${-size * 0.42} 1 L ${-size * 0.1} ${size * 0.32} L ${size * 0.45} ${-size * 0.32}`, color, 5),
  );
}

function RulingPanelOne({scene, frame, active}) {
  const reveal = after(scene, frame, 'rule', 0.5, -0.2);
  const quran = after(scene, frame, 'quran', 0.5, -0.1);
  const accent = active ? PAL.marigold : PAL.turquoiseDark;
  return G(
    {
      opacity: 0.58 + reveal * 0.42,
      transform: `translate(${(1 - backOut(reveal)) * -28} 0)`,
    },
    R(54, 360, 972, 304, rgba(active ? PAL.indigo : PAL.night, 0.94), {
      rx: 22,
      stroke: accent,
      strokeWidth: active ? 3 : 1.6,
    }),
    KilimBand({
      x: 72,
      y: 376,
      width: 936,
      height: 20,
      step: 42,
      base: PAL.night,
      outer: active ? PAL.cinnabar : PAL.slate,
      opacity: 0.4 + reveal * 0.6,
    }),
    NumberDisc({x: 102, y: 438, value: 1, active: reveal, accent: PAL.marigold}),
    T(140, 433, 'MUSLIM 680a · KETIKA TERINGAT', {
      fontSize: 17,
      fontWeight: 800,
      letterSpacing: 1.8,
      fill: PAL.turquoise,
    }),
    T(140, 490, 'Siapa yang lupa suatu shalat,', {
      fontFamily: DISPLAY,
      fontSize: 35,
      fontWeight: 700,
      fill: PAL.ivory,
    }),
    T(140, 538, 'hendaklah shalat ketika teringat.', {
      fontSize: 31,
      fontWeight: 800,
      fill: PAL.marigold,
    }),
    G(
      {opacity: quran},
      R(88, 574, 770, 66, rgba(PAL.turquoiseDark, 0.32), {
        rx: 12,
        stroke: rgba(PAL.turquoise, 0.7),
        strokeWidth: 1.6,
      }),
      T(108, 602, 'QS THAHA 20:14 · DISEBUT DALAM RIWAYAT', {
        fontSize: 14,
        fontWeight: 800,
        letterSpacing: 1.5,
        fill: PAL.turquoise,
      }),
      T(108, 629, '“Dirikanlah shalat untuk mengingat-Ku.”', {
        fontFamily: DISPLAY,
        fontSize: 24,
        fontWeight: 600,
        fill: PAL.ivory,
      }),
    ),
    G(
      {transform: 'translate(925 500)'},
      P(pointedArch(-48, -76, 96, 150), rgba(PAL.turquoise, 0.18), {
        stroke: PAL.marigold,
        strokeWidth: 2,
      }),
      Diamond({x: 0, y: -2, size: 28, outer: PAL.cinnabar, inner: PAL.marigold}),
      T(0, 106, 'INGAT', {
        textAnchor: 'middle',
        fontSize: 15,
        fontWeight: 800,
        letterSpacing: 2,
        fill: PAL.marigold,
      }),
    ),
  );
}

function RulingPanelTwo({scene, frame, active}) {
  const reveal = after(scene, frame, 'bukhari', 0.5, -0.15);
  const expiation = after(scene, frame, 'expiation', 0.45, -0.15);
  const accent = active ? PAL.turquoise : PAL.slate;
  return G(
    {
      opacity: 0.55 + reveal * 0.45,
      transform: `translate(${(1 - backOut(reveal)) * 28} 0)`,
    },
    R(54, 684, 972, 312, rgba(active ? PAL.indigo : PAL.night, 0.94), {
      rx: 22,
      stroke: accent,
      strokeWidth: active ? 3 : 1.6,
    }),
    NumberDisc({x: 102, y: 730, value: 2, active: reveal, accent: PAL.turquoise}),
    T(140, 725, 'BUKHARI 597 · MUSLIM 684a', {
      fontSize: 17,
      fontWeight: 800,
      letterSpacing: 1.8,
      fill: PAL.turquoise,
    }),
    T(84, 795, 'Tidak ada kafarat baginya', {
      fontFamily: DISPLAY,
      fontSize: 38,
      fontWeight: 700,
      fill: PAL.ivory,
    }),
    T(84, 848, 'kecuali menunaikan shalat itu.', {
      fontSize: 33,
      fontWeight: 800,
      fill: PAL.marigold,
    }),
    L(86, 875, 770, 875, rgba(PAL.turquoise, 0.35), {strokeWidth: 2}),
    T(86, 915, 'Tegas pada kewajibannya,', {
      fontSize: 23,
      fontWeight: 700,
      fill: PAL.linen,
    }),
    T(86, 950, 'sekaligus jelas jalan kembali yang diajarkan.', {
      fontSize: 23,
      fontWeight: 600,
      fill: PAL.linen,
    }),
    h(RulingCheck, {x: 918, y: 840, size: 50, progress: expiation, color: PAL.turquoise}),
    T(918, 930, 'SHALAT', {
      textAnchor: 'middle',
      fontSize: 16,
      fontWeight: 800,
      letterSpacing: 2,
      fill: expiation > 0.4 ? PAL.marigold : PAL.slate,
    }),
  );
}

function RulingPanelThree({scene, frame, active}) {
  const reveal = after(scene, frame, 'abuQatadah', 0.5, -0.15);
  const delay = after(scene, frame, 'wakingNeglect', 0.45, -0.2);
  const leftAccent = active && delay < 0.45 ? PAL.turquoise : PAL.turquoiseDark;
  const rightAccent = delay > 0.25 ? PAL.coral : PAL.slate;
  return G(
    {
      opacity: 0.52 + reveal * 0.48,
      transform: `translate(0 ${(1 - backOut(reveal)) * 26})`,
    },
    R(54, 1016, 972, 422, rgba(active ? PAL.indigo : PAL.night, 0.95), {
      rx: 22,
      stroke: active ? PAL.coral : PAL.slate,
      strokeWidth: active ? 3 : 1.6,
    }),
    NumberDisc({x: 102, y: 1062, value: 3, active: reveal, accent: PAL.coral}),
    T(140, 1057, 'MUSLIM 681 · RIWAYAT ABU QATADAH', {
      fontSize: 17,
      fontWeight: 800,
      letterSpacing: 1.8,
      fill: PAL.coral,
    }),
    T(140, 1090, 'Membedakan tidur dari penundaan saat terjaga', {
      fontSize: 21,
      fontWeight: 700,
      fill: PAL.ivory,
    }),
    R(76, 1116, 448, 296, rgba(PAL.night, 0.7), {
      rx: 16,
      stroke: leftAccent,
      strokeWidth: 2.2,
    }),
    R(552, 1116, 452, 296, rgba(PAL.night, 0.76), {
      rx: 16,
      stroke: rightAccent,
      strokeWidth: delay > 0.25 ? 3 : 1.8,
    }),
    P('M 120 1162 A 22 22 0 1 0 142 1190 A 18 18 0 0 1 120 1162 Z', PAL.turquoise),
    T(166, 1178, 'KETIKA TERTIDUR', {
      fontSize: 17,
      fontWeight: 800,
      letterSpacing: 1.5,
      fill: PAL.turquoise,
    }),
    T(98, 1242, 'Tidak ada kelalaian', {
      fontFamily: DISPLAY,
      fontSize: 31,
      fontWeight: 700,
      fill: PAL.ivory,
    }),
    T(98, 1282, 'dalam keadaan tidur.', {
      fontFamily: DISPLAY,
      fontSize: 31,
      fontWeight: 700,
      fill: PAL.ivory,
    }),
    T(98, 1330, 'Tunaikan ketika sadar,', {
      fontSize: 21,
      fontWeight: 600,
      fill: PAL.linen,
    }),
    T(98, 1362, 'lalu esok kembali pada waktunya.', {
      fontSize: 20,
      fontWeight: 600,
      fill: PAL.linen,
    }),
    G(
      {transform: 'translate(602 1172)'},
      C(0, 0, 22, 'none', {stroke: PAL.coral, strokeWidth: 3}),
      L(0, 0, 0, -13, PAL.coral, {strokeWidth: 3, strokeLinecap: 'round'}),
      L(0, 0, 10, 5, PAL.coral, {strokeWidth: 3, strokeLinecap: 'round'}),
    ),
    T(638, 1178, 'SAAT SUDAH TERJAGA', {
      fontSize: 17,
      fontWeight: 800,
      letterSpacing: 1.5,
      fill: delay > 0.25 ? PAL.coral : PAL.linen,
    }),
    T(576, 1242, 'Kelalaian terletak', {
      fontFamily: DISPLAY,
      fontSize: 31,
      fontWeight: 700,
      fill: PAL.ivory,
    }),
    T(576, 1282, 'pada penundaan.', {
      fontFamily: DISPLAY,
      fontSize: 31,
      fontWeight: 700,
      fill: delay > 0.25 ? PAL.marigold : PAL.ivory,
    }),
    T(576, 1330, 'Yaitu menahan shalat hingga', {
      fontSize: 20,
      fontWeight: 600,
      fill: PAL.linen,
    }),
    T(576, 1362, 'tiba waktu shalat berikutnya.', {
      fontSize: 20,
      fontWeight: 600,
      fill: PAL.linen,
    }),
    delay > 0.05 ? L(578, 1390, 980, 1390, PAL.coral, {
      strokeWidth: 4,
      strokeLinecap: 'round',
      strokeDasharray: `${delay * 410} 420`,
    }) : null,
  );
}

function SceneEight({scene, frame}) {
  const t = seconds(frame);
  const intro = after(scene, frame, 'afterPrayer', 0.4);
  const activePanel = t < anchor(scene, 'bukhari') - 0.2
    ? 1
    : t < anchor(scene, 'abuQatadah') - 0.2
      ? 2
      : 3;
  return StageSvg(
    null,
    R(0, 0, 1080, 1920, PAL.night),
    R(0, 0, 1080, 1500, paint(ID, 'lattice'), {opacity: 0.14}),
    P(pointedArch(24, 215, 1032, 1260), rgba(PAL.indigo, 0.45), {
      stroke: rgba(PAL.marigold, 0.35),
      strokeWidth: 3,
    }),
    P(pointedArch(38, 230, 1004, 1240), 'none', {
      stroke: rgba(PAL.turquoise, 0.32),
      strokeWidth: 2,
    }),
    G(
      {opacity: intro},
      T(58, 278, 'SEUSAI SHALAT · INTI AJARAN', {
        fontSize: 17,
        fontWeight: 800,
        letterSpacing: 2.3,
        fill: PAL.turquoise,
      }),
      T(56, 328, 'Tiga ketegasan · makna terjemah', {
        fontFamily: DISPLAY,
        fontSize: 40,
        fontWeight: 700,
        fill: PAL.ivory,
      }),
      T(1024, 326, `${activePanel}/3`, {
        textAnchor: 'end',
        fontFamily: DISPLAY,
        fontSize: 34,
        fontWeight: 700,
        fill: PAL.marigold,
      }),
    ),
    h(RulingPanelOne, {scene, frame, active: activePanel === 1}),
    h(RulingPanelTwo, {scene, frame, active: activePanel === 2}),
    h(RulingPanelThree, {scene, frame, active: activePanel === 3}),
    T(540, 1462, 'Kutipan disajikan sebagai makna terjemah; setiap nomor riwayat dicantumkan.', {
      textAnchor: 'middle',
      fontSize: 16,
      fontWeight: 600,
      fill: PAL.linen,
      opacity: 0.8,
    }),
  );
}

function ActionDiptych({scene, frame, opacity}) {
  const wash = after(scene, frame, 'wuduNow', 0.4, -0.1);
  const pray = after(scene, frame, 'twoRakaat', 0.4, -0.1);
  const bow = localRange(frame, anchor(scene, 'twoRakaat') + 0.45, anchor(scene, 'twoRakaat') + 1.2, smooth);
  const sujud = localRange(frame, anchor(scene, 'twoRakaat') + 1.55, anchor(scene, 'twoRakaat') + 2.3, smooth);
  const modernPose = sujud > 0.45 ? 'prostrate' : bow > 0.45 ? 'bow' : 'pray';
  return G(
    {opacity: clamp01(opacity)},
    R(0, 220, 1080, 1100, rgba(PAL.night, 0.88)),
    P(pointedArch(54, 430, 452, 660), rgba(PAL.indigo, 0.96), {
      stroke: PAL.turquoise,
      strokeWidth: 3,
    }),
    P(pointedArch(574, 430, 452, 660), rgba(PAL.indigo, 0.96), {
      stroke: PAL.marigold,
      strokeWidth: 3,
    }),
    NumberDisc({x: 96, y: 500, value: 1, active: wash, accent: PAL.turquoise}),
    T(132, 508, 'BERWUDHU', {
      fontSize: 23,
      fontWeight: 800,
      fill: PAL.turquoise,
      letterSpacing: 1.4,
    }),
    NumberDisc({x: 616, y: 500, value: 2, active: pray, accent: PAL.marigold}),
    T(652, 508, 'TUNAIKAN SUBUH', {
      fontSize: 23,
      fontWeight: 800,
      fill: PAL.marigold,
      letterSpacing: 1.2,
    }),
    G(
      {opacity: wash},
      R(86, 770, 388, 290, paint(ID, 'floor-tile'), {opacity: 0.6}),
      R(96, 900, 368, 165, '#35516C', {rx: 10}),
      L(96, 955, 464, 955, rgba(PAL.ivory, 0.18), {strokeWidth: 2}),
      L(96, 1010, 464, 1010, rgba(PAL.ivory, 0.18), {strokeWidth: 2}),
      h(ModernMan, {
        id: ID,
        x: 238,
        y: 1045,
        scale: 1.42,
        pose: 'wash',
        frame,
        shirt: PAL.ivory,
      }),
      h(ModernSink, {
        id: ID,
        x: 325,
        y: 975,
        scale: 1.05,
        frame,
        water: wash,
      }),
      T(280, 1090, 'Suci dulu', {
        textAnchor: 'middle',
        fontSize: 21,
        fontWeight: 700,
        fill: PAL.turquoise,
      }),
    ),
    G(
      {opacity: pray},
      P(pointedArch(640, 565, 320, 420), 'none', {
        stroke: rgba(PAL.marigold, 0.35),
        strokeWidth: 2.5,
      }),
      h(FloorPrayerMat, {x: 800, y: 975, width: 230, height: 88, accent: PAL.marigold}),
      h(ModernMan, {
        id: ID,
        x: modernPose === 'prostrate' ? 755 : 765,
        y: 960,
        scale: 1.48,
        pose: modernPose,
        frame,
        cap: true,
        shirt: PAL.ivory,
        trousers: '#18293F',
      }),
      T(800, 1090, 'Saat teringat', {
        textAnchor: 'middle',
        fontSize: 21,
        fontWeight: 700,
        fill: PAL.marigold,
      }),
    ),
    Poly([[528, 740], [552, 728], [552, 752]], PAL.marigold, {opacity: pray}),
    G(
      {opacity: pray},
      R(574, 1115, 452, 88, rgba(PAL.marigold, 0.95), {rx: 18}),
      T(800, 1155, '2 RAKAAT FARDU SUBUH', {
        textAnchor: 'middle',
        fontSize: 27,
        fontWeight: 800,
        fill: PAL.night,
        letterSpacing: 1,
      }),
      T(800, 1186, 'Bukan menunggu Subuh esok hari', {
        textAnchor: 'middle',
        fontSize: 18,
        fontWeight: 700,
        fill: PAL.date,
      }),
    ),
    G(
      {opacity: wash},
      R(54, 1115, 452, 88, rgba(PAL.turquoiseDark, 0.9), {rx: 18}),
      T(280, 1155, 'JANGAN MENUNDA', {
        textAnchor: 'middle',
        fontSize: 27,
        fontWeight: 800,
        fill: PAL.ivory,
        letterSpacing: 1,
      }),
      T(280, 1186, 'Mulai dari wudhu ketika sudah sadar', {
        textAnchor: 'middle',
        fontSize: 18,
        fontWeight: 700,
        fill: PAL.linen,
      }),
    ),
  );
}

function PreventionRail({scene, frame}) {
  const show = after(scene, frame, 'prevention', 0.45, -0.1);
  const sleep = after(scene, frame, 'prevention', 0.4, 0.12);
  const alarms = after(scene, frame, 'sleepEnough', 0.4, -0.25);
  const buddy = after(scene, frame, 'alarms', 0.4, -0.15);
  const items = [
    {
      title: 'Tidur cukup',
      sub: 'Jangan biasakan begadang',
      p: sleep,
      color: PAL.turquoise,
    },
    {
      title: 'Alarm berlapis',
      sub: 'Jauh dari jangkauan kasur',
      p: alarms,
      color: PAL.marigold,
    },
    {
      title: 'Saling bangunkan',
      sub: 'Keluarga / teman serumah',
      p: buddy,
      color: PAL.coral,
    },
  ];
  return G(
    {opacity: show},
    R(36, 1208, 1008, 236, rgba(PAL.night, 0.95), {
      rx: 22,
      stroke: rgba(PAL.marigold, 0.55),
      strokeWidth: 2,
    }),
    T(56, 1238, 'SETELAH DITUNAIKAN · PERBAIKI SISTEM BANGUN', {
      fontSize: 17,
      fontWeight: 800,
      letterSpacing: 2,
      fill: PAL.marigold,
    }),
    ...items.map((item, index) => {
      const x = 54 + index * 330;
      const p = backOut(item.p);
      return G(
        {
          key: item.title,
          opacity: clamp01(p),
          transform: `translate(0 ${(1 - p) * 24})`,
        },
        R(x, 1260, 312, 166, rgba(PAL.night, 0.93), {
          rx: 18,
          stroke: item.color,
          strokeWidth: 2.2,
        }),
        R(x + 16, 1278, 38, 38, item.color, {rx: 10}),
        strokePath(`M ${x + 26} 1297 L ${x + 33} 1304 L ${x + 46} 1289`, PAL.night, 3),
        T(x + 68, 1306, item.title, {
          fontSize: 23,
          fontWeight: 800,
          fill: PAL.ivory,
        }),
        T(x + 18, 1352, item.sub, {
          fontSize: 18,
          fontWeight: 600,
          fill: PAL.linen,
        }),
        KilimBand({
          x: x + 18,
          y: 1380,
          width: 276,
          height: 22,
          step: 30,
          base: PAL.indigo,
          outer: item.color,
        }),
      );
    }),
  );
}

function SceneNine({scene, frame}) {
  const dontWait = after(scene, frame, 'dontWait', 0.45, -0.05);
  const wash = after(scene, frame, 'wuduNow', 0.45, -0.1);
  const prevention = after(scene, frame, 'prevention', 0.65, -0.15, easeInOutCubic);
  const sleepEnough = after(scene, frame, 'sleepEnough', 0.45);
  const alarms = after(scene, frame, 'alarms', 0.45, -0.1);
  const buddy = after(scene, frame, 'buddy', 0.45, -0.1);
  const final = after(scene, frame, 'final', 0.5, -0.1);
  const diptychOpacity = wash * (1 - prevention);
  return StageSvg(
    null,
    h(BedroomShell, {
      id: ID,
      frame,
      sun: 1,
      wake: 1,
      showDresser: true,
      ring: alarms * (1 - final * 0.6),
      distance: alarms,
    }),
    prevention > 0.02 ? G(
      {opacity: prevention},
      h(Doorway, {id: ID, x: 58, y: 310, width: 190, height: 405, open: buddy}),
      buddy > 0.05 ? h(ModernMan, {
        id: ID,
        x: 158,
        y: 710,
        scale: 0.86,
        pose: 'stand',
        frame,
        shirt: PAL.cinnabarDark,
        opacity: buddy,
      }) : null,
      SubjectTag({
        x: 60,
        y: 745,
        label: 'Saling membangunkan',
        sublabel: 'Lapisan pengaman keluarga',
        accent: PAL.coral,
        targetX: 160,
        targetY: 650,
        opacity: buddy * (1 - final),
      }),
      sleepEnough > 0.05 ? SubjectTag({
        x: 315,
        y: 820,
        label: 'Tidur cukup',
        sublabel: 'Jaga waktu istirahat malam',
        accent: PAL.turquoise,
        targetX: 310,
        targetY: 1100,
        opacity: sleepEnough * (1 - final),
      }) : null,
      SubjectTag({
        x: 680,
        y: 780,
        label: '2 alarm · di meja seberang',
        sublabel: 'Harus berdiri untuk mematikannya',
        accent: PAL.marigold,
        targetX: 865,
        targetY: 1030,
        opacity: alarms * (1 - final),
      }),
    ) : null,
    dontWait > 0.02 && prevention < 0.98 ? h(CalloutPlate, {
      x: 56,
      y: 280,
      width: 640,
      kicker: 'SUBUH TERLEWAT KARENA TERTIDUR',
      title: 'Jangan menunggu esok.',
      body: 'Berwudhu, lalu tunaikan saat teringat.',
      accent: PAL.marigold,
      progress: plateProgress(scene, frame, 'dontWait', 'wuduNow', -0.05, -0.15),
    }) : null,
    diptychOpacity > 0.01 ? h(ActionDiptych, {scene, frame, opacity: diptychOpacity}) : null,
    h(PreventionRail, {scene, frame}),
    final > 0.02 ? G(
      {
        opacity: final,
        transform: `translate(0 ${(1 - backOut(final)) * 22})`,
      },
      R(54, 276, 972, 440, rgba(PAL.night, 0.93), {
        rx: 26,
        stroke: PAL.marigold,
        strokeWidth: 3,
      }),
      KilimBand({x: 76, y: 296, width: 928, height: 28, step: 46, base: PAL.indigo, outer: PAL.cinnabar}),
      CategoryPill({x: 82, y: 346, label: 'RINGKASAN ANAKTELADAN28', tone: 'fact', width: 335}),
      T(80, 445, 'Bayar kewajiban', {
        fontFamily: DISPLAY,
        fontSize: 62,
        fontWeight: 700,
        fill: PAL.ivory,
      }),
      T(80, 516, 'tanpa menunda.', {
        fontFamily: DISPLAY,
        fontSize: 62,
        fontWeight: 700,
        fill: PAL.marigold,
      }),
      L(82, 546, 620, 546, PAL.turquoise, {strokeWidth: 4, strokeLinecap: 'round'}),
      T(82, 596, 'Lalu rapikan pencegahannya:', {
        fontSize: 27,
        fontWeight: 800,
        fill: PAL.ivory,
      }),
      T(82, 638, 'tidur cukup · alarm berlapis · saling membangunkan', {
        fontSize: 22,
        fontWeight: 600,
        fill: PAL.linen,
      }),
      T(82, 680, 'Muslim 680a · Muslim 681 · Bukhari 597', {
        fontSize: 18,
        fontWeight: 700,
        letterSpacing: 1.2,
        fill: PAL.turquoise,
      }),
      h(RulingCheck, {x: 900, y: 500, size: 64, progress: final, color: PAL.marigold}),
    ) : null,
  );
}

const DIRECTORS = {
  1: SceneOne,
  2: SceneTwo,
  3: SceneThree,
  4: SceneFour,
  5: SceneFive,
  6: SceneSix,
  7: SceneSeven,
  8: SceneEight,
  9: SceneNine,
};

function ArtDirector({scene, frame}) {
  const Director = DIRECTORS[scene.index] ?? SceneOne;
  return h(Director, {scene, frame});
}

export function Watermark({compact = false}) {
  const size = compact ? 25 : 28;
  return h(
    'div',
    {
      'data-watermark': 'Anakteladan28',
      style: {
        position: 'absolute',
        top: compact ? 18 : 28,
        right: compact ? 24 : 40,
        height: compact ? 40 : 44,
        padding: compact ? '0 13px 0 9px' : '0 15px 0 10px',
        display: 'flex',
        alignItems: 'center',
        gap: compact ? 8 : 10,
        borderRadius: 22,
        background: 'rgba(8, 21, 47, 0.84)',
        border: '1.5px solid rgba(246, 235, 214, 0.38)',
        boxShadow: '0 4px 18px rgba(4, 10, 24, 0.28)',
        zIndex: 60,
      },
    },
    E(
      'svg',
      {width: size, height: size, viewBox: '0 0 28 28'},
      Poly([[14, 1], [27, 14], [14, 27], [1, 14]], PAL.cinnabar),
      Poly([[14, 6], [22, 14], [14, 22], [6, 14]], PAL.night),
      Poly([[14, 10], [18, 14], [14, 18], [10, 14]], PAL.marigold),
    ),
    h(
      'span',
      {
        style: {
          fontFamily: SANS,
          fontSize: compact ? 18 : 21,
          fontWeight: 800,
          letterSpacing: 0.2,
          color: PAL.ivory,
          lineHeight: 1,
        },
      },
      'Anakteladan28',
    ),
  );
}

function SceneHeader({scene}) {
  const isScience = scene.index === 4;
  const isTakeaway = scene.index === 9;
  const accent = isScience ? PAL.marigold : isTakeaway ? PAL.coral : PAL.turquoise;
  return h(
    'div',
    {
      style: {
        position: 'absolute',
        top: 94,
        left: 54,
        right: 54,
        zIndex: 20,
      },
    },
    h(
      'div',
      {
        style: {
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 8,
          color: accent,
          fontFamily: SANS,
          fontSize: 16,
          fontWeight: 800,
          letterSpacing: 2.4,
        },
      },
      h('span', {
        style: {
          width: 24,
          height: 3,
          borderRadius: 2,
          background: accent,
        },
      }),
      scene.kicker,
    ),
    h(
      'div',
      {
        style: {
          fontFamily: DISPLAY,
          fontSize: 37,
          fontWeight: 700,
          lineHeight: 1.08,
          letterSpacing: 0.2,
          color: PAL.ivory,
          maxWidth: 920,
          textShadow: '0 3px 18px rgba(8, 21, 47, 0.55)',
        },
      },
      scene.heading,
    ),
  );
}

function CaptionOverlay({scene, frame}) {
  const t = seconds(frame);
  const cue = activeCaption(scene, t);
  if (!cue) return null;
  const emphasis = new Set(scene.emphasis ?? []);
  const fadeIn = windowed(frame, Math.max(0, cue.start - 0.06), 0.14, easeOutCubic);
  const fadeOut = 1 - windowed(frame, Math.max(cue.start, cue.displayEnd - 0.1), 0.1, smooth);
  let wordOffset = 0;
  const lines = cue.lines.map((line, lineIndex) => {
    const count = line.split(' ').length;
    const words = cue.words.slice(wordOffset, wordOffset + count);
    const startIndex = wordOffset;
    wordOffset += count;
    return h(
      'div',
      {
        key: `${cue.id}-line-${lineIndex}`,
        style: {whiteSpace: 'nowrap'},
      },
      ...words.map((word, index) => {
        const globalIndex = startIndex + index;
        const active = globalIndex === cue.activeIndex;
        const spoken = globalIndex < cue.activeIndex;
        const marked = emphasis.has(word.text);
        const color = active
          ? PAL.marigold
          : marked
            ? '#69DDD2'
            : spoken
              ? PAL.ivory
              : '#E6DBC5';
        return h(
          'span',
          {
            key: `${cue.id}-${globalIndex}`,
            style: {
              display: 'inline-block',
              marginRight: index < words.length - 1 ? '0.27em' : 0,
              color,
              fontWeight: active || marked ? 800 : 700,
              borderRadius: 5,
              boxShadow: active ? `inset 0 -5px 0 ${PAL.cinnabar}` : 'none',
              transform: active ? 'translateY(-1px)' : 'none',
              textShadow: '0 3px 12px rgba(0, 0, 0, 0.42)',
            },
          },
          word.text,
        );
      }),
    );
  });
  return h(
    'div',
    {
      'data-caption-cue': cue.id,
      style: {
        position: 'absolute',
        left: 62,
        right: 118,
        top: 1515,
        minHeight: 138,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        zIndex: 25,
        opacity: fadeIn * fadeOut,
        transform: `translateY(${((1 - fadeIn) * 7).toFixed(2)}px)`,
        fontFamily: SANS,
        fontSize: 42,
        lineHeight: 1.25,
        letterSpacing: -0.7,
      },
    },
    h(
      'div',
      {
        style: {
          width: 74,
          height: 4,
          marginBottom: 14,
          borderRadius: 2,
          background: `linear-gradient(90deg, ${PAL.turquoise} ${Math.round(cue.progress * 100)}%, rgba(57,184,174,.22) ${Math.round(cue.progress * 100)}%)`,
        },
      },
    ),
    ...lines,
  );
}

function FooterChrome({scene, globalFrame}) {
  const overall = ((globalFrame + 1) / totalFrames) * 100;
  return h(
    React.Fragment,
    null,
    h(
      'div',
      {
        style: {
          position: 'absolute',
          left: 54,
          bottom: 78,
          fontFamily: SANS,
          fontSize: 16,
          fontWeight: 800,
          letterSpacing: 1.8,
          color: PAL.turquoise,
          zIndex: 22,
        },
      },
      scene.sourceTag,
    ),
    h(
      'div',
      {
        style: {
          position: 'absolute',
          right: 54,
          bottom: 76,
          fontFamily: SANS,
          fontSize: 17,
          fontWeight: 800,
          letterSpacing: 1.6,
          color: PAL.linen,
          zIndex: 22,
        },
      },
      `${String(scene.index).padStart(2, '0')} / ${String(scenes.length).padStart(2, '0')}`,
    ),
    h(
      'div',
      {
        style: {
          position: 'absolute',
          left: 54,
          right: 54,
          bottom: 42,
          height: 5,
          borderRadius: 3,
          background: 'rgba(246, 235, 214, 0.16)',
          overflow: 'hidden',
          zIndex: 22,
        },
      },
      h('div', {
        style: {
          height: '100%',
          width: `${overall}%`,
          borderRadius: 3,
          background: `linear-gradient(90deg, ${PAL.turquoise}, ${PAL.marigold})`,
        },
      }),
    ),
  );
}

function Shot({scene, frame, globalFrame}) {
  const entrance = windowed(frame, 0, 0.22, easeOutCubic);
  return h(
    AbsoluteFill,
    {style: {backgroundColor: PAL.night, overflow: 'hidden'}},
    h(
      'div',
      {
        style: {
          position: 'absolute',
          inset: 0,
          opacity: lerp(0.72, 1, entrance),
        },
      },
      h(ArtDirector, {scene, frame}),
    ),
    h('div', {
      style: {
        position: 'absolute',
        inset: 0,
        background: [
          'linear-gradient(180deg, rgba(8,21,47,.80) 0%, rgba(8,21,47,.28) 10%, rgba(8,21,47,0) 17%)',
          'linear-gradient(0deg, #08152F 0%, rgba(8,21,47,.96) 12%, rgba(8,21,47,.72) 20%, rgba(8,21,47,0) 31%)',
        ].join(', '),
        zIndex: 10,
        pointerEvents: 'none',
      },
    }),
    h(SceneHeader, {scene}),
    h(CaptionOverlay, {scene, frame}),
    h(FooterChrome, {scene, globalFrame}),
    h(Watermark),
  );
}

export function Episode() {
  const globalFrame = useCurrentFrame();
  const scene = sceneAtFrame(globalFrame);
  const localFrame = Math.max(0, globalFrame - scene.startFrame);
  return h(
    AbsoluteFill,
    {style: {backgroundColor: PAL.night}},
    h(Shot, {scene, frame: localFrame, globalFrame}),
    ...scenes.map((item) => h(
      Sequence,
      {
        key: item.id,
        from: item.startFrame,
        durationInFrames: item.durationInFrames,
      },
      h(Audio, {
        src: staticFile(`audio/y${item.index}.mp3`),
        volume: 1,
      }),
    )),
  );
}

export function Thumbnail() {
  const clipId = 'thumb-arch-clip';
  return h(
    AbsoluteFill,
    {style: {backgroundColor: PAL.night, overflow: 'hidden'}},
    E(
      'svg',
      {viewBox: '0 0 1280 720', width: 1280, height: 720},
      h(MaterialDefs, {id: ID}),
      E('defs', null,
        E('clipPath', {id: clipId}, P(pointedArch(748, 76, 476, 626), PAL.ivory)),
      ),
      R(0, 0, 1280, 720, PAL.night),
      R(0, 0, 1280, 720, paint(ID, 'lattice'), {opacity: 0.16}),
      R(0, 0, 18, 720, PAL.cinnabarDark),
      L(18, 0, 18, 720, PAL.marigold, {strokeWidth: 2}),
      L(6, 0, 6, 720, rgba(PAL.turquoise, 0.6), {strokeWidth: 2}),
      P(pointedArch(736, 64, 500, 650), 'none', {stroke: PAL.marigold, strokeWidth: 5}),
      G(
        {clipPath: `url(#${clipId})`},
        R(740, 70, 500, 640, paint(ID, 'sky-dawn')),
        C(1085, 390, 150, paint(ID, 'sun-halo')),
        C(1085, 390, 54, PAL.ivory),
        h(KhaibarOasis, {id: ID, x: 760, y: 475, scale: 0.82, night: 0.35, frame: 45}),
        P('M 730 475 Q 900 420 1040 470 T 1250 460 L 1250 720 L 730 720 Z', '#B87C5E'),
        P('M 730 565 Q 920 500 1250 540 L 1250 720 L 730 720 Z', '#7D5143'),
        h(CampMat, {id: ID, x: 965, y: 650, width: 230, height: 70, tone: 'turquoise'}),
        h(Dromedary, {
          id: ID,
          x: 1055,
          y: 640,
          scale: 1.2,
          state: 'couch',
          frame: 45,
          pack: false,
        }),
        h(Companion, {
          id: ID,
          x: 945,
          y: 648,
          scale: 1.12,
          variant: 'bilal',
          pose: 'lean',
          droop: 24,
          frame: 45,
        }),
      ),
      T(58, 126, 'HR. MUSLIM 680a · BUKHARI 597', {
        fontSize: 20,
        fontWeight: 800,
        letterSpacing: 2.4,
        fill: PAL.turquoise,
      }),
      T(54, 242, 'SUBUH', {
        fontFamily: DISPLAY,
        fontSize: 104,
        fontWeight: 700,
        fill: PAL.ivory,
        letterSpacing: -2,
      }),
      T(54, 336, 'TERLEWAT?', {
        fontFamily: DISPLAY,
        fontSize: 92,
        fontWeight: 700,
        fill: PAL.marigold,
        letterSpacing: -2,
      }),
      L(60, 362, 390, 362, PAL.cinnabar, {strokeWidth: 7, strokeLinecap: 'round'}),
      T(58, 414, 'Tenang. Tunaikan saat ingat.', {
        fontSize: 34,
        fontWeight: 800,
        fill: PAL.ivory,
      }),
      T(58, 452, 'Teladan sepulang dari Khaibar', {
        fontSize: 24,
        fontWeight: 600,
        fill: PAL.linen,
      }),
      R(58, 496, 194, 44, PAL.turquoiseDark, {rx: 22}),
      T(155, 525, 'TANPA MAKIAN', {
        textAnchor: 'middle',
        fontSize: 17,
        fontWeight: 800,
        fill: PAL.ivory,
        letterSpacing: 1,
      }),
      R(266, 496, 204, 44, PAL.cinnabarDark, {rx: 22}),
      T(368, 525, '2 RAKAAT SUBUH', {
        textAnchor: 'middle',
        fontSize: 17,
        fontWeight: 800,
        fill: PAL.ivory,
        letterSpacing: 1,
      }),
      R(484, 496, 214, 44, PAL.lapis, {rx: 22, stroke: PAL.marigold, strokeWidth: 1.5}),
      T(591, 525, 'PERBAIKI ALARM', {
        textAnchor: 'middle',
        fontSize: 17,
        fontWeight: 800,
        fill: PAL.marigold,
        letterSpacing: 1,
      }),
      T(58, 636, 'Kisah Bilal menjelang fajar & kaidah qadha yang lugas', {
        fontSize: 21,
        fontWeight: 600,
        fill: PAL.linen,
      }),
      KilimBand({x: 58, y: 666, width: 640, height: 22, step: 36, base: PAL.indigo, outer: PAL.cinnabar}),
    ),
    h(Watermark, {compact: true}),
  );
}

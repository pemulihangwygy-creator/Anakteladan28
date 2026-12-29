import React, { useId, useMemo } from 'react';
import { blob, curve, limb, Pt, ribbon } from './ink';
import { PALETTE } from './surface';
import { seeded } from '../motion';

/**
 * Human figures, built as articulated vector rigs.
 *
 * A pose is a set of joints. Everything else — coat volume, sleeve drape, hand,
 * trousers, shoe, crease shadows, rim light — is derived from those joints, so
 * proportions stay anatomical and the silhouette never turns into a capsule.
 */

export type Pose = {
  hipL: Pt;
  hipR: Pt;
  kneeL: Pt;
  kneeR: Pt;
  ankleL: Pt;
  ankleR: Pt;
  waist: Pt;
  chest: Pt;
  neck: Pt;
  head: Pt;
  shoulderL: Pt;
  shoulderR: Pt;
  elbowL: Pt;
  elbowR: Pt;
  wristL: Pt;
  wristR: Pt;
};

const v = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];

type HandPose = 'open' | 'rest' | 'hold';

/** A hand: palm volume plus five tapered digits with two phalanges each. */
const hand = (wrist: Pt, angle: number, scale: number, kind: HandPose): string => {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const local = (p: Pt): Pt => [wrist[0] + p[0] * ca - p[1] * sa, wrist[1] + p[0] * sa + p[1] * ca];
  const palm = [local([0, -10 * scale]), local([16 * scale, -13 * scale]), local([20 * scale, 0]), local([16 * scale, 12 * scale]), local([0, 11 * scale])];
  let d = curve(palm, true);
  const spread = kind === 'open' ? 1 : kind === 'hold' ? 0.45 : 0.2;
  for (let i = 0; i < 4; i += 1) {
    const spreadA = (-0.42 + i * 0.3) * spread;
    const len = (i === 0 || i === 3 ? 15 : 18) * scale;
    const base = local([18 * scale, (-9 + i * 6) * scale]);
    const mid: Pt = [base[0] + Math.cos(spreadA) * len * 0.55, base[1] + Math.sin(spreadA) * len * 0.55];
    const tip: Pt = [mid[0] + Math.cos(spreadA * 1.4) * len * 0.5, mid[1] + Math.sin(spreadA * 1.4) * len * 0.5];
    d += ` ${ribbon([base, mid, tip], [3.1 * scale, 2.6 * scale, 1.7 * scale])}`;
  }
  // thumb, set back from the palm
  const tb = local([6 * scale, -11 * scale]);
  const tm: Pt = [tb[0] + 8 * scale, tb[1] - 9 * scale];
  const tt: Pt = [tm[0] + 6 * scale, tm[1] - 3 * scale];
  d += ` ${ribbon([tb, tm, tt], [3.4 * scale, 2.9 * scale, 2 * scale])}`;
  return d;
};

const shoe = (ankle: Pt, dir: number): string => {
  const heel: Pt = [ankle[0] - 8 * dir, ankle[1] + 16];
  const toe: Pt = [ankle[0] + 26 * dir, ankle[1] + 17];
  return curve(
    [
      [heel[0], heel[1] - 6],
      [heel[0] + 4 * dir, heel[1] + 2],
      [toe[0] - 6 * dir, toe[1] + 2],
      [toe[0], toe[1] - 3],
      [toe[0] - 6 * dir, toe[1] - 9],
      [heel[0] + 8 * dir, heel[1] - 13],
    ],
    true,
  );
};

export const Figure: React.FC<{
  pose: Pose;
  /** world-space scale of the figure (head-to-sole already baked into the pose) */
  skin: string;
  suit: string;
  shirt: string;
  hair: string;
  rim: string;
  rimSide?: 1 | -1;
  handPose?: HandPose;
  /** 0..1 how strongly the key light hits the shoulders */
  keyLight?: number;
  hairStyle?: 'short' | 'swept' | 'thobe';
  glasses?: boolean;
  beard?: boolean;
}> = ({
  pose,
  skin,
  suit,
  shirt,
  hair,
  rim,
  rimSide = 1,
  handPose = 'rest',
  keyLight = 1,
  hairStyle = 'short',
  glasses = false,
  beard = false,
}) => {
  const uid = useId().replace(/[:]/g, '');
  const p = pose;
  const shoulderMid: Pt = v(p.shoulderL, p.shoulderR, 0.5);
  const hipMid: Pt = v(p.hipL, p.hipR, 0.5);
  const torsoH = Math.hypot(shoulderMid[0] - hipMid[0], shoulderMid[1] - hipMid[1]);
  const headR = Math.max(20, torsoH * 0.24);

  // coat silhouette: shoulders → waist → hips, wider at the shoulder seam
  const torso = curve(
    [
      [p.shoulderL[0] - 5, p.shoulderL[1] + 2],
      [p.waist[0] - torsoH * 0.145, p.waist[1] - torsoH * 0.06],
      [p.waist[0] - torsoH * 0.125, p.waist[1] + torsoH * 0.1],
      [p.hipL[0] - torsoH * 0.1, p.hipL[1] + torsoH * 0.16],
      [p.hipR[0] + torsoH * 0.1, p.hipR[1] + torsoH * 0.16],
      [p.waist[0] + torsoH * 0.13, p.waist[1] + torsoH * 0.08],
      [p.waist[0] + torsoH * 0.155, p.waist[1] - torsoH * 0.07],
      [p.shoulderR[0] + 5, p.shoulderR[1] + 2],
      [p.neck[0] + headR * 0.34, p.neck[1] - 2],
      [p.neck[0] - headR * 0.34, p.neck[1] - 2],
    ],
    true,
  );

  // head: cranium + jaw, asymmetric so it never reads as an oval
  const headPts: Pt[] = [
    [p.head[0] - headR * 0.52, p.head[1] + headR * 0.62],
    [p.head[0] - headR * 0.92, p.head[1] + headR * 0.1],
    [p.head[0] - headR * 0.78, p.head[1] - headR * 0.72],
    [p.head[0] - headR * 0.1, p.head[1] - headR * 1.02],
    [p.head[0] + headR * 0.66, p.head[1] - headR * 0.72],
    [p.head[0] + headR * 0.9, p.head[1] + headR * 0.02],
    [p.head[0] + headR * 0.72, p.head[1] + headR * 0.58],
    [p.head[0] + headR * 0.2, p.head[1] + headR * 0.96],
  ];
  const skull = curve(headPts, true);

  const neck = ribbon([p.neck, [p.neck[0], p.neck[1] + headR * 0.5]], [headR * 0.3, headR * 0.34]);
  const folds = useMemo(() => {
    const out: string[] = [];
    const n = 5;
    for (let i = 0; i < n; i += 1) {
      const t = 0.24 + i * 0.13;
      const a = v([p.shoulderL[0] + 6, p.shoulderL[1] + 8], [p.hipL[0] + 10, p.hipL[1]], t);
      out.push(
        `M ${a[0]} ${a[1]} C ${a[0] + torsoH * 0.1} ${a[1] + torsoH * 0.06}, ${a[0] + torsoH * 0.2} ${a[1] + torsoH * 0.05}, ${a[0] + torsoH * 0.3} ${a[1] - torsoH * 0.02}`,
      );
    }
    return out;
  }, [p, torsoH]);

  return (
    <g>
      <defs>
        <linearGradient id={`coat${uid}`} x1={rimSide > 0 ? '0%' : '100%'} y1="0%" x2={rimSide > 0 ? '100%' : '0%'} y2="28%">
          <stop offset="0%" stopColor={shade(suit, -0.32)} />
          <stop offset="34%" stopColor={suit} />
          <stop offset="72%" stopColor={shade(suit, 0.2)} />
          <stop offset="100%" stopColor={shade(suit, 0.42)} />
        </linearGradient>
        <linearGradient id={`face${uid}`} x1="0%" y1="0%" x2="100%" y2="60%">
          <stop offset="0%" stopColor={shade(skin, -0.24)} />
          <stop offset="52%" stopColor={skin} />
          <stop offset="100%" stopColor={shade(skin, 0.18)} />
        </linearGradient>
        <linearGradient id={`legs${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={shade(suit, -0.42)} />
          <stop offset="55%" stopColor={shade(suit, -0.12)} />
          <stop offset="100%" stopColor={shade(suit, 0.1)} />
        </linearGradient>
        <linearGradient id={`rim${uid}`} x1={rimSide > 0 ? '0%' : '100%'} y1="0%" x2={rimSide > 0 ? '100%' : '0%'} y2="0%">
          <stop offset="30%" stopColor={rim} stopOpacity={0} />
          <stop offset="82%" stopColor={rim} stopOpacity={0.55 * keyLight} />
          <stop offset="100%" stopColor={rim} stopOpacity={0.95 * keyLight} />
        </linearGradient>
        <clipPath id={`coatClip${uid}`}>
          <path d={torso} />
        </clipPath>
      </defs>

      {/* far arm, hanging behind the body */}
      <path d={limb(p.shoulderL, p.elbowL, torsoH * 0.1, torsoH * 0.078, -torsoH * 0.012)} fill={`url(#legs${uid})`} />
      <path d={limb(p.elbowL, p.wristL, torsoH * 0.078, torsoH * 0.058)} fill={`url(#legs${uid})`} />
      <path d={hand(p.wristL, Math.PI * 0.52, torsoH * 0.055, 'rest')} fill={`url(#face${uid})`} />

      {/* legs */}
      <path d={limb(p.hipL, p.kneeL, torsoH * 0.115, torsoH * 0.082)} fill={`url(#legs${uid})`} />
      <path d={limb(p.kneeL, p.ankleL, torsoH * 0.082, torsoH * 0.055)} fill={`url(#legs${uid})`} />
      <path d={limb(p.hipR, p.kneeR, torsoH * 0.125, torsoH * 0.088)} fill={`url(#coat${uid})`} />
      <path d={limb(p.kneeR, p.ankleR, torsoH * 0.088, torsoH * 0.058)} fill={`url(#coat${uid})`} />
      <path d={shoe(p.ankleL, 1)} fill={shade(suit, -0.55)} />
      <path d={shoe(p.ankleR, 1)} fill={shade(suit, -0.4)} />

      {/* torso */}
      <path d={torso} fill={`url(#coat${uid})`} />
      <g clipPath={`url(#coatClip${uid})`}>
        {folds.map((f, i) => (
          <path
            key={i}
            d={f}
            stroke={i % 2 === 0 ? 'rgba(0,0,0,0.34)' : 'rgba(255,240,214,0.14)'}
            strokeWidth={i % 2 === 0 ? 2.6 : 1.8}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        {/* shirt wedge and tie */}
        <path
          d={curve(
            [
              [p.neck[0] - headR * 0.26, p.neck[1] + 2],
              [p.neck[0] + headR * 0.26, p.neck[1] + 2],
              [p.neck[0] + headR * 0.2, p.neck[1] + torsoH * 0.22],
              [p.neck[0] - headR * 0.2, p.neck[1] + torsoH * 0.22],
            ],
            true,
          )}
          fill={shirt}
        />
        <path
          d={ribbon(
            [
              [p.neck[0], p.neck[1] + 6],
              [p.neck[0] + 2, p.neck[1] + torsoH * 0.16],
              [p.neck[0], p.neck[1] + torsoH * 0.3],
            ],
            [3.4, 4.4, 3],
          )}
          fill={shade(suit, 0.5)}
          opacity={0.85}
        />
        {/* lapels */}
        <path
          d={`M ${p.neck[0] - headR * 0.34} ${p.neck[1] + 4} C ${p.neck[0] - headR * 0.5} ${p.neck[1] + torsoH * 0.16}, ${p.neck[0] - headR * 0.3} ${p.neck[1] + torsoH * 0.26}, ${p.neck[0] - headR * 0.08} ${p.neck[1] + torsoH * 0.34}`}
          stroke="rgba(0,0,0,0.4)"
          strokeWidth={3}
          fill="none"
        />
        <path
          d={`M ${p.neck[0] + headR * 0.34} ${p.neck[1] + 4} C ${p.neck[0] + headR * 0.52} ${p.neck[1] + torsoH * 0.16}, ${p.neck[0] + headR * 0.32} ${p.neck[1] + torsoH * 0.26}, ${p.neck[0] + headR * 0.1} ${p.neck[1] + torsoH * 0.34}`}
          stroke="rgba(255,246,226,0.16)"
          strokeWidth={2.4}
          fill="none"
        />
      </g>

      {/* neck and head */}
      <path d={neck} fill={`url(#face${uid})`} />
      <path d={skull} fill={`url(#face${uid})`} />
      {beard ? (
        <path
          d={curve(
            [
              [p.head[0] - headR * 0.5, p.head[1] + headR * 0.46],
              [p.head[0] - headR * 0.2, p.head[1] + headR * 1.0],
              [p.head[0] + headR * 0.42, p.head[1] + headR * 0.7],
              [p.head[0] + headR * 0.62, p.head[1] + headR * 0.2],
              [p.head[0] + headR * 0.2, p.head[1] + headR * 0.5],
            ],
            true,
          )}
          fill={shade(hair, -0.15)}
          opacity={0.9}
        />
      ) : null}
      {/* hair mass */}
      <path
        d={curve(
          hairStyle === 'thobe'
            ? [
                [p.head[0] - headR * 1.06, p.head[1] + headR * 0.54],
                [p.head[0] - headR * 1.12, p.head[1] - headR * 0.5],
                [p.head[0] - headR * 0.5, p.head[1] - headR * 1.12],
                [p.head[0] + headR * 0.5, p.head[1] - headR * 1.06],
                [p.head[0] + headR * 1.02, p.head[1] - headR * 0.2],
                [p.head[0] + headR * 0.82, p.head[1] + headR * 0.4],
                [p.head[0] + headR * 0.4, p.head[1] - headR * 0.44],
                [p.head[0] - headR * 0.42, p.head[1] - headR * 0.52],
              ]
            : [
                [p.head[0] - headR * 0.9, p.head[1] + headR * 0.42],
                [p.head[0] - headR * 0.98, p.head[1] - headR * 0.46],
                [p.head[0] - headR * 0.34, p.head[1] - headR * 1.03],
                [p.head[0] + headR * 0.6, p.head[1] - headR * 0.82],
                [p.head[0] + headR * 0.94, p.head[1] - headR * 0.16],
                [p.head[0] + headR * 0.52, p.head[1] - headR * 0.22],
                [p.head[0] - headR * 0.06, p.head[1] - headR * 0.5],
                [p.head[0] - headR * 0.62, p.head[1] - headR * 0.18],
              ],
          true,
        )}
        fill={hair}
      />
      {hairStyle === 'swept' ? (
        <path
          d={curve(
            [
              [p.head[0] + headR * 0.1, p.head[1] - headR * 0.72],
              [p.head[0] + headR * 0.7, p.head[1] - headR * 0.8],
              [p.head[0] + headR * 1.02, p.head[1] - headR * 0.3],
            ],
            false,
          )}
          stroke={shade(hair, 0.32)}
          strokeWidth={headR * 0.14}
          strokeLinecap="round"
          fill="none"
          opacity={0.7}
        />
      ) : null}
      {/* ear */}
      <path
        d={blob(p.head[0] - headR * 0.1, p.head[1] + headR * 0.12, headR * 0.15, headR * 0.22, 4, 0.1, 10)}
        fill={shade(skin, -0.28)}
        opacity={0.8}
      />
      {glasses ? (
        <g stroke={shade(suit, 0.62)} strokeWidth={1.6} fill="none" opacity={0.9}>
          <path d={`M ${p.head[0] - headR * 0.5} ${p.head[1] + headR * 0.04} Q ${p.head[0] - headR * 0.1} ${p.head[1] + headR * 0.14} ${p.head[0] + headR * 0.34} ${p.head[1] + headR * 0.02}`} />
          <path d={`M ${p.head[0] + headR * 0.34} ${p.head[1] + headR * 0.02} L ${p.head[0] + headR * 0.8} ${p.head[1] - headR * 0.06}`} />
        </g>
      ) : null}

      {/* near arm, in front */}
      <path d={limb(p.shoulderR, p.elbowR, torsoH * 0.105, torsoH * 0.08, torsoH * 0.014)} fill={`url(#coat${uid})`} />
      <path d={limb(p.elbowR, p.wristR, torsoH * 0.08, torsoH * 0.06, -torsoH * 0.01)} fill={`url(#coat${uid})`} />
      <path d={ribbon([p.wristR, v(p.wristR, p.elbowR, 0.12)], [torsoH * 0.052, torsoH * 0.06])} fill={shirt} opacity={0.92} />
      <path
        d={hand(p.wristR, Math.atan2(p.wristR[1] - p.elbowR[1], p.wristR[0] - p.elbowR[0]) + (handPose === 'open' ? -0.5 : 1.35), torsoH * 0.06, handPose)}
        fill={`url(#face${uid})`}
      />

      {/* rim light: the outline, masked to the lit side */}
      <g fill="none" stroke={`url(#rim${uid})`} strokeWidth={2.6} strokeLinejoin="round">
        <path d={torso} />
        <path d={skull} />
        <path d={limb(p.shoulderR, p.elbowR, torsoH * 0.105, torsoH * 0.08, torsoH * 0.014)} />
        <path d={limb(p.elbowR, p.wristR, torsoH * 0.08, torsoH * 0.06, -torsoH * 0.01)} />
        <path d={limb(p.hipR, p.kneeR, torsoH * 0.125, torsoH * 0.088)} />
      </g>
    </g>
  );
};

/** Shade a hex colour by ±t (negative darkens, positive lifts toward the key). */
export const shade = (hex: string, t: number): string => {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(t >= 0 ? c + (255 - c) * t * 0.72 : c * (1 + t))));
  return `#${((f(r) << 16) | (f(g) << 8) | f(b)).toString(16).padStart(6, '0')}`;
};

/** A standing professor: the pose is a function of breathing and gesture. */
export const professorPose = (opts: { crown: Pt; height: number; breath: number; gesture: number; facing?: 1 | -1 }): Pose => {
  const { crown, height: H, breath, gesture, facing = 1 } = opts;
  const f = facing;
  const y = (t: number) => crown[1] + H * t;
  const x = (t: number) => crown[0] + f * H * t * 0.02;
  return {
    head: [x(0.078), y(0.078)],
    neck: [x(0.135), y(0.152)],
    chest: [x(0.24), y(0.235)],
    waist: [x(0.245), y(0.4)],
    hipL: [crown[0] - f * H * 0.045, y(0.472)],
    hipR: [crown[0] + f * H * 0.048, y(0.474)],
    shoulderL: [crown[0] - f * H * 0.098, y(0.2) + breath * 0.6],
    shoulderR: [crown[0] + f * H * 0.102, y(0.198) + breath * 0.6],
    kneeL: [crown[0] - f * H * 0.055, y(0.71)],
    kneeR: [crown[0] + f * H * 0.058, y(0.715)],
    ankleL: [crown[0] - f * H * 0.06, y(0.955)],
    ankleR: [crown[0] + f * H * 0.07, y(0.958)],
    elbowL: [crown[0] - f * H * 0.115, y(0.35) + breath],
    wristL: [crown[0] - f * H * 0.075, y(0.5) + breath * 1.4],
    elbowR: [crown[0] + f * H * 0.2, y(0.33) - gesture * H * 0.02],
    wristR: [crown[0] + f * H * (0.3 + gesture * 0.06), y(0.255 - gesture * 0.05) + breath * 0.6],
  };
};

/* ------------------------------------------------------------------------- */
/* Audience                                                                   */
/* ------------------------------------------------------------------------- */

/**
 * A raked auditorium of seated doctors. Each seat is generated from a seed so
 * no two heads, shoulders or postures repeat; rows compress with distance and
 * fade into the haze.
 */
export const Audience: React.FC<{
  rows: { y: number; scale: number; count: number; seed: number; haze: number }[];
  tone?: { coat: string; coat2: string; thobe: string; skin: string[]; hair: string[] };
  tint?: string;
}> = ({ rows, tone, tint = '#0B0F16' }) => {
  const colors = tone ?? {
    coat: '#1B2330',
    coat2: '#232C3B',
    thobe: '#D8D2C4',
    skin: ['#8A6248', '#7A5540', '#9A7052', '#6D4A36'],
    hair: ['#15181E', '#241C18', '#0F1116'],
  };
  return (
    <g>
      {rows.map((row, ri) => {
        const rnd = seeded(row.seed);
        const seats = Array.from({ length: row.count }, (_, i) => {
          const jitterX = (rnd() - 0.5) * 26 * row.scale;
          const tilt = (rnd() - 0.5) * 0.22;
          const lean = (rnd() - 0.5) * 18 * row.scale;
          const kind = rnd();
          return {
            x: 90 + i * (900 / row.count) + jitterX,
            tilt,
            lean,
            scale: row.scale * (0.9 + rnd() * 0.22),
            thobe: kind > 0.52,
            skin: colors.skin[Math.floor(rnd() * colors.skin.length)],
            hair: colors.hair[Math.floor(rnd() * colors.hair.length)],
            handUp: rnd() > 0.86,
          };
        });
        return (
          <g key={ri} filter={ri < 3 ? 'url(#paintFine)' : undefined}>
            {seats.map((s, i) => {
              const sc = s.scale;
              const y = row.y + s.lean * 0.2;
              const body = curve(
                [
                  [s.x - 30 * sc, y + 96 * sc],
                  [s.x - 34 * sc, y + 40 * sc],
                  [s.x - 20 * sc, y + 6 * sc],
                  [s.x - 8 * sc, y - 2 * sc],
                  [s.x + 8 * sc, y - 2 * sc],
                  [s.x + 22 * sc, y + 8 * sc],
                  [s.x + 34 * sc, y + 42 * sc],
                  [s.x + 30 * sc, y + 96 * sc],
                ],
                true,
              );
              const headX = s.x + Math.sin(s.tilt) * 26 * sc;
              const headY = y - 16 * sc;
              return (
                <g key={i} opacity={1 - row.haze * 0.5} transform={`rotate(${s.tilt * 14} ${s.x} ${y + 60 * sc})`}>
                  {/* seat back */}
                  <path
                    d={curve(
                      [
                        [s.x - 36 * sc, y + 104 * sc],
                        [s.x - 38 * sc, y + 30 * sc],
                        [s.x, y + 16 * sc],
                        [s.x + 38 * sc, y + 30 * sc],
                        [s.x + 36 * sc, y + 104 * sc],
                      ],
                      true,
                    )}
                    fill={shade(tint, 0.16)}
                    opacity={0.92}
                  />
                  <path d={body} fill={s.thobe ? colors.thobe : i % 3 === 0 ? colors.coat2 : colors.coat} />
                  {/* collar / ghutra fold */}
                  <path
                    d={curve(
                      [
                        [headX - 16 * sc, headY + 12 * sc],
                        [s.x, headY + 26 * sc],
                        [headX + 16 * sc, headY + 12 * sc],
                      ],
                      false,
                    )}
                    stroke={s.thobe ? '#F2EDE2' : shade(colors.coat, -0.3)}
                    strokeWidth={7 * sc}
                    strokeLinecap="round"
                    fill="none"
                    opacity={0.7}
                  />
                  {/* head */}
                  <path
                    d={blob(headX, headY, 15 * sc, 18 * sc, i + ri * 13, 0.06, 12)}
                    fill={s.thobe ? shade(s.skin, 0.05) : s.skin}
                  />
                  <path
                    d={curve(
                      [
                        [headX - 15 * sc, headY + 2 * sc],
                        [headX - 12 * sc, headY - 16 * sc],
                        [headX + 2 * sc, headY - 20 * sc],
                        [headX + 14 * sc, headY - 10 * sc],
                        [headX + 15 * sc, headY + 2 * sc],
                        [headX + 4 * sc, headY - 4 * sc],
                        [headX - 6 * sc, headY - 6 * sc],
                      ],
                      true,
                    )}
                    fill={s.thobe ? '#EFE8DA' : s.hair}
                  />
                  {s.handUp ? (
                    <path
                      d={ribbon(
                        [
                          [s.x + 26 * sc, y + 50 * sc],
                          [s.x + 34 * sc, y + 26 * sc],
                          [s.x + 30 * sc, y + 8 * sc],
                        ],
                        [7 * sc, 5.4 * sc, 4 * sc],
                      )}
                      fill={s.thobe ? colors.thobe : colors.coat}
                    />
                  ) : null}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/* ------------------------------------------------------------------------- */
/* Observer (desert night)                                                    */
/* ------------------------------------------------------------------------- */

/** A cloaked observer with a brass lantern, seen from behind-left. */
export const Observer: React.FC<{
  x: number;
  base: number;
  height: number;
  lantern: number;
  rim?: string;
}> = ({ x, base, height: H, lantern, rim = '#FFC078' }) => {
  const uid = useId().replace(/[:]/g, '');
  const crown: Pt = [x, base - H];
  const pose = professorPose({ crown, height: H, breath: 0, gesture: 0.1, facing: 1 });
  const hand: Pt = [x + H * 0.2, base - H * 0.42];
  return (
    <g>
      <defs>
        <linearGradient id={`cl${uid}`} x1="0%" y1="0%" x2="100%" y2="30%">
          <stop offset="0%" stopColor="#0B0D12" />
          <stop offset="62%" stopColor="#15181F" />
          <stop offset="100%" stopColor="#2A241C" />
        </linearGradient>
        <radialGradient id={`lg${uid}`}>
          <stop offset="0%" stopColor="#FFF0CE" stopOpacity={0.95} />
          <stop offset="35%" stopColor={rim} stopOpacity={0.5} />
          <stop offset="100%" stopColor={rim} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* cloak */}
      <path
        d={curve(
          [
            [x - H * 0.1, base],
            [x - H * 0.085, base - H * 0.34],
            [x - H * 0.06, base - H * 0.6],
            [x - H * 0.028, base - H * 0.72],
            [x + H * 0.05, base - H * 0.7],
            [x + H * 0.085, base - H * 0.5],
            [x + H * 0.12, base - H * 0.22],
            [x + H * 0.13, base],
          ],
          true,
        )}
        fill={`url(#cl${uid})`}
      />
      <path d={blob(x + H * 0.012, base - H * 0.79, H * 0.045, H * 0.055, 9, 0.08, 12)} fill="#0E1116" />
      <path
        d={curve(
          [
            [x - H * 0.045, base - H * 0.755],
            [x - H * 0.02, base - H * 0.85],
            [x + H * 0.06, base - H * 0.845],
            [x + H * 0.062, base - H * 0.77],
            [x + H * 0.02, base - H * 0.79],
          ],
          true,
        )}
        fill="#14161C"
      />
      {/* arm to the lantern */}
      <path d={limb([x + H * 0.05, base - H * 0.66], hand, H * 0.026, H * 0.02, H * 0.008)} fill="#14171E" />
      {/* lantern: brass frame, glass, bail handle */}
      <g transform={`translate(${hand[0]} ${hand[1]})`}>
        <path d={`M ${-H * 0.012} ${-H * 0.1} Q 0 ${-H * 0.135} ${H * 0.012} ${-H * 0.1}`} stroke="#8A6A38" strokeWidth={2} fill="none" />
        <path
          d={curve(
            [
              [-H * 0.026, -H * 0.1],
              [H * 0.026, -H * 0.1],
              [H * 0.032, H * 0.005],
              [-H * 0.032, H * 0.005],
            ],
            true,
          )}
          fill="#4A3A22"
        />
        <path
          d={curve(
            [
              [-H * 0.02, -H * 0.095],
              [H * 0.02, -H * 0.095],
              [H * 0.024, -H * 0.012],
              [-H * 0.024, -H * 0.012],
            ],
            true,
          )}
          fill="#FFDFAC"
          opacity={0.94}
        />
        <ellipse cx={0} cy={-H * 0.05} rx={H * 0.09} ry={H * 0.085} fill={`url(#lg${uid})`} opacity={0.9 * lantern} />
        <path d={`M ${-H * 0.032} ${H * 0.004} L ${H * 0.032} ${H * 0.004} L ${H * 0.024} ${H * 0.016} L ${-H * 0.024} ${H * 0.016} Z`} fill="#3A2E1C" />
      </g>
      {/* rim from the lamp */}
      <path
        d={curve(
          [
            [x + H * 0.05, base - H * 0.6],
            [x + H * 0.085, base - H * 0.5],
            [x + H * 0.12, base - H * 0.22],
            [x + H * 0.13, base],
          ],
          false,
        )}
        stroke={rim}
        strokeWidth={2.2}
        fill="none"
        opacity={0.55 * lantern}
      />
    </g>
  );
};

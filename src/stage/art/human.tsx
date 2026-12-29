import React, { useId, useMemo } from 'react';
import { blob, curve, limb, Pt, ribbon } from './ink';
import { seeded } from '../motion';

/**
 * Figures, built from joints.
 *
 * A pose is nothing but positions. The coat, sleeves, trousers, hands, creases,
 * core shadow and rim are all derived from those joints, so the proportions stay
 * anatomical and the silhouette never collapses into a capsule.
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

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Shade a hex colour: negative darkens, positive lifts toward the light. */
export const shade = (hex: string, t: number): string => {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(t >= 0 ? c + (255 - c) * t * 0.7 : c * (1 + t))));
  return `#${((f(r) << 16) | (f(g) << 8) | f(b)).toString(16).padStart(6, '0')}`;
};

export type HandKind = 'open' | 'rest' | 'grip';

/**
 * A hand in its own units (palm ≈ 1 wide). Digits are two-phalanx ribbons that
 * curl a little, so an open palm reads as a hand rather than as a mitten.
 */
const handShape = (wrist: Pt, angle: number, size: number, kind: HandKind): string => {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const L = (p: Pt): Pt => [wrist[0] + (p[0] * ca - p[1] * sa) * size, wrist[1] + (p[0] * sa + p[1] * ca) * size];
  const spread = kind === 'open' ? 1 : kind === 'grip' ? 0.2 : 0.45;
  const palm = [L([-0.1, -0.42]), L([0.42, -0.5]), L([0.56, 0]), L([0.42, 0.44]), L([-0.08, 0.4])];
  let d = curve(palm, true);
  for (let i = 0; i < 4; i += 1) {
    const base = L([0.44, (-0.34 + i * 0.22)]);
    const a = (-0.34 + i * 0.24) * spread;
    const len = (i === 0 || i === 3 ? 0.42 : 0.52) * (kind === 'grip' ? 0.6 : 1);
    const mid: Pt = [base[0] + Math.cos(a) * len * size * 0.62, base[1] + Math.sin(a) * len * size * 0.62];
    const tipA = a * 1.5 + (kind === 'grip' ? 0.9 : 0.06);
    const tip: Pt = [mid[0] + Math.cos(tipA) * len * size * 0.5, mid[1] + Math.sin(tipA) * len * size * 0.5];
    d += ` ${ribbon([base, mid, tip], [0.09 * size, 0.075 * size, 0.05 * size])}`;
  }
  const tb = L([0.1, -0.46]);
  const tm: Pt = [tb[0] + 0.26 * size, tb[1] - 0.22 * size];
  const tt: Pt = [tm[0] + 0.2 * size, tm[1] - 0.05 * size];
  d += ` ${ribbon([tb, tm, tt], [0.1 * size, 0.085 * size, 0.055 * size])}`;
  return d;
};

const shoeShape = (ankle: Pt, dir: number, w: number): string => {
  const heel: Pt = [ankle[0] - w * 0.42 * dir, ankle[1] + w * 0.5];
  const toe: Pt = [ankle[0] + w * 1.15 * dir, ankle[1] + w * 0.52];
  return curve(
    [
      [heel[0], heel[1] - w * 0.3],
      [heel[0] + w * 0.1 * dir, heel[1]],
      [toe[0] - w * 0.3 * dir, toe[1] + 1],
      [toe[0], toe[1] - w * 0.12],
      [toe[0] - w * 0.4 * dir, toe[1] - w * 0.3],
      [heel[0] + w * 0.3 * dir, heel[1] - w * 0.45],
    ],
    true,
  );
};

export const Figure: React.FC<{
  pose: Pose;
  skin: string;
  suit: string;
  shirt: string;
  hair: string;
  rim: string;
  rimSide?: 1 | -1;
  handPose?: HandKind;
  keyLight?: number;
  hairStyle?: 'short' | 'swept' | 'ghutra';
  glasses?: boolean;
  beard?: boolean;
  /** shadow pooled under the shoes */
  groundY?: number;
}> = ({
  pose: p,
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
  groundY,
}) => {
  const uid = useId().replace(/[:]/g, '');
  const shoulderMid = lerp(p.shoulderL, p.shoulderR, 0.5);
  const hipMid = lerp(p.hipL, p.hipR, 0.5);
  const torsoH = Math.hypot(shoulderMid[0] - hipMid[0], shoulderMid[1] - hipMid[1]);
  // the shoulder span is the ruler for every other proportion
  const span = Math.hypot(p.shoulderR[0] - p.shoulderL[0], p.shoulderR[1] - p.shoulderL[1]);
  const headR = span * 0.37;
  const shoulderW = span / 2;

  const torso = curve(
    [
      [p.shoulderL[0] - span * 0.12, p.shoulderL[1] + torsoH * 0.05],
      [shoulderMid[0] - span * 0.53, shoulderMid[1] + torsoH * 0.2],
      [p.waist[0] - span * 0.42, p.waist[1] - torsoH * 0.04],
      [hipMid[0] - span * 0.46, hipMid[1] + torsoH * 0.2],
      [hipMid[0] - span * 0.44, hipMid[1] + torsoH * 0.44],
      [hipMid[0] + span * 0.44, hipMid[1] + torsoH * 0.44],
      [hipMid[0] + span * 0.46, hipMid[1] + torsoH * 0.16],
      [p.waist[0] + span * 0.43, p.waist[1] - torsoH * 0.06],
      [shoulderMid[0] + span * 0.55, shoulderMid[1] + torsoH * 0.18],
      [p.shoulderR[0] + span * 0.12, p.shoulderR[1] + torsoH * 0.05],
      [p.neck[0] + headR * 0.5, p.neck[1] - headR * 0.06],
      [p.neck[0] - headR * 0.5, p.neck[1] - headR * 0.06],
    ],
    true,
  );

  const skull = curve(
    [
      [p.head[0] - headR * 0.42, p.head[1] + headR * 0.86], // chin
      [p.head[0] - headR * 0.74, p.head[1] + headR * 0.42],
      [p.head[0] - headR * 0.82, p.head[1] - headR * 0.26],
      [p.head[0] - headR * 0.34, p.head[1] - headR * 0.86],
      [p.head[0] + headR * 0.4, p.head[1] - headR * 0.8],
      [p.head[0] + headR * 0.8, p.head[1] - headR * 0.18],
      [p.head[0] + headR * 0.66, p.head[1] + headR * 0.5],
      [p.head[0] + headR * 0.16, p.head[1] + headR * 0.9],
    ],
    true,
  );

  const neckShape = curve(
    [
      [p.neck[0] - headR * 0.3, p.neck[1] - headR * 0.5],
      [p.neck[0] + headR * 0.3, p.neck[1] - headR * 0.5],
      [p.neck[0] + headR * 0.4, p.neck[1] + headR * 0.55],
      [p.neck[0] - headR * 0.36, p.neck[1] + headR * 0.55],
    ],
    true,
  );

  const folds = useMemo(() => {
    const out: { d: string; dark: boolean }[] = [];
    for (let i = 0; i < 3; i += 1) {
      const t = 0.52 + i * 0.16;
      const a = lerp([p.waist[0] - span * 0.3, p.waist[1]], [p.hipL[0] - span * 0.05, p.hipL[1]], t - 0.4);
      out.push({
        d: `M ${a[0]} ${a[1]} C ${a[0] + span * 0.16} ${a[1] + torsoH * 0.1}, ${a[0] + span * 0.34} ${a[1] + torsoH * 0.12}, ${a[0] + span * 0.5} ${a[1] + torsoH * 0.04}`,
        dark: i % 2 === 0,
      });
    }
    // a shoulder crease where the sleeve meets the body
    out.push({
      d: `M ${p.shoulderR[0] - span * 0.04} ${p.shoulderR[1] + span * 0.06} C ${p.shoulderR[0] + span * 0.1} ${p.shoulderR[1] + span * 0.14}, ${p.shoulderR[0] + span * 0.18} ${p.shoulderR[1] + span * 0.24}, ${p.shoulderR[0] + span * 0.2} ${p.shoulderR[1] + span * 0.36}`,
      dark: true,
    });
    return out;
  }, [p, torsoH, span, rimSide]);

  const handSize = span * 0.5;

  return (
    <g>
      <defs>
        <linearGradient id={`coat${uid}`} x1={rimSide > 0 ? '12%' : '88%'} y1="0%" x2={rimSide > 0 ? '92%' : '8%'} y2="42%">
          <stop offset="0%" stopColor={shade(suit, -0.5)} />
          <stop offset="26%" stopColor={shade(suit, -0.2)} />
          <stop offset="58%" stopColor={suit} />
          <stop offset="86%" stopColor={shade(suit, 0.24)} />
          <stop offset="100%" stopColor={shade(suit, 0.46)} />
        </linearGradient>
        <linearGradient id={`sleeve${uid}`} x1={rimSide > 0 ? '20%' : '80%'} y1="0%" x2={rimSide > 0 ? '90%' : '10%'} y2="10%">
          <stop offset="0%" stopColor={shade(suit, -0.42)} />
          <stop offset="60%" stopColor={shade(suit, 0.02)} />
          <stop offset="100%" stopColor={shade(suit, 0.38)} />
        </linearGradient>
        <linearGradient id={`trouser${uid}`} x1="0%" y1="0%" x2="100%" y2="6%">
          <stop offset="0%" stopColor={shade(suit, -0.58)} />
          <stop offset="48%" stopColor={shade(suit, -0.24)} />
          <stop offset="100%" stopColor={shade(suit, 0.06)} />
        </linearGradient>
        <linearGradient id={`face${uid}`} x1={rimSide > 0 ? '10%' : '90%'} y1="0%" x2={rimSide > 0 ? '88%' : '12%'} y2="70%">
          <stop offset="0%" stopColor={shade(skin, -0.36)} />
          <stop offset="40%" stopColor={shade(skin, -0.06)} />
          <stop offset="76%" stopColor={skin} />
          <stop offset="100%" stopColor={shade(skin, 0.22)} />
        </linearGradient>
        <linearGradient id={`rimG${uid}`} x1={rimSide > 0 ? '0%' : '100%'} y1="0%" x2={rimSide > 0 ? '100%' : '0%'} y2="0%">
          <stop offset="52%" stopColor={rim} stopOpacity={0} />
          <stop offset="88%" stopColor={rim} stopOpacity={0.42 * keyLight} />
          <stop offset="100%" stopColor={rim} stopOpacity={0.95 * keyLight} />
        </linearGradient>
        <clipPath id={`coatClip${uid}`}>
          <path d={torso} />
        </clipPath>
      </defs>

      {groundY ? <ellipse cx={hipMid[0]} cy={groundY} rx={span * 0.9} ry={span * 0.16} fill="#05060A" opacity={0.55} filter="url(#soft)" /> : null}

      {/* deltoids, drawn under the coat mass so the sleeves read as joined */}
      <path d={blob(p.shoulderL[0], p.shoulderL[1] + span * 0.06, span * 0.2, span * 0.24, 3, 0.08, 12)} fill={shade(suit, -0.46)} />
      <path d={blob(p.shoulderR[0], p.shoulderR[1] + span * 0.06, span * 0.21, span * 0.25, 7, 0.08, 12)} fill={shade(suit, 0.08)} />

      {/* far arm */}
      <path d={limb(p.shoulderL, p.elbowL, span * 0.21, span * 0.16, -span * 0.03)} fill={shade(suit, -0.5)} />
      <path d={limb(p.elbowL, p.wristL, span * 0.16, span * 0.125)} fill={shade(suit, -0.44)} />
      <path d={handShape(p.wristL, Math.PI * 0.55, handSize * 0.9, 'rest')} fill={shade(skin, -0.35)} />

      {/* legs */}
      <path d={limb(p.hipL, p.kneeL, span * 0.24, span * 0.17)} fill={shade(suit, -0.52)} />
      <path d={limb(p.kneeL, p.ankleL, span * 0.17, span * 0.12)} fill={shade(suit, -0.5)} />
      <path d={limb(p.hipR, p.kneeR, span * 0.25, span * 0.18)} fill={`url(#trouser${uid})`} />
      <path d={limb(p.kneeR, p.ankleR, span * 0.18, span * 0.125)} fill={`url(#trouser${uid})`} />
      <path d={shoeShape(p.ankleL, 1, span * 0.19)} fill={shade(suit, -0.66)} />
      <path d={shoeShape(p.ankleR, 1, span * 0.2)} fill={shade(suit, -0.56)} />

      {/* torso */}
      <path d={torso} fill={`url(#coat${uid})`} />
      <g clipPath={`url(#coatClip${uid})`}>
        {folds.map((f, i) => (
          <path key={i} d={f.d} stroke={f.dark ? 'rgba(0,0,0,0.3)' : 'rgba(255,244,224,0.1)'} strokeWidth={span * (f.dark ? 0.03 : 0.02)} fill="none" strokeLinecap="round" />
        ))}
        {/* shirt and collar */}
        <path
          d={curve(
            [
              [p.neck[0] - headR * 0.34, p.neck[1] + 4],
              [p.neck[0] + headR * 0.34, p.neck[1] + 4],
              [p.neck[0] + headR * 0.26, p.neck[1] + torsoH * 0.3],
              [p.neck[0] - headR * 0.26, p.neck[1] + torsoH * 0.3],
            ],
            true,
          )}
          fill={shirt}
        />
        <path
          d={ribbon(
            [
              [p.neck[0] - 1, p.neck[1] + 8],
              [p.neck[0] + 2, p.neck[1] + torsoH * 0.18],
              [p.neck[0] + 1, p.neck[1] + torsoH * 0.34],
            ],
            [span * 0.035, span * 0.045, span * 0.028],
          )}
          fill={shade(suit, 0.46)}
          opacity={0.9}
        />
        {/* lapels: one dark edge, one catching the light */}
        <path
          d={`M ${p.neck[0] - headR * 0.36} ${p.neck[1] + 2} C ${p.neck[0] - headR * 0.62} ${p.neck[1] + torsoH * 0.2}, ${p.neck[0] - headR * 0.36} ${p.neck[1] + torsoH * 0.34}, ${p.neck[0] - headR * 0.1} ${p.neck[1] + torsoH * 0.46}`}
          stroke="rgba(0,0,0,0.34)"
          strokeWidth={span * 0.028}
          fill="none"
        />
        <path
          d={`M ${p.neck[0] + headR * 0.36} ${p.neck[1] + 2} C ${p.neck[0] + headR * 0.64} ${p.neck[1] + torsoH * 0.2}, ${p.neck[0] + headR * 0.4} ${p.neck[1] + torsoH * 0.34}, ${p.neck[0] + headR * 0.12} ${p.neck[1] + torsoH * 0.46}`}
          stroke="rgba(255,246,226,0.2)"
          strokeWidth={span * 0.022}
          fill="none"
        />
        {/* core shadow along the unlit flank */}
        <rect
          x={rimSide > 0 ? p.waist[0] - span * 0.66 : p.waist[0] + span * 0.1}
          y={p.shoulderL[1]}
          width={span * 0.5}
          height={torsoH * 1.15}
          fill="#000"
          opacity={0.24}
          filter="url(#soft)"
        />
      </g>

      {/* neck and head */}
      <path d={neckShape} fill={shade(skin, -0.3)} />
      <path d={skull} fill={`url(#face${uid})`} />
      {beard ? (
        <path
          d={curve(
            [
              [p.head[0] - headR * 0.44, p.head[1] + headR * 0.44],
              [p.head[0] - headR * 0.16, p.head[1] + headR * 0.94],
              [p.head[0] + headR * 0.42, p.head[1] + headR * 0.62],
              [p.head[0] + headR * 0.6, p.head[1] + headR * 0.16],
              [p.head[0] + headR * 0.2, p.head[1] + headR * 0.46],
            ],
            true,
          )}
          fill={shade(hair, -0.2)}
          opacity={0.92}
        />
      ) : null}
      <path
        d={curve(
          hairStyle === 'ghutra'
            ? [
                [p.head[0] - headR * 0.95, p.head[1] + headR * 0.5],
                [p.head[0] - headR * 1.02, p.head[1] - headR * 0.56],
                [p.head[0] - headR * 0.3, p.head[1] - headR * 1.08],
                [p.head[0] + headR * 0.6, p.head[1] - headR * 0.92],
                [p.head[0] + headR * 0.94, p.head[1] - headR * 0.14],
                [p.head[0] + headR * 0.74, p.head[1] + headR * 0.5],
                [p.head[0] + headR * 0.3, p.head[1] - headR * 0.4],
                [p.head[0] - headR * 0.4, p.head[1] - headR * 0.46],
              ]
            : [
                [p.head[0] - headR * 0.86, p.head[1] + headR * 0.4],
                [p.head[0] - headR * 0.94, p.head[1] - headR * 0.34],
                [p.head[0] - headR * 0.36, p.head[1] - headR * 1.0],
                [p.head[0] + headR * 0.5, p.head[1] - headR * 0.88],
                [p.head[0] + headR * 0.88, p.head[1] - headR * 0.2],
                [p.head[0] + headR * 0.6, p.head[1] - headR * 0.18],
                [p.head[0] - headR * 0.04, p.head[1] - headR * 0.5],
                [p.head[0] - headR * 0.6, p.head[1] - headR * 0.14],
              ],
          true,
        )}
        fill={hair}
      />
      {hairStyle === 'swept' ? (
        <path
          d={curve(
            [
              [p.head[0] - headR * 0.2, p.head[1] - headR * 0.66],
              [p.head[0] + headR * 0.5, p.head[1] - headR * 0.78],
              [p.head[0] + headR * 0.9, p.head[1] - headR * 0.38],
            ],
            false,
          )}
          stroke={shade(hair, 0.4)}
          strokeWidth={headR * 0.1}
          strokeLinecap="round"
          fill="none"
          opacity={0.65}
        />
      ) : null}
      <path d={blob(p.head[0] - headR * 0.12, p.head[1] + headR * 0.14, headR * 0.13, headR * 0.2, 4, 0.1, 10)} fill={shade(skin, -0.34)} opacity={0.75} />
      {/* cheek / temple shading turns the oval into a head */}
      <path
        d={curve(
          [
            [p.head[0] + headR * 0.1, p.head[1] - headR * 0.5],
            [p.head[0] + headR * 0.62, p.head[1] - headR * 0.05],
            [p.head[0] + headR * 0.5, p.head[1] + headR * 0.55],
            [p.head[0] + headR * 0.05, p.head[1] + headR * 0.88],
          ],
          false,
        )}
        stroke="rgba(60,32,20,0.28)"
        strokeWidth={headR * 0.22}
        fill="none"
        filter="url(#soft)"
      />
      {glasses ? (
        <g stroke={shade(suit, 0.55)} strokeWidth={Math.max(1.1, headR * 0.045)} fill="none" opacity={0.88}>
          <path d={`M ${p.head[0] - headR * 0.46} ${p.head[1] + headR * 0.02} Q ${p.head[0] - headR * 0.08} ${p.head[1] + headR * 0.14} ${p.head[0] + headR * 0.3} ${p.head[1]}`} />
          <path d={`M ${p.head[0] + headR * 0.3} ${p.head[1]} L ${p.head[0] + headR * 0.72} ${p.head[1] - headR * 0.1}`} />
        </g>
      ) : null}

      {/* near arm */}
      <path d={limb(p.shoulderR, p.elbowR, span * 0.22, span * 0.17, span * 0.04)} fill={`url(#sleeve${uid})`} />
      <path d={limb(p.elbowR, p.wristR, span * 0.17, span * 0.126, -torsoH * 0.016)} fill={`url(#sleeve${uid})`} />
      <path d={ribbon([p.wristR, lerp(p.wristR, p.elbowR, 0.14)], [span * 0.1, span * 0.115])} fill={shirt} opacity={0.95} />
      <path
        d={handShape(
          p.wristR,
          Math.atan2(p.wristR[1] - p.elbowR[1], p.wristR[0] - p.elbowR[0]) + (handPose === 'open' ? -0.15 : 1.2),
          handSize,
          handPose,
        )}
        fill={`url(#face${uid})`}
      />

      {/* rim light */}
      <g fill="none" stroke={`url(#rimG${uid})`} strokeWidth={Math.max(1.8, span * 0.022)} strokeLinejoin="round">
        <path d={torso} />
        <path d={skull} />
        <path d={limb(p.shoulderR, p.elbowR, torsoH * 0.13, torsoH * 0.1, torsoH * 0.024)} />
        <path d={limb(p.elbowR, p.wristR, span * 0.17, span * 0.126, -torsoH * 0.016)} />
        <path d={limb(p.hipR, p.kneeR, span * 0.25, span * 0.18)} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------------- */
/* Poses                                                                      */
/* ------------------------------------------------------------------------- */

/**
 * A professor mid-lecture: weight on the right leg, near arm opened toward the
 * audience, far arm resting on the lectern side.
 */
export const professorPose = (opts: { crown: Pt; height: number; breath: number; gesture: number; facing?: 1 | -1 }): Pose => {
  const { crown, height: H, breath, gesture, facing = 1 } = opts;
  const f = facing;
  const X = (d: number) => crown[0] + f * H * d;
  const Y = (d: number) => crown[1] + H * d;
  const lean = breath * 0.4;
  return {
    head: [X(0.012), Y(0.082)],
    neck: [X(0.006), Y(0.152) + lean],
    chest: [X(0.004), Y(0.24)],
    waist: [X(-0.004), Y(0.4)],
    hipL: [X(-0.052), Y(0.468)],
    hipR: [X(0.05), Y(0.472)],
    shoulderL: [X(-0.088), Y(0.196) + lean],
    shoulderR: [X(0.098), Y(0.192) + lean],
    kneeL: [X(-0.062), Y(0.7)],
    kneeR: [X(0.066), Y(0.706)],
    ankleL: [X(-0.07), Y(0.948)],
    ankleR: [X(0.082), Y(0.952)],
    elbowL: [X(-0.115), Y(0.33) + lean],
    wristL: [X(-0.108), Y(0.46) + lean],
    elbowR: [X(0.175), Y(0.315) - gesture * H * 0.012],
    wristR: [X(0.246 + gesture * 0.03), Y(0.242 - gesture * 0.03) + lean],
  };
};

/** A standing observer with the lamp arm raised. */
export const observerPose = (crown: Pt, H: number, facing: 1 | -1 = 1): Pose => {
  const X = (d: number) => crown[0] + facing * H * d;
  const Y = (d: number) => crown[1] + H * d;
  return {
    head: [X(0.006), Y(0.09)],
    neck: [X(0.004), Y(0.165)],
    chest: [X(0.002), Y(0.255)],
    waist: [X(0), Y(0.42)],
    hipL: [X(-0.05), Y(0.49)],
    hipR: [X(0.05), Y(0.492)],
    shoulderL: [X(-0.085), Y(0.21)],
    shoulderR: [X(0.092), Y(0.208)],
    kneeL: [X(-0.06), Y(0.72)],
    kneeR: [X(0.062), Y(0.724)],
    ankleL: [X(-0.068), Y(0.95)],
    ankleR: [X(0.078), Y(0.952)],
    elbowL: [X(-0.11), Y(0.35)],
    wristL: [X(-0.1), Y(0.48)],
    elbowR: [X(0.15), Y(0.34)],
    wristR: [X(0.2), Y(0.33)],
  };
};

/* ------------------------------------------------------------------------- */
/* Audience                                                                   */
/* ------------------------------------------------------------------------- */

/**
 * The hall, seen from the aisle. Each seated doctor is a shoulder mass, a neck,
 * a head and a bit of drape, seeded so no two sit alike; rows compress and are
 * veiled by the haze in the room, and the window side catches a rim.
 */
export const Audience: React.FC<{
  rows: { y: number; scale: number; count: number; seed: number; haze: number }[];
  warm?: string;
  tint?: string;
  /** collapse every garment to the tint, for the row we are standing behind */
  silhouette?: boolean;
}> = ({ rows, warm = '#FFB877', tint = '#0C0A08', silhouette = false }) => (
  <g>
    {rows.map((row, ri) => {
      const rnd = seeded(row.seed);
      const seats = Array.from({ length: row.count }, (_, i) => {
        const kind = rnd();
        return {
          x: 10 + i * (1060 / row.count) + (rnd() - 0.5) * 30 * row.scale,
          sc: row.scale * (0.9 + rnd() * 0.22),
          lean: (rnd() - 0.5) * 0.24,
          thobe: kind > 0.54,
          dark: kind < 0.22,
          armUp: rnd() > 0.93,
          ghutra: rnd() > 0.7,
          hair: ['#131215', '#1D1717', '#0E0D10', '#241F1B'][Math.floor(rnd() * 4)],
        };
      });
      return (
        <g key={ri} filter={ri < 2 ? 'url(#paintFine)' : undefined}>
          {seats.map((s, i) => {
            const sc = s.sc;
            const y = row.y;
            const tilt = s.lean * 15;
            const cx = s.x;
            const shY = y + 16 * sc;
            const hemY = y + 112 * sc;
            const top = 26 * sc;
            const hem = 33 * sc;
            const robe = silhouette ? shade(tint, 0.07) : s.thobe ? '#6B6454' : s.dark ? '#12151A' : '#1C2127';
            const deep = silhouette ? shade(tint, 0.01) : s.thobe ? '#453F33' : s.dark ? '#080A0D' : '#0F1115';
            const collar = silhouette ? shade(tint, 0.03) : s.thobe ? '#8B8271' : '#2B3038';
            const flesh = silhouette ? shade(tint, 0.06) : s.thobe ? '#6C5340' : '#584437';
            const rimA = silhouette ? 0.1 : 0.4 * (1 - row.haze);
            const headX = cx + tilt * 0.6;
            const headY = shY - 17 * sc;
            const torso = curve(
              [
                [cx - top, shY + 9 * sc],
                [cx - top - 4 * sc, shY + 36 * sc],
                [cx - hem, hemY - 26 * sc],
                [cx - hem - 2 * sc, hemY],
                [cx + hem + 2 * sc, hemY],
                [cx + hem, hemY - 26 * sc],
                [cx + top + 4 * sc, shY + 36 * sc],
                [cx + top, shY + 9 * sc],
                [cx + top * 0.6, shY - 1 * sc],
                [cx, shY + 3 * sc],
                [cx - top * 0.6, shY - 1 * sc],
              ],
              true,
            );
            return (
              <g key={i} transform={`rotate(${tilt * 0.35} ${cx} ${hemY - 20 * sc})`}>
                {/* the seat back we see over */}
                <path
                  d={curve(
                    [
                      [cx - 42 * sc, hemY - 4 * sc],
                      [cx - 44 * sc, shY + 40 * sc],
                      [cx - 30 * sc, shY + 26 * sc],
                      [cx, shY + 20 * sc],
                      [cx + 30 * sc, shY + 26 * sc],
                      [cx + 44 * sc, shY + 40 * sc],
                      [cx + 42 * sc, hemY - 4 * sc],
                    ],
                    true,
                  )}
                  fill={shade(tint, 0.07)}
                />
                <path
                  d={curve(
                    [
                      [cx - 30 * sc, shY + 26 * sc],
                      [cx, shY + 20 * sc],
                      [cx + 30 * sc, shY + 26 * sc],
                    ],
                    false,
                  )}
                  stroke={warm}
                  strokeWidth={1.6 * sc}
                  fill="none"
                  opacity={0.22 * (1 - row.haze)}
                />
                {/* shoulders and body */}
                <path d={torso} fill={robe} />
                <path
                  d={curve(
                    [
                      [cx + top * 0.15, shY + 4 * sc],
                      [cx + top + 2 * sc, shY + 14 * sc],
                      [cx + hem + 1 * sc, hemY - 22 * sc],
                      [cx + hem + 2 * sc, hemY],
                      [cx + hem * 0.3, hemY],
                      [cx + top * 0.2, shY + 30 * sc],
                    ],
                    true,
                  )}
                  fill={deep}
                  opacity={0.55}
                />
                {/* arms: one tucked, one resting on the arm of the seat */}
                <path
                  d={ribbon(
                    [
                      [cx - top * 0.9, shY + 12 * sc],
                      [cx - hem * 1.0, shY + 44 * sc],
                      [cx - hem * 0.86, hemY - 22 * sc],
                    ],
                    [9 * sc, 7.6 * sc, 6 * sc],
                  )}
                  fill={deep}
                  opacity={0.9}
                />
                <path
                  d={ribbon(
                    [
                      [cx + top * 0.92, shY + 12 * sc],
                      [cx + hem * 1.02, shY + 46 * sc],
                      [cx + hem * 0.82, hemY - 24 * sc],
                    ],
                    [9 * sc, 7.4 * sc, 5.8 * sc],
                  )}
                  fill={deep}
                  opacity={0.9}
                />
                {/* collar */}
                <path
                  d={curve(
                    [
                      [cx - 9 * sc, shY + 3 * sc],
                      [cx - 2 * sc, shY + 15 * sc],
                      [cx + 2 * sc, shY + 15 * sc],
                      [cx + 9 * sc, shY + 3 * sc],
                      [cx + 1 * sc, shY + 8 * sc],
                      [cx - 1 * sc, shY + 8 * sc],
                    ],
                    true,
                  )}
                  fill={collar}
                  opacity={silhouette ? 0.4 : 0.92}
                />
                {/* neck */}
                <path
                  d={curve(
                    [
                      [headX - 6 * sc, headY + 10 * sc],
                      [headX + 6 * sc, headY + 10 * sc],
                      [headX + 7 * sc, headY + 24 * sc],
                      [headX - 7 * sc, headY + 24 * sc],
                    ],
                    true,
                  )}
                  fill={shade(flesh, -0.3)}
                />
                {/* head */}
                <path d={blob(headX, headY, 13 * sc, 15.5 * sc, i + ri * 13, 0.06, 12)} fill={flesh} />
                {s.ghutra ? (
                  <path
                    d={curve(
                      [
                        [headX - 19 * sc, headY + 26 * sc],
                        [headX - 17 * sc, headY - 10 * sc],
                        [headX - 4 * sc, headY - 21 * sc],
                        [headX + 13 * sc, headY - 12 * sc],
                        [headX + 18 * sc, headY + 12 * sc],
                        [headX + 14 * sc, headY + 30 * sc],
                        [headX + 6 * sc, headY + 12 * sc],
                        [headX - 6 * sc, headY + 6 * sc],
                        [headX - 12 * sc, headY + 12 * sc],
                      ],
                      true,
                    )}
                    fill={silhouette ? shade(tint, 0.05) : '#8E8878'}
                    opacity={silhouette ? 0.7 : 0.85}
                  />
                ) : (
                  <path
                    d={curve(
                      [
                        [headX - 14 * sc, headY + 2 * sc],
                        [headX - 14 * sc, headY - 13 * sc],
                        [headX - 2 * sc, headY - 20 * sc],
                        [headX + 12 * sc, headY - 14 * sc],
                        [headX + 15 * sc, headY - 1 * sc],
                        [headX + 8 * sc, headY - 8 * sc],
                        [headX - 3 * sc, headY - 9 * sc],
                        [headX - 10 * sc, headY - 5 * sc],
                      ],
                      true,
                    )}
                    fill={s.hair}
                  />
                )}
                {/* window side rim */}
                <path
                  d={curve(
                    [
                      [headX + 9 * sc, headY - 12 * sc],
                      [headX + 17 * sc, headY + 2 * sc],
                      [headX + 12 * sc, headY + 15 * sc],
                    ],
                    false,
                  )}
                  stroke={warm}
                  strokeWidth={1.7 * sc}
                  fill="none"
                  opacity={rimA * 0.8}
                />
                <path
                  d={curve(
                    [
                      [cx + top * 0.92, shY + 10 * sc],
                      [cx + top + 4 * sc, shY + 34 * sc],
                      [cx + hem, hemY - 26 * sc],
                      [cx + hem, hemY - 4 * sc],
                    ],
                    false,
                  )}
                  stroke={warm}
                  strokeWidth={2 * sc}
                  fill="none"
                  opacity={rimA}
                />
                {s.armUp ? (
                  <path
                    d={ribbon(
                      [
                        [cx + top * 0.9, shY + 14 * sc],
                        [cx + 34 * sc, shY + 2 * sc],
                        [cx + 30 * sc, shY - 16 * sc],
                      ],
                      [8 * sc, 6 * sc, 4.4 * sc],
                    )}
                    fill={robe}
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

/* ------------------------------------------------------------------------- */
/* Observer (desert night)                                                    */
/* ------------------------------------------------------------------------- */

/** A cloaked observer holding a brass lantern, seen from behind. */
export const Observer: React.FC<{
  x: number;
  base: number;
  height: number;
  lantern: number;
  rim?: string;
}> = ({ x, base, height: H, lantern, rim = '#FFC078' }) => {
  const uid = useId().replace(/[:]/g, '');
  const crown: Pt = [x, base - H];
  const pose = observerPose(crown, H, 1);
  const hand: Pt = pose.wristR;
  return (
    <g>
      <defs>
        <radialGradient id={`lg${uid}`}>
          <stop offset="0%" stopColor="#FFF0CE" stopOpacity={0.95} />
          <stop offset="34%" stopColor={rim} stopOpacity={0.55} />
          <stop offset="100%" stopColor={rim} stopOpacity={0} />
        </radialGradient>
      </defs>
      <Figure pose={pose} skin="#2A2118" suit="#14161C" shirt="#22262E" hair="#111318" rim={rim} rimSide={1} handPose="grip" hairStyle="short" keyLight={lantern} groundY={base} />
      {/* the cloak: one heavy mass over the shoulders */}
      <path
        d={curve(
          [
            [x - H * 0.115, base],
            [x - H * 0.1, base - H * 0.3],
            [x - H * 0.07, base - H * 0.56],
            [x - H * 0.03, base - H * 0.66],
            [x + H * 0.06, base - H * 0.64],
            [x + H * 0.1, base - H * 0.44],
            [x + H * 0.135, base - H * 0.2],
            [x + H * 0.145, base],
          ],
          true,
        )}
        fill="#0E1117"
      />
      <path
        d={curve(
          [
            [x + H * 0.06, base - H * 0.62],
            [x + H * 0.1, base - H * 0.44],
            [x + H * 0.135, base - H * 0.2],
            [x + H * 0.145, base],
          ],
          false,
        )}
        stroke={rim}
        strokeWidth={2}
        fill="none"
        opacity={0.5 * lantern}
      />
      {/* lantern */}
      <g transform={`translate(${hand[0]} ${hand[1] + H * 0.02})`}>
        <path d={`M ${-H * 0.011} ${-H * 0.13} Q 0 ${-H * 0.17} ${H * 0.011} ${-H * 0.13}`} stroke="#8A6A38" strokeWidth={2} fill="none" />
        <path d={curve([[-H * 0.024, -H * 0.13], [H * 0.024, -H * 0.13], [H * 0.03, -H * 0.03], [-H * 0.03, -H * 0.03]], true)} fill="#4A3A22" />
        <path d={curve([[-H * 0.019, -H * 0.125], [H * 0.019, -H * 0.125], [H * 0.023, -H * 0.038], [-H * 0.023, -H * 0.038]], true)} fill="#FFE3B4" opacity={0.95} />
        <path d={curve([[-H * 0.03, -H * 0.032], [H * 0.03, -H * 0.032], [H * 0.022, -H * 0.016], [-H * 0.022, -H * 0.016]], true)} fill="#3A2E1C" />
        <ellipse cx={0} cy={-H * 0.08} rx={H * 0.1} ry={H * 0.09} fill={`url(#lg${uid})`} opacity={0.92 * lantern} />
      </g>
    </g>
  );
};

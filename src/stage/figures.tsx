import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { noise } from './motion';

/* ------------------------------------------------------------------------- */
/* helpers                                                                    */
/* ------------------------------------------------------------------------- */

const rnd = (n: number) => {
  const x = Math.sin(n * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const pt = (x: number, y: number, r: number, a: number): [number, number] => [
  x + Math.cos((a * Math.PI) / 180) * r,
  y + Math.sin((a * Math.PI) / 180) * r,
];

/* ------------------------------------------------------------------------- */
/* Standing figure — three-quarter back view, one arm raised                  */
/* ------------------------------------------------------------------------- */

export const Figure: React.FC<{
  x: number;
  base: number;
  height?: number;
  /** 0 = arm down, 1 = arm raised in a gesture */
  armPose?: number;
  robe?: string;
  skin?: string;
  rim?: string;
  facing?: 1 | -1;
}> = ({ x, base, height = 480, armPose = 0, robe = '#131B22', skin = '#2A1F18', rim = '#FFD2A0', facing = 1 }) => {
  const frame = useCurrentFrame();
  const h = height;
  const t = frame / 60;

  // breathing + weight shift
  const breathe = Math.sin(t * 1.1) * 0.006 * h;
  const shift = Math.sin(t * 0.55) * 0.008 * h;
  const hemSway = Math.sin(t * 0.8 + 1.2) * 0.012 * h;

  const shoulderY = -h * 0.66 + breathe;
  const shoulderX = h * 0.055;

  // arm: upper arm and forearm angles interpolate with the gesture
  const upper = -128 + armPose * -14 + Math.sin(t * 0.9) * 1.6;
  const fore = -104 + armPose * -28 + Math.sin(t * 0.9 + 0.8) * 2.2;
  const elbow = pt(shoulderX, shoulderY, h * 0.15, upper);
  const hand = pt(elbow[0], elbow[1], h * 0.145, fore);

  const headR = h * 0.052;
  const headY = -h * 0.78 + breathe * 1.2;
  const headTilt = Math.sin(t * 0.5) * 1.8;

  return (
    <svg
      width={h * 1.5}
      height={h * 1.6}
      style={{ position: 'absolute', left: x - h * 0.75, top: base - h * 1.45, overflow: 'visible' }}
    >
      <g transform={`translate(${h * 0.75} ${h * 1.45}) scale(${facing} 1)`}>
        {/* contact shadow */}
        <ellipse cx={0} cy={2} rx={h * 0.2} ry={h * 0.022} fill="#000" opacity={0.5} />

        {/* robe: hem flares and trails */}
        <path
          d={`M ${-h * 0.075} ${-h * 0.64}
              C ${-h * 0.14} ${-h * 0.4} ${-h * 0.17} ${-h * 0.16} ${-h * 0.185 + hemSway} ${-h * 0.006}
              Q ${-h * 0.02} ${h * 0.012} ${h * 0.19 + hemSway * 1.4} ${-h * 0.004}
              C ${h * 0.165} ${-h * 0.2} ${h * 0.13} ${-h * 0.42} ${h * 0.085} ${-h * 0.64} Z`}
          fill={robe}
        />
        {/* cloth fold catching light */}
        <path
          d={`M ${-h * 0.05} ${-h * 0.6} C ${-h * 0.1} ${-h * 0.34} ${-h * 0.11} ${-h * 0.14} ${-h * 0.1 + hemSway * 0.6} ${-h * 0.02}`}
          stroke="#FFFFFF"
          strokeOpacity={0.05}
          strokeWidth={h * 0.02}
          fill="none"
        />
        <path
          d={`M ${h * 0.03} ${-h * 0.6} C ${h * 0.05} ${-h * 0.36} ${h * 0.07} ${-h * 0.16} ${h * 0.09 + hemSway * 0.4} ${-h * 0.02}`}
          stroke="#000"
          strokeOpacity={0.25}
          strokeWidth={h * 0.03}
          fill="none"
        />

        {/* shoulders / upper back */}
        <path
          d={`M ${-h * 0.1} ${-h * 0.63} Q ${-h * 0.03} ${-h * 0.72} ${h * 0.1} ${-h * 0.64}
              L ${h * 0.085} ${-h * 0.58} Q 0 ${-h * 0.62} ${-h * 0.09} ${-h * 0.57} Z`}
          fill={robe}
        />

        {/* raised arm */}
        <g>
          <path
            d={`M ${shoulderX} ${shoulderY}
                Q ${elbow[0] + h * 0.012} ${elbow[1] - h * 0.01} ${elbow[0]} ${elbow[1]}`}
            stroke="#1D2A35"
            strokeWidth={h * 0.062}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M ${elbow[0]} ${elbow[1]} Q ${(elbow[0] + hand[0]) / 2 + h * 0.01} ${(elbow[1] + hand[1]) / 2} ${hand[0]} ${hand[1]}`}
            stroke="#243440"
            strokeWidth={h * 0.05}
            strokeLinecap="round"
            fill="none"
          />
          {/* hand */}
          <g transform={`rotate(${fore + 96} ${hand[0]} ${hand[1]})`}>
            <ellipse cx={hand[0]} cy={hand[1]} rx={h * 0.026} ry={h * 0.032} fill={skin} />
            {[-1, 0, 1].map((k) => (
              <path
                key={k}
                d={`M ${hand[0] + k * h * 0.012} ${hand[1] - h * 0.026} L ${hand[0] + k * h * 0.016} ${hand[1] - h * 0.05}`}
                stroke={skin}
                strokeWidth={h * 0.011}
                strokeLinecap="round"
              />
            ))}
          </g>
          {/* rim light along the arm */}
          <path
            d={`M ${shoulderX - h * 0.02} ${shoulderY - h * 0.02} Q ${elbow[0] - h * 0.012} ${elbow[1] - h * 0.03} ${elbow[0]} ${elbow[1]} Q ${hand[0] - h * 0.006} ${hand[1] - h * 0.02} ${hand[0]} ${hand[1] - h * 0.026}`}
            stroke={rim}
            strokeOpacity={0.4}
            strokeWidth={h * 0.006}
            fill="none"
            strokeLinecap="round"
            transform={`translate(0 ${-h * 0.012})`}
          />
        </g>

        {/* neck + head (back of the skull, slight turn) */}
        <path d={`M ${-h * 0.022} ${-h * 0.7} L ${-h * 0.018} ${-h * 0.75} L ${h * 0.024} ${-h * 0.75} L ${h * 0.028} ${-h * 0.7} Z`} fill={skin} />
        <g transform={`translate(0 ${headY}) rotate(${headTilt})`}>
          <ellipse cx={0} cy={0} rx={headR * 0.94} ry={headR * 1.12} fill={skin} />
          {/* hair / cap mass */}
          <path
            d={`M ${-headR * 0.96} ${headR * 0.1} Q ${-headR * 1.02} ${-headR * 0.9} 0 ${-headR * 1.14} Q ${headR * 1.02} ${-headR * 0.9} ${headR * 0.94} ${headR * 0.12} Q ${headR * 0.5} ${-headR * 0.4} 0 ${-headR * 0.42} Q ${-headR * 0.52} ${-headR * 0.4} ${-headR * 0.96} ${headR * 0.1} Z`}
            fill="#0E0B09"
          />
          {/* rim on the skull */}
          <path
            d={`M ${-headR * 0.9} ${headR * 0.2} Q ${-headR * 0.95} ${-headR * 0.85} 0 ${-headR * 1.12}`}
            stroke={rim}
            strokeOpacity={0.6}
            strokeWidth={2.6}
            fill="none"
          />
          {/* ear */}
          <ellipse cx={-headR * 0.86} cy={headR * 0.05} rx={headR * 0.16} ry={headR * 0.22} fill={skin} />
        </g>

        {/* rim light down the back */}
        <path
          d={`M ${-h * 0.098} ${-h * 0.62} C ${-h * 0.15} ${-h * 0.4} ${-h * 0.175} ${-h * 0.16} ${-h * 0.19 + hemSway} ${-h * 0.01}`}
          stroke={rim}
          strokeOpacity={0.4}
          strokeWidth={h * 0.009}
          fill="none"
        />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Seated audience in perspective                                             */
/* ------------------------------------------------------------------------- */

export const CrowdRows: React.FC<{
  rows?: number;
  seed?: number;
  top?: number;
  gap?: number;
  color?: string;
  rim?: string;
  glow?: number;
}> = ({ rows = 4, seed = 3, top = 980, gap = 118, color = '#0A0D11', rim = '#FFD2A0', glow = 0.5 }) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const data = range(rows).map((r) => {
    const depth = r / Math.max(1, rows - 1); // 0 far, 1 near
    const per = 16 - Math.round(depth * 7);
    const s = 0.5 + depth * 0.85;
    const people = range(per).map((i) => {
      const jitter = rnd(seed + r * 31 + i * 7);
      return {
        fx: (i + 0.5 + (jitter - 0.5) * 0.34) / per,
        ph: jitter * Math.PI * 2,
        hh: 0.88 + rnd(seed + i * 13 + r) * 0.28,
        turn: (rnd(seed + i * 5 + r * 3) - 0.5) * 6,
        tone: 0.72 + jitter * 0.28,
      };
    });
    return { r, depth, per, s, people, y: top + r * gap * (0.78 + depth * 0.34) };
  });

  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {data.map((row) => (
        <g key={row.r}>
          {row.people.map((p, i) => {
            const x = -80 + p.fx * 1240;
            const h = 132 * row.s * p.hh;
            const breathe = Math.sin(t * 1.05 + p.ph) * 1.5 * row.s;
            const y = row.y + breathe;
            return (
              <g key={i} transform={`translate(${x} ${y})`} opacity={p.tone}>
                {/* shoulders */}
                <path
                  d={`M ${-h * 0.36} ${0} Q ${-h * 0.35} ${-h * 0.32} ${-h * 0.13} ${-h * 0.42}
                      Q 0 ${-h * 0.48} ${h * 0.13} ${-h * 0.42}
                      Q ${h * 0.35} ${-h * 0.32} ${h * 0.36} 0 Z`}
                  fill={color}
                />
                <path
                  d={`M ${-h * 0.35} ${-h * 0.02} Q ${-h * 0.34} ${-h * 0.32} ${-h * 0.13} ${-h * 0.42}`}
                  stroke={rim}
                  strokeOpacity={0.1 * glow}
                  strokeWidth={2.4}
                  fill="none"
                />
                {/* head, turned a little */}
                <rect x={-h * 0.05} y={-h * 0.56} width={h * 0.1} height={h * 0.12} fill={color} />
                <g transform={`translate(${Math.sin(t * 0.4 + p.ph) * 2} ${-h * 0.64}) rotate(${p.turn})`}>
                  <ellipse cx={0} cy={0} rx={h * 0.155} ry={h * 0.185} fill={color} />
                  <path
                    d={`M ${-h * 0.15} ${-h * 0.02} Q ${-h * 0.16} ${-h * 0.18} 0 ${-h * 0.19}`}
                    stroke={rim}
                    strokeOpacity={0.13 * glow}
                    strokeWidth={2}
                    fill="none"
                  />
                </g>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* A small figure with a lamp — the scale reference in wide shots             */
/* ------------------------------------------------------------------------- */

export const LanternFigure: React.FC<{ x: number; base: number; height?: number; glow?: number; facing?: 1 | -1 }> = ({
  x,
  base,
  height = 190,
  glow = 1,
  facing = 1,
}) => {
  const frame = useCurrentFrame();
  const h = height;
  const flicker = 0.78 + 0.22 * Math.abs(noise(frame / 11, 3)) + 0.05 * Math.sin(frame / 4.2);
  const t = frame / 60;
  const sway = Math.sin(t * 0.9) * h * 0.008;

  return (
    <svg width={h * 3} height={h * 2} style={{ position: 'absolute', left: x - h * 1.5, top: base - h * 1.6, overflow: 'visible' }}>
      <g transform={`translate(${h * 1.5} ${h * 1.6}) scale(${facing} 1)`}>
        <ellipse cx={0} cy={2} rx={h * 0.28} ry={h * 0.035} fill="#000" opacity={0.45} />
        {/* lamp bloom: soft, no visible edge */}
        <circle cx={h * 0.3} cy={-h * 0.5} r={h * 1.05 * glow * flicker} fill="#FF9E4E" opacity={0.09} style={{ filter: 'blur(38px)' }} />
        <circle cx={h * 0.3} cy={-h * 0.5} r={h * 0.55 * glow * flicker} fill="#FFB877" opacity={0.16} style={{ filter: 'blur(20px)' }} />
        <circle cx={h * 0.3} cy={-h * 0.5} r={h * 0.26 * glow * flicker} fill="#FFDCAE" opacity={0.3} style={{ filter: 'blur(9px)' }} />
        {/* body */}
        <path
          d={`M ${-h * 0.028} 0 Q ${-h * 0.05} ${-h * 0.26} ${-h * 0.02} ${-h * 0.5} Q ${h * 0.005} ${-h * 0.58} ${h * 0.03} ${-h * 0.5} Q ${h * 0.05} ${-h * 0.24} ${h * 0.045} 0 Z`}
          fill="#0D1116"
        />
        <path
          d={`M ${-h * 0.028} 0 Q ${-h * 0.05} ${-h * 0.26} ${-h * 0.02} ${-h * 0.5} Q ${h * 0.005} ${-h * 0.58} ${h * 0.03} ${-h * 0.5}`}
          stroke="#FFC98A"
          strokeOpacity={0.22 + 0.16 * glow}
          strokeWidth={h * 0.014}
          fill="none"
          strokeLinecap="round"
        />
        <circle cx={h * 0.006} cy={-h * 0.63} r={h * 0.062} fill="#0D1116" />
        <circle cx={h * 0.006} cy={-h * 0.63} r={h * 0.062} fill="none" stroke="#FFD0A0" strokeOpacity={0.3} strokeWidth={h * 0.01} />
        {/* arm holding the lamp */}
        <path d={`M ${h * 0.02} ${-h * 0.46} Q ${h * 0.18} ${-h * 0.48 + sway} ${h * 0.27} ${-h * 0.5}`} stroke="#0D1116" strokeWidth={h * 0.026} fill="none" strokeLinecap="round" />
        <path d={`M ${h * 0.06} ${-h * 0.475} Q ${h * 0.17} ${-h * 0.49 + sway} ${h * 0.25} ${-h * 0.503}`} stroke="#FFC98A" strokeOpacity={0.3} strokeWidth={h * 0.008} fill="none" strokeLinecap="round" />
        {/* lamp body */}
        <g transform={`translate(${h * 0.3} ${-h * 0.5})`}>
          <rect x={-h * 0.045} y={-h * 0.055} width={h * 0.09} height={h * 0.11} rx={h * 0.012} fill="#F6C583" opacity={flicker} />
          <rect x={-h * 0.05} y={-h * 0.07} width={h * 0.1} height={h * 0.02} fill="#1A1C1E" />
          <rect x={-h * 0.05} y={h * 0.05} width={h * 0.1} height={h * 0.02} fill="#1A1C1E" />
        </g>
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Macro fingertip                                                            */
/* ------------------------------------------------------------------------- */

/**
 * The pad of a finger, seen close: a whorl set on a tapering column, nail
 * crescent at the top, one crease, pores, and a single bead of moisture.
 */
export const HandMacro: React.FC<{ ridged?: number; bead?: number }> = ({ ridged = 1, bead = 0 }) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/[:]/g, '');
  const t = frame / 60;
  const breathe = Math.sin(t * 1.2) * 4;

  const pad = { cx: 536, cy: 880, rx: 238, ry: 296 };

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id={`skin-${uid}`} x1="0.15" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#B98A66" />
          <stop offset="26%" stopColor="#95664A" />
          <stop offset="62%" stopColor="#6B4430" />
          <stop offset="86%" stopColor="#432A1E" />
          <stop offset="100%" stopColor="#251610" />
        </linearGradient>
        <radialGradient id={`sheen-${uid}`} cx="0.36" cy="0.2" r="0.62">
          <stop offset="0%" stopColor="#FFE6C8" stopOpacity="0.42" />
          <stop offset="65%" stopColor="#FFC98A" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFC98A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`pad-${uid}`} cx="0.46" cy="0.4" r="0.62">
          <stop offset="0%" stopColor="#C79A76" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#8B5F44" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#4A2C1E" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`column-${uid}`}>
          <path
            d={`M 292 1920
                C 300 1500 306 1220 318 1076
                C 330 930 420 812 ${pad.cx} ${pad.cy - pad.ry + 26}
                C 700 812 792 934 806 1084
                C 818 1232 824 1520 830 1920 Z`}
          />
        </clipPath>
        <clipPath id={`padclip-${uid}`}>
          <ellipse cx={pad.cx} cy={pad.cy + breathe * 0.4} rx={pad.rx} ry={pad.ry + 40} />
        </clipPath>
      </defs>

      {/* the finger column */}
      <path
        d={`M 292 1920
            C 300 1500 306 1220 318 1076
            C 330 930 420 812 ${pad.cx} ${pad.cy - pad.ry + 26}
            C 700 812 792 934 806 1084
            C 818 1232 824 1520 830 1920 Z`}
        fill={`url(#skin-${uid})`}
      />

      {/* whorl on the pad */}
      <g clipPath={`url(#padclip-${uid})`} opacity={0.85 * ridged}>
        <ellipse cx={pad.cx} cy={pad.cy} rx={pad.rx} ry={pad.ry} fill={`url(#pad-${uid})`} />
        {range(34).map((i) => {
          const k = i / 33;
          const ringW = 8 + k * 12;
          const pts = range(46).map((j) => {
            const a = (j / 46) * Math.PI * 2;
            const wob = Math.sin(a * 3 + i * 0.42 + t * 0.25) * (4 + k * 9) + Math.cos(a * 5 - i * 0.2) * (2 + k * 4);
            const rx = pad.rx * (0.06 + k * 0.94) + wob;
            const ry = pad.ry * (0.06 + k * 0.94) + wob * 0.8;
            return `${j === 0 ? 'M' : 'L'} ${pad.cx + Math.cos(a) * rx} ${pad.cy + breathe * 0.4 + Math.sin(a) * ry}`;
          });
          return (
            <path
              key={i}
              d={`${pts.join(' ')} Z`}
              fill="none"
              stroke="#3A2116"
              strokeOpacity={0.5 - k * 0.2}
              strokeWidth={ringW * 0.34}
              strokeLinecap="round"
            />
          );
        })}
        {/* ridge crest highlights */}
        {range(12).map((i) => {
          const k = 0.2 + (i / 12) * 0.78;
          return (
            <ellipse
              key={`h-${i}`}
              cx={pad.cx - 20}
              cy={pad.cy + breathe * 0.4 - 10}
              rx={pad.rx * k}
              ry={pad.ry * k}
              fill="none"
              stroke="#FFD9B0"
              strokeOpacity={0.08}
              strokeWidth={2}
            />
          );
        })}
      </g>

      {/* side ridges running down the column */}
      <g clipPath={`url(#column-${uid})`} opacity={0.5 * ridged}>
        {range(10).map((i) => {
          const y = 1180 + i * 78;
          return (
            <path
              key={i}
              d={`M 250 ${y} Q 540 ${y + 26} 880 ${y - 6}`}
              stroke="#2E1A12"
              strokeOpacity={0.32}
              strokeWidth={4}
              fill="none"
            />
          );
        })}
      </g>

      {/* the crease below the pad */}
      <path
        d={`M 330 1210 Q 540 ${1250 + Math.sin(t * 0.7) * 3} 800 1196`}
        stroke="#2A1710"
        strokeOpacity={0.55}
        strokeWidth={16}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M 336 1204 Q 540 1244 794 1190`}
        stroke="#E8B98E"
        strokeOpacity={0.18}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />

      {/* nail crescent at the top edge */}
      <g>
        <path
          d={`M 424 664 Q 540 596 660 668 Q 620 720 540 730 Q 462 720 424 664 Z`}
          fill="#D9AE8C"
          opacity={0.55}
        />
        <path d={`M 446 676 Q 540 626 638 680`} stroke="#F6D7BC" strokeOpacity={0.45} strokeWidth={3} fill="none" />
      </g>

      {/* key light sheen */}
      <ellipse cx={430} cy={700} rx={230} ry={210} fill={`url(#sheen-${uid})`} />
      {/* core shadow on the right wall */}
      <path d="M 742 900 C 782 1200 794 1560 800 1920 L 880 1920 L 880 860 Z" fill="#120A07" opacity={0.35} />
      {/* rim light on the left edge */}
      <path
        d={`M 318 1076 C 330 930 420 812 ${pad.cx} ${pad.cy - pad.ry + 26}`}
        stroke="#FFD9A0"
        strokeOpacity={0.5}
        strokeWidth={5}
        fill="none"
      />
      <path d="M 296 1500 C 292 1700 290 1800 290 1920" stroke="#FFE8CC" strokeOpacity={0.14} strokeWidth={4} fill="none" />

      {/* pores */}
      <g clipPath={`url(#column-${uid})`} opacity={0.35}>
        {range(70).map((i) => (
          <ellipse
            key={i}
            cx={320 + rnd(i) * 500}
            cy={700 + rnd(i + 99) * 1200}
            rx={1.6 + rnd(i + 7) * 2.4}
            ry={1.3 + rnd(i + 13) * 2}
            fill="#2A1610"
            opacity={0.5}
          />
        ))}
      </g>

      {/* bead of moisture */}
      {bead > 0 ? (
        <g opacity={bead}>
          <ellipse cx={pad.cx - 40} cy={pad.cy + 210} rx={34} ry={30} fill="#2A1610" opacity={0.3} />
          <ellipse cx={pad.cx - 40} cy={pad.cy + 204} rx={30} ry={27} fill="#C9A98C" opacity={0.35} />
          <ellipse cx={pad.cx - 40} cy={pad.cy + 202} rx={22} ry={20} fill="#F2DFC8" opacity={0.3} />
          <ellipse cx={pad.cx - 49} cy={pad.cy + 193} rx={7} ry={6} fill="#FFF6E8" opacity={0.85} />
        </g>
      ) : null}
    </svg>
  );
};

/* ------------------------------------------------------------------------- */
/* Waterfall                                                                  */
/* ------------------------------------------------------------------------- */

/**
 * A cascade over a rock lip. Kept deliberately soft: a plume of falling water,
 * a bright lip, and the mist it kicks up — no hard-edged sheets.
 */
export const Waterfall: React.FC<{
  x: number;
  lipY: number;
  floorY: number;
  width?: number;
  tint?: string;
  spray?: number;
}> = ({ x, lipY, floorY, width = 60, tint = '#DDEEF2', spray = 1 }) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const fall = floorY - lipY;

  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {/* the falling plume: soft, widening, slightly bowed */}
      <path
        d={`M ${x - width * 0.26} ${lipY}
            C ${x - width * 0.34} ${lipY + fall * 0.4} ${x - width * 0.44} ${floorY - fall * 0.2} ${x - width * 0.46} ${floorY}
            L ${x + width * 0.46} ${floorY}
            C ${x + width * 0.44} ${floorY - fall * 0.2} ${x + width * 0.34} ${lipY + fall * 0.4} ${x + width * 0.26} ${lipY} Z`}
        fill={tint}
        opacity={0.3}
        style={{ filter: 'blur(3px)' }}
      />
      {/* soft inner core, brightest just under the lip */}
      <path
        d={`M ${x - width * 0.1} ${lipY + 2}
            C ${x - width * 0.14} ${lipY + fall * 0.45} ${x - width * 0.18} ${floorY - fall * 0.2} ${x - width * 0.2} ${floorY}
            L ${x + width * 0.2} ${floorY}
            C ${x + width * 0.18} ${floorY - fall * 0.2} ${x + width * 0.14} ${lipY + fall * 0.45} ${x + width * 0.1} ${lipY + 2} Z`}
        fill="#FFFFFF"
        opacity={0.16}
        style={{ filter: 'blur(6px)' }}
      />
      {/* a few faint threads, never a comb */}
      {range(4).map((i) => {
        const k = (i - 1.5) / 1.5;
        const wob = Math.sin(t * 2.1 + i * 2.3) * (2 + i);
        return (
          <path
            key={i}
            d={`M ${x + k * width * 0.18} ${lipY + 4}
                C ${x + k * width * 0.2 + wob} ${lipY + fall * 0.35} ${x + k * width * 0.26 - wob} ${floorY - fall * 0.25} ${x + k * width * 0.3} ${floorY}`}
            stroke="#FFFFFF"
            strokeOpacity={0.13}
            strokeWidth={3 + i}
            fill="none"
            style={{ filter: 'blur(1.6px)' }}
          />
        );
      })}
      {/* wet lip */}
      <ellipse cx={x} cy={lipY} rx={width * 0.42} ry={4} fill="#EAF7FA" opacity={0.3} />
      {/* plunge: crown, foam and mist */}
      <ellipse cx={x} cy={floorY} rx={width * 0.8} ry={13} fill="#EAF7FA" opacity={0.28 * spray} style={{ filter: 'blur(3px)' }} />
      <ellipse cx={x} cy={floorY - 2} rx={width * 0.4} ry={7} fill="#FFFFFF" opacity={0.22 * spray} />
      {range(18).map((i) => {
        const p = (t * 0.8 + i * 0.41) % 1;
        const ang = (i / 18) * Math.PI * 2;
        return (
          <circle
            key={`s-${i}`}
            cx={x + Math.cos(ang) * p * width * 0.9}
            cy={floorY - p * 46 - Math.abs(Math.sin(ang)) * 10}
            r={1.2 + (i % 3) * 0.7}
            fill="#FFFFFF"
            opacity={(1 - p) * 0.35 * spray}
          />
        );
      })}
      <ellipse cx={x} cy={floorY - 34} rx={width * 1.5} ry={46} fill={tint} opacity={0.12 * spray} style={{ filter: 'blur(22px)' }} />
    </svg>
  );
};

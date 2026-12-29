import React, { useId, useMemo } from 'react';
import { blob, curve, Pt, ribbon, whorlRidges } from './ink';
import { shade } from './human';
import { seeded } from '../motion';

/**
 * The fingertip, drawn as anatomy rather than as a brown capsule.
 *
 * The finger is one tapered silhouette; the nail sits inside its recessed bed
 * and the cuticle closes over it; the epidermal ridges are streamlines of a
 * logarithmic whorl field clipped hard to the pad matte.
 */

const R = 520; // pad radius in local units

export const Fingertip: React.FC<{
  /** px per local unit */
  scale?: number;
  ridgeDensity?: number;
  frame?: number;
  sheen?: number;
  poreReveal?: number;
}> = ({ scale = 2.4, ridgeDensity = 46, frame = 0, sheen = 1, poreReveal = 1 }) => {
  const uid = useId().replace(/[:]/g, '');

  // finger silhouette: a tapered column with a rounded pad at the top
  const silhouette = useMemo(() => {
    const pts: Pt[] = [
      [-R * 0.94, R * 1.9],
      [-R * 1.0, R * 0.62],
      [-R * 0.86, R * 0.1],
      [-R * 0.52, -R * 0.5],
      [-R * 0.1, -R * 0.86],
      [R * 0.42, -R * 0.9],
      [R * 0.82, -R * 0.5],
      [R * 0.98, R * 0.12],
      [R * 0.92, R * 0.8],
      [R * 0.86, R * 1.9],
    ];
    return curve(pts, true);
  }, []);

  const padClip = useMemo(
    () =>
      curve(
        [
          [-R * 0.86, R * 0.5],
          [-R * 0.96, R * 0.02],
          [-R * 0.6, -R * 0.52],
          [-R * 0.06, -R * 0.66],
          [R * 0.5, -R * 0.5],
          [R * 0.86, R * 0.04],
          [R * 0.82, R * 0.62],
          [R * 0.2, R * 0.86],
          [-R * 0.5, R * 0.82],
        ],
        true,
      ),
    [],
  );

  const ridges = useMemo(
    () =>
      whorlRidges({
        cx: -R * 0.04,
        cy: R * 0.14,
        rx: R * 0.82,
        ry: R * 0.7,
        count: ridgeDensity,
        seed: 2.2,
        step: 14,
      }).filter((l) => l.length > 12),
    [ridgeDensity],
  );

  const pores = useMemo(() => {
    const rnd = seeded(41);
    const out: { x: number; y: number; r: number }[] = [];
    ridges.forEach((line) => {
      for (let i = 2; i < line.length - 2; i += 2) {
        if (rnd() > 0.45) out.push({ x: line[i][0] + (rnd() - 0.5) * 10, y: line[i][1] + (rnd() - 0.5) * 10, r: 1.6 + rnd() * 2.6 });
      }
    });
    return out;
  }, [ridges]);

  const creases = useMemo(
    () => [
      `M ${-R * 0.86} ${R * 0.46} C ${-R * 0.4} ${R * 0.58}, ${R * 0.2} ${R * 0.6}, ${R * 0.84} ${R * 0.44}`,
      `M ${-R * 0.9} ${R * 0.92} C ${-R * 0.36} ${R * 1.02}, ${R * 0.3} ${R * 1.04}, ${R * 0.86} ${R * 0.9}`,
      `M ${-R * 0.6} ${-R * 0.5} C ${-R * 0.24} ${-R * 0.62}, ${R * 0.22} ${-R * 0.62}, ${R * 0.56} ${-R * 0.46}`,
    ],
    [],
  );

  const nail = useMemo(
    () =>
      curve(
        [
          [R * 0.06, -R * 0.72],
          [R * 0.44, -R * 0.78],
          [R * 0.72, -R * 0.5],
          [R * 0.78, -R * 0.12],
          [R * 0.6, R * 0.02],
          [R * 0.24, R * 0.02],
          [R * 0.08, -R * 0.22],
        ],
        true,
      ),
    [],
  );

  const ridgeShade = (i: number) => 0.34 + 0.34 * Math.sin(i * 1.7 + frame / 90);

  return (
    <g transform={`scale(${scale})`}>
      <defs>
        <linearGradient id={`sk${uid}`} x1="12%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stopColor="#8A4E33" />
          <stop offset="22%" stopColor="#B4704C" />
          <stop offset="48%" stopColor="#D08D63" />
          <stop offset="74%" stopColor="#A9633F" />
          <stop offset="100%" stopColor="#5E3324" />
        </linearGradient>
        <radialGradient id={`sss${uid}`} cx="42%" cy="28%" r="76%">
          <stop offset="0%" stopColor="#FFD9B4" stopOpacity={0.42 * sheen} />
          <stop offset="55%" stopColor="#E79A66" stopOpacity={0.16 * sheen} />
          <stop offset="100%" stopColor="#7A3B25" stopOpacity={0.4} />
        </radialGradient>
        <linearGradient id={`nl${uid}`} x1="0%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#F6DCC2" stopOpacity={0.92} />
          <stop offset="42%" stopColor="#E7B894" stopOpacity={0.86} />
          <stop offset="100%" stopColor="#B57B57" stopOpacity={0.9} />
        </linearGradient>
        <linearGradient id={`rimL${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE2C4" stopOpacity={0.9} />
          <stop offset="45%" stopColor="#FFC59A" stopOpacity={0.25} />
          <stop offset="100%" stopColor="#FFC59A" stopOpacity={0} />
        </linearGradient>
        <clipPath id={`sil${uid}`}>
          <path d={silhouette} />
        </clipPath>
        <clipPath id={`pad${uid}`}>
          <path d={padClip} />
        </clipPath>
      </defs>

      {/* the finger */}
      <path d={silhouette} fill={`url(#sk${uid})`} />
      <g clipPath={`url(#sil${uid})`}>
        {/* subsurface warmth at the edges, cooler toward the base */}
        <rect x={-R * 1.1} y={-R} width={R * 2.2} height={R * 3} fill={`url(#sss${uid})`} />
        {/* nail, inside its bed */}
        <path d={nail} fill={`url(#nl${uid})`} opacity={0.9} />
        <path d={`M ${R * 0.02} ${-R * 0.66} C ${R * 0.3} ${-R * 0.74}, ${R * 0.56} ${-R * 0.6}, ${R * 0.66} ${-R * 0.34}`} stroke="#FFEBD5" strokeWidth={5} fill="none" opacity={0.5} />
        <path d={`M ${R * 0.04} ${-R * 0.2} C ${R * 0.3} ${-R * 0.26}, ${R * 0.58} ${-R * 0.24}, ${R * 0.74} ${-R * 0.06}`} stroke="#F4CBA8" strokeWidth={7} fill="none" opacity={0.55} />
        {/* cuticle shadow closes the nail into the flesh */}
        <path d={`M ${R * 0.0} ${-R * 0.02} C ${R * 0.3} ${-R * 0.1}, ${R * 0.6} ${-R * 0.1}, ${R * 0.8} ${-R * 0.08}`} stroke="rgba(60,26,16,0.5)" strokeWidth={9} fill="none" filter="url(#soft)" />

        {/* epidermal ridges, hard-clipped to the pad */}
        <g clipPath={`url(#pad${uid})`}>
          <path d={padClip} fill="rgba(0,0,0,0.06)" />
          {ridges.map((line, i) => (
            <g key={i}>
              <path
                d={ribbon(line, line.map(() => 5.4))}
                fill="rgba(58,26,16,0.5)"
                opacity={ridgeShade(i)}
              />
              <path
                d={ribbon(
                  line.map(([x, y]) => [x + 2.2, y - 2.2] as Pt),
                  line.map(() => 2.1),
                )}
                fill="rgba(255,214,178,0.42)"
                opacity={0.5}
              />
            </g>
          ))}
          {/* pores */}
          {pores.slice(0, Math.floor(pores.length * poreReveal)).map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="rgba(66,30,18,0.55)" />
          ))}
          {creases.map((c, i) => (
            <path key={i} d={c} stroke="rgba(72,32,20,0.4)" strokeWidth={i === 2 ? 6 : 9} fill="none" filter="url(#paintFine)" />
          ))}
        </g>

        {/* edge light wraps the contour */}
        <path d={silhouette} fill="none" stroke={`url(#rimL${uid})`} strokeWidth={3.4} opacity={0.8} />
        {/* contact shadow where the pad meets the lens */}
        <ellipse cx={-R * 0.1} cy={R * 1.5} rx={R * 1.2} ry={R * 0.5} fill="rgba(20,8,4,0.5)" filter="url(#soft)" />
      </g>
    </g>
  );
};

/** A forensic ring: a thin ellipse that traces itself around a minutia. */
export const MinutiaRing: React.FC<{
  x: number;
  y: number;
  r?: number;
  at: number;
  frame: number;
  label?: string;
  tint?: string;
}> = ({ x, y, r = 54, at, frame, label, tint = '#FFE0B4' }) => {
  const t = Math.min(1, Math.max(0, (frame - at) / 22));
  if (t <= 0) return null;
  const circ = 2 * Math.PI * r;
  return (
    <g opacity={Math.min(1, (frame - at) / 14)}>
      <circle
        cx={x}
        cy={y}
        r={r}
        fill="none"
        stroke={tint}
        strokeWidth={2}
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - t)}
        transform={`rotate(-90 ${x} ${y})`}
        opacity={0.85}
      />
      <circle cx={x} cy={y} r={2.6} fill={tint} opacity={0.9} />
      {label ? (
        <text
          x={x + r + 12}
          y={y + 5}
          fill={tint}
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fontSize={17}
          letterSpacing={3}
          opacity={0.8 * t}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
};

/** A soft skin texture pass: tiny raised papillae across the pad. */
export const SkinPapillae: React.FC<{ count?: number; seed?: number; opacity?: number }> = ({ count = 240, seed = 9, opacity = 0.28 }) => {
  const dots = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, () => ({
      x: (rnd() - 0.5) * R * 1.9,
      y: (rnd() - 0.5) * R * 1.9,
      r: 1 + rnd() * 2.4,
      o: 0.2 + rnd() * 0.6,
    }));
  }, [count, seed]);
  return (
    <g opacity={opacity}>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={shade('#D08D63', d.o > 0.5 ? 0.3 : -0.4)} opacity={d.o} />
      ))}
    </g>
  );
};

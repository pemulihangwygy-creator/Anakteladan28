import React, { useId, useMemo } from 'react';
import { blob, curve, grainField, limb, Pt, ribbon, ridgePath, streamline } from './ink';
import { shade } from './human';
import { seeded } from '../motion';

/* ------------------------------------------------------------------------- */
/* Ridges, peaks, snow                                                        */
/* ------------------------------------------------------------------------- */

/** A mountain profile: fBm-ish sums of sines, with a few sharp summits. */
export const peakProfile = (opts: {
  seed: number;
  peaks: { x: number; h: number; w: number }[];
  base?: number;
  rough?: number;
}): ((x: number) => number) => {
  const { seed, peaks, rough = 1 } = opts;
  const rnd = seeded(seed);
  const jitter = Array.from({ length: 6 }, () => rnd() * 2 - 1);
  return (x: number) => {
    let h = 0;
    peaks.forEach((p, i) => {
      const d = Math.abs(x - p.x) / p.w;
      h += p.h * Math.exp(-d * d * 1.6);
      // notch each flank slightly off-centre so summits are never symmetric
      h += p.h * 0.16 * Math.exp(-((Math.abs(x - (p.x + (i % 2 ? 26 : -22))) / (p.w * 0.45)) ** 2));
    });
    h +=
      Math.sin(x * 0.011 + jitter[0] * 3) * 12 * rough +
      Math.sin(x * 0.027 + jitter[1] * 3) * 7 * rough +
      Math.sin(x * 0.061 + jitter[2] * 2) * 3.4 * rough;
    return Math.max(0, h);
  };
};

/**
 * A mountain wall. The silhouette carries haze-graded rock, gullies, and snow
 * computed from elevation and slope — the snow is clipped inside the ridge, so
 * no cap can float free of its peak.
 */
export const MountainWall: React.FC<{
  from: number;
  to: number;
  base: number;
  profile: (x: number) => number;
  rock: [string, string, string];
  snow?: number;
  haze?: string;
  hazeAmount?: number;
  seed?: number;
  detail?: number;
  closeTo?: number;
}> = ({ from, to, base, profile, rock, snow = 1, haze = '#8FA6BE', hazeAmount = 0, seed = 3, detail = 1, closeTo = 2600 }) => {
  const uid = useId().replace(/[:]/g, '');
  const path = useMemo(() => ridgePath(from, to, base, profile, 9, closeTo), [from, to, base, profile, closeTo]);

  const peak = useMemo(() => {
    let m = 0;
    for (let x = from; x <= to; x += 12) m = Math.max(m, profile(x));
    return m;
  }, [from, to, profile]);

  /** Snow lies only above the snow line, as caps that follow the ridge. */
  const caps = useMemo(() => {
    if (snow <= 0 || peak <= 0) return [] as string[];
    const line = peak * (1.02 - 0.34 * snow);
    const out: string[] = [];
    let run: Pt[] = [];
    const flush = () => {
      if (run.length > 2) {
        const ridge = curve(run);
        const back = curve([...run].reverse().map(([x]) => [x, base - line] as Pt));
        out.push(`${ridge} L ${run[run.length - 1][0]} ${base - line} ${back.replace(/^M/, 'L')} Z`);
      }
      run = [];
    };
    for (let x = from; x <= to; x += 8) {
      if (profile(x) > line) run.push([x, base - profile(x)]);
      else flush();
    }
    flush();
    return out;
  }, [from, to, base, profile, snow, peak]);

  /** Rock planes: each facet is a plane of the massif catching or losing light. */
  const facets = useMemo(() => {
    const out: { d: string; lit: number }[] = [];
    const step = 46;
    for (let x = from; x < to; x += step) {
      const h0 = profile(x);
      const h1 = profile(x + step);
      const slope = (h1 - h0) / step;
      // a plane that follows the fall line, fading out before it reaches the base
      const drop = 70 + Math.abs(slope) * 40;
      const midX = (x + x + step) / 2;
      const midY = base - (h0 + h1) / 2 + drop;
      out.push({
        d: `M ${x} ${base - h0} L ${x + step} ${base - h1} L ${midX + step * 0.2} ${midY} L ${midX - step * 0.2} ${midY + 8} Z`,
        lit: Math.max(-1, Math.min(1, -slope)),
      });
    }
    return out;
  }, [from, to, base, profile]);

  const gullies = useMemo(() => {
    const rnd = seeded(seed);
    const out: { d: string; w: number }[] = [];
    for (let i = 0; i < 18 * detail; i += 1) {
      const x = from + rnd() * (to - from);
      const h = profile(x);
      if (h < 26) continue;
      const len = 40 + rnd() * 150;
      const spine: Pt[] = [];
      let cx = x;
      let cy = base - h + 8;
      for (let k = 0; k < 4; k += 1) {
        spine.push([cx, cy]);
        cx += (rnd() - 0.5) * 34;
        cy += len / 4;
      }
      out.push({ d: ribbon(spine, spine.map((_, k) => 3.4 - k * 0.6)), w: 1 });
    }
    return out;
  }, [from, to, base, profile, seed, detail]);

  return (
    <g>
      <defs>
        <linearGradient id={`rk${uid}`} x1="0%" y1="0%" x2="14%" y2="100%">
          <stop offset="0%" stopColor={rock[2]} />
          <stop offset="26%" stopColor={rock[1]} />
          <stop offset="62%" stopColor={rock[0]} />
          <stop offset="100%" stopColor={shade(rock[0], -0.4)} />
        </linearGradient>
        <linearGradient id={`hz${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="30%" stopColor={haze} stopOpacity={hazeAmount * 0.1} />
          <stop offset="100%" stopColor={haze} stopOpacity={hazeAmount} />
        </linearGradient>
        <clipPath id={`cm${uid}`}>
          <path d={path} />
        </clipPath>
      </defs>
      <path d={path} fill={`url(#rk${uid})`} filter="url(#paint)" />
      <g clipPath={`url(#cm${uid})`}>
        {facets.map((f, i) => (
          <path key={i} d={f.d} fill="#000" opacity={0.1 - f.lit * 0.09} filter="url(#paintSoft)" />
        ))}
        {facets
          .filter((f) => f.lit > 0.05)
          .map((f, i) => (
            <path key={`l${i}`} d={f.d} fill={rock[2]} opacity={f.lit * 0.12} filter="url(#paintSoft)" />
          ))}
        {caps.map((c, i) => (
          <path key={i} d={c} fill="#EEF4FA" opacity={0.92} filter="url(#paintFine)" />
        ))}
        {gullies.map((g, i) => (
          <path key={i} d={g.d} fill="rgba(12,14,18,0.2)" />
        ))}
        <rect x={from} y={0} width={to - from} height={base + 200} fill={`url(#hz${uid})`} />
      </g>
    </g>
  );
};

/** Multi-branch conifer cluster: drooping fronds, seeded so no two match. */
export const Pines: React.FC<{ count: number; seed: number; y: number; spread?: number; height?: number; color?: string; opacity?: number }> = ({
  count,
  seed,
  y,
  spread = 1080,
  height = 74,
  color = '#0A1410',
  opacity = 1,
}) => {
  const trees = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, () => ({
      x: rnd() * spread,
      h: height * (0.5 + rnd() * 0.8),
      lean: (rnd() - 0.5) * 0.18,
      w: height * (0.2 + rnd() * 0.1),
      fronds: 5 + Math.floor(rnd() * 3),
      tone: rnd(),
    }));
  }, [count, seed, spread, height]);
  return (
    <g opacity={opacity} filter="url(#paintFine)">
      {trees.map((t, i) => {
        const top: Pt = [t.x + t.lean * t.h, y - t.h];
        return (
          <g key={i}>
            <path d={`M ${t.x} ${y} C ${t.x + t.lean * t.h * 0.3} ${y - t.h * 0.4}, ${top[0] - 2} ${y - t.h * 0.7}, ${top[0]} ${top[1]}`} stroke={shade(color, 0.16)} strokeWidth={Math.max(1, t.h * 0.02)} fill="none" />
            {/* the mass of needles in shadow, so the tree is a shape before it is a texture */}
            <path
              d={curve(
                [
                  [top[0], top[1] - t.h * 0.04],
                  [t.x + t.w * 0.9, y - t.h * 0.34],
                  [t.x + t.w * 1.15, y - t.h * 0.06],
                  [t.x + t.w * 0.5, y],
                  [t.x - t.w * 0.5, y],
                  [t.x - t.w * 1.15, y - t.h * 0.06],
                  [t.x - t.w * 0.9, y - t.h * 0.34],
                ],
                true,
              )}
              fill={color}
              opacity={0.92}
            />
            {Array.from({ length: t.fronds }, (_, k) => {
              const f = k / (t.fronds - 1);
              const yy = top[1] + t.h * (0.18 + f * 0.76);
              const spreadW = t.w * (0.42 + f * 1.5);
              const droop = t.h * (0.05 + f * 0.05);
              const side = k % 2 === 0 ? -1 : 1;
              const spine: Pt[] = [
                [t.x + t.lean * t.h * (1 - f), yy - t.h * 0.06],
                [t.x + side * spreadW * 0.5, yy + t.h * 0.02],
                [t.x + side * spreadW, yy + droop],
              ];
              return (
                <g key={k}>
                  <path d={ribbon(spine, [t.h * 0.07, t.h * 0.05, t.h * 0.012])} fill={t.tone > 0.5 ? shade(color, 0.06) : shade(color, 0.16)} />
                  <path d={ribbon(spine, [t.h * 0.028, t.h * 0.02, t.h * 0.005])} fill={shade(color, 0.3)} opacity={0.45} />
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
/* Geology                                                                    */
/* ------------------------------------------------------------------------- */

export type StrataLayer = { y: number; thickness: number; tint: [string, string]; fold: number; seed: number };

/**
 * A geological band: two folded curves with the space between them filled. The
 * set of bands is clipped to the crust silhouette, so strata fold inside the
 * mountain and never spill into the sky.
 */
export const strataPath = (layer: StrataLayer, from: number, to: number, base: number, step = 14): string => {
  const top: Pt[] = [];
  const bottom: Pt[] = [];
  for (let x = from; x <= to; x += step) {
    const warp =
      Math.sin(x * 0.0042 + layer.seed) * layer.fold +
      Math.sin(x * 0.011 + layer.seed * 1.7) * layer.fold * 0.34 +
      Math.sin(x * 0.0021 - layer.seed * 0.6) * layer.fold * 0.5;
    top.push([x, base + layer.y + warp]);
    bottom.push([x, base + layer.y + layer.thickness + warp * 1.05]);
  }
  return `${curve(top)} L ${to} ${bottom[bottom.length - 1][1]} ${curve(bottom.slice().reverse()).replace(/^M/, 'L')} Z`;
};

/* ------------------------------------------------------------------------- */
/* Water                                                                      */
/* ------------------------------------------------------------------------- */

/**
 * The strait: two water masses divided by a slanted, undulating front. The front
 * is a refraction band, not a wall — caustics and suspended matter cross it.
 */
export const WaterColumn: React.FC<{
  frame: number;
  boundary: (y: number) => number;
  atlantic: [string, string, string];
  mediterranean: [string, string, string];
  width?: number;
  height?: number;
}> = ({ frame, boundary, atlantic, mediterranean, width = 1080, height = 1920 }) => {
  const uid = useId().replace(/[:]/g, '');
  const { atl, med } = useMemo(() => {
    const left: Pt[] = [];
    const right: Pt[] = [];
    for (let y = -80; y <= height + 80; y += 24) {
      const wob = Math.sin(y * 0.011 + frame / 120) * 20 + Math.sin(y * 0.029 - frame / 80) * 9;
      const x = boundary(y) + wob;
      left.push([x, y]);
      right.push([x, y]);
    }
    const atlPath = `M ${left[0][0]} ${left[0][1]} ${curve(left).replace(/^M/, 'L')} L ${-240} ${height + 80} L ${-240} -80 Z`;
    const medPath = `M ${right[0][0]} ${right[0][1]} ${curve(right).replace(/^M/, 'L')} L ${width + 240} ${height + 80} L ${width + 240} -80 Z`;
    return { atl: atlPath, med: medPath };
  }, [boundary, frame, height, width]);

  const front = useMemo(() => {
    const pts: Pt[] = [];
    for (let y = -80; y <= height + 80; y += 24) {
      const wob = Math.sin(y * 0.011 + frame / 120) * 20 + Math.sin(y * 0.029 - frame / 80) * 9;
      pts.push([boundary(y) + wob, y]);
    }
    return curve(pts);
  }, [boundary, frame, height]);

  const caustics = useMemo(() => {
    const rnd = seeded(29);
    return Array.from({ length: 24 }, (_, i) => ({
      y: 60 + i * 74,
      amp: 18 + rnd() * 30,
      ph: rnd() * 6.28,
      w: 3 + rnd() * 14,
      o: 0.05 + rnd() * 0.15,
    }));
  }, []);

  return (
    <g>
      <defs>
        <linearGradient id={`atl${uid}`} x1="10%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor={atlantic[2]} />
          <stop offset="24%" stopColor={atlantic[1]} />
          <stop offset="70%" stopColor={atlantic[0]} />
          <stop offset="100%" stopColor={shade(atlantic[0], -0.6)} />
        </linearGradient>
        <linearGradient id={`med${uid}`} x1="40%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={mediterranean[2]} />
          <stop offset="26%" stopColor={mediterranean[1]} />
          <stop offset="78%" stopColor={mediterranean[0]} />
          <stop offset="100%" stopColor={shade(mediterranean[0], -0.65)} />
        </linearGradient>
        <linearGradient id={`ray${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#EAFBFE" stopOpacity={0.3} />
          <stop offset="45%" stopColor="#CFF3F6" stopOpacity={0.1} />
          <stop offset="100%" stopColor="#CFF3F6" stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* Atlantic: full frame, then the Mediterranean is drawn over its right half */}
      <path d={atl} fill={`url(#atl${uid})`} />
      <g opacity={0.9}>
        {[150, 268, 386].map((x, i) => (
          <path
            key={i}
            d={`M ${x - 46} -80 L ${x + 46} -80 L ${x + 250 + i * 44} 1240 L ${x + 60 + i * 30} 1240 Z`}
            fill={`url(#ray${uid})`}
            opacity={0.55 - i * 0.12}
            filter="url(#soft)"
          />
        ))}
        {caustics.map((c, i) => (
          <path
            key={i}
            d={`M -80 ${c.y + Math.sin(frame / 90 + c.ph) * c.amp} C 200 ${c.y - 44 + Math.sin(frame / 70 + c.ph) * c.amp}, 380 ${c.y + 54}, 620 ${c.y + Math.sin(frame / 110 + c.ph) * c.amp}`}
            stroke="#DFF8FA"
            strokeWidth={c.w}
            fill="none"
            opacity={c.o}
            filter="url(#paintFine)"
          />
        ))}
      </g>

      <path d={med} fill={`url(#med${uid})`} />
      <g opacity={0.6}>
        {Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            d={`M 600 ${280 + i * 165 + Math.sin(frame / 140 + i) * 16} C 780 ${260 + i * 165}, 920 ${320 + i * 165}, 1140 ${282 + i * 165}`}
            stroke="#6FA8D0"
            strokeWidth={3}
            fill="none"
            opacity={0.1}
          />
        ))}
      </g>

      {/* the front: a wide band of mixed water, brightest where the two meet */}
      <path d={front} stroke="#8FE0E6" strokeWidth={96} fill="none" opacity={0.12} filter="url(#soft)" />
      <path d={front} stroke="#CFF3F6" strokeWidth={30} fill="none" opacity={0.16} filter="url(#paintSoft)" />
      <path d={front} stroke="#EAFBFE" strokeWidth={7} fill="none" opacity={0.24} filter="url(#paintFine)" />
      <path d={front} stroke="#FFFFFF" strokeWidth={1.6} fill="none" opacity={0.2} />
    </g>
  );
};

/** A fish: ribbon body along a beating spine, graded back-to-belly, with fins. */
export const Fish: React.FC<{
  x: number;
  y: number;
  len: number;
  phase: number;
  flip?: boolean;
  body: [string, string];
  fin?: string;
  opacity?: number;
  detail?: number;
}> = ({ x, y, len, phase, flip = false, body, fin = '#B9CBD6', opacity = 1, detail = 1 }) => {
  const uid = useId().replace(/[:]/g, '');
  const h = len * 0.26;
  const amp = h * 0.42;
  const spine: Pt[] = [];
  const widths: number[] = [];
  const n = 12;
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const wave = Math.sin(phase - t * 2.2) * amp * Math.pow(1 - t, 1.6);
    spine.push([-len * 0.5 + t * len, wave]);
    widths.push(h * (0.16 + 0.84 * Math.sin(Math.PI * Math.pow(t, 0.66))) * (0.94 + 0.06 * Math.sin(phase * 2)));
  }
  const bodyD = ribbon(spine, widths, 0.55);
  const tail: Pt = [-len * 0.5, Math.sin(phase - 2.4) * amp * 0.9];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} opacity={opacity}>
      <defs>
        <linearGradient id={`fb${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={shade(body[0], -0.34)} />
          <stop offset="34%" stopColor={body[0]} />
          <stop offset="68%" stopColor={body[1]} />
          <stop offset="100%" stopColor={shade(body[1], 0.34)} />
        </linearGradient>
        <linearGradient id={`ff${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={fin} stopOpacity={0.18} />
          <stop offset="100%" stopColor={fin} stopOpacity={0.7} />
        </linearGradient>
      </defs>
      <path
        d={`M ${tail[0] + len * 0.04} ${tail[1]} C ${tail[0] - len * 0.1} ${tail[1] - h * 0.7}, ${tail[0] - len * 0.17} ${tail[1] - h * 0.36}, ${tail[0] - len * 0.15} ${tail[1]} C ${tail[0] - len * 0.17} ${tail[1] + h * 0.36}, ${tail[0] - len * 0.1} ${tail[1] + h * 0.7}, ${tail[0] + len * 0.04} ${tail[1]} Z`}
        fill={`url(#ff${uid})`}
      />
      <path d={`M ${len * 0.08} ${h * 0.3} C ${len * 0.03} ${h * 0.9}, ${-len * 0.06} ${h * 0.86}, ${-len * 0.03} ${h * 0.32} Z`} fill={`url(#ff${uid})`} />
      <path d={`M ${-len * 0.16} ${-h * 0.5} C ${len * 0.0} ${-h * 1.0}, ${len * 0.1} ${-h * 0.92}, ${len * 0.19} ${-h * 0.56} Z`} fill={`url(#ff${uid})`} opacity={0.7} />
      <path d={bodyD} fill={`url(#fb${uid})`} />
      <path d={bodyD} fill="none" stroke={shade(body[1], 0.45)} strokeWidth={Math.max(0.7, len * 0.012)} opacity={0.4} />
      {/* gill line and a shadow under the belly */}
      <path
        d={`M ${len * 0.2} ${-h * 0.34} C ${len * 0.13} ${-h * 0.1}, ${len * 0.13} ${h * 0.16}, ${len * 0.19} ${h * 0.34}`}
        stroke={shade(body[0], -0.4)}
        strokeWidth={Math.max(0.6, len * 0.009)}
        fill="none"
        opacity={0.45 * detail}
      />
      <path
        d={`M ${-len * 0.34} ${h * 0.2} C ${-len * 0.1} ${h * 0.36}, ${len * 0.1} ${h * 0.3}, ${len * 0.24} ${h * 0.12}`}
        stroke={shade(body[0], -0.5)}
        strokeWidth={Math.max(0.5, len * 0.014)}
        fill="none"
        opacity={0.3 * detail}
      />
      {detail > 0.5 ? (
        <g>
          <path
            d={spine.slice(2, 11).map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1] - h * 0.04}`).join(' ')}
            stroke="rgba(255,255,255,0.42)"
            strokeWidth={1.1}
            fill="none"
          />
          <path d={`M ${len * 0.24} ${-h * 0.34} C ${len * 0.2} ${-h * 0.05}, ${len * 0.2} ${h * 0.2}, ${len * 0.24} ${h * 0.34}`} stroke="rgba(20,30,40,0.4)" strokeWidth={1.4} fill="none" />
          <circle cx={len * 0.37} cy={-h * 0.2} r={Math.max(1.6, h * 0.15)} fill="#0A1218" />
          <circle cx={len * 0.37} cy={-h * 0.2} r={Math.max(0.7, h * 0.06)} fill="#F2FAFC" opacity={0.9} />
          <path d={ribbon(spine.slice(4, 10), widths.slice(4, 10).map((w) => w * 0.2), 0.4)} fill="#FFFFFF" opacity={0.1} transform={`translate(0 ${h * 0.1})`} />
        </g>
      ) : null}
    </g>
  );
};

/* ------------------------------------------------------------------------- */
/* Atmosphere                                                                 */
/* ------------------------------------------------------------------------- */

/** A cloud bank: stacked soft blobs with a lit top and a shaded belly. */
export const CloudBank: React.FC<{
  y: number;
  width?: number;
  height?: number;
  seed?: number;
  lit?: string;
  belly?: string;
  opacity?: number;
  count?: number;
  drift?: number;
}> = ({ y, width = 1080, height = 220, seed = 5, lit = '#C9D6E4', belly = '#5A6B80', opacity = 0.95, count = 7, drift = 0 }) => {
  const uid = useId().replace(/[:]/g, '');
  const puffs = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, (_, i) => ({
      x: (i / Math.max(1, count - 1)) * width * 1.3 - width * 0.15 + (rnd() - 0.5) * 110,
      y: y + (rnd() - 0.5) * height * 0.36,
      rx: width * (0.13 + rnd() * 0.16),
      ry: height * (0.42 + rnd() * 0.55),
      o: 0.62 + rnd() * 0.38,
      k: rnd(),
    }));
  }, [count, seed, width, height, y]);
  return (
    <g opacity={opacity} style={{ transform: `translateX(${drift}px)` }}>
      <defs>
        <linearGradient id={`cb${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={lit} />
          <stop offset="34%" stopColor={shade(lit, -0.18)} />
          <stop offset="72%" stopColor={shade(belly, 0.12)} />
          <stop offset="100%" stopColor={shade(belly, -0.24)} />
        </linearGradient>
        <linearGradient id={`cbt${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={shade(lit, 0.22)} stopOpacity={0.85} />
          <stop offset="100%" stopColor={lit} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* soft body pass */}
      <g filter="url(#paintSoft)" opacity={0.98}>
        {puffs.map((b, i) => (
          <path key={i} d={blob(b.x, b.y, b.rx, b.ry, i + seed, 0.22, 18)} fill={`url(#cb${uid})`} opacity={b.o} />
        ))}
      </g>
      {/* lit crown on the upper third of the deck */}
      <g filter="url(#paintSoft)" opacity={0.55}>
        {puffs.map((b, i) => (
          <ellipse key={i} cx={b.x} cy={b.y - b.ry * 0.42} rx={b.rx * 0.72} ry={b.ry * 0.3} fill={`url(#cbt${uid})`} />
        ))}
      </g>
    </g>
  );
};

/** Sand: layered dunes with wind ripples that follow the surface. */
export const Dunes: React.FC<{
  y: number;
  amp?: number;
  seed?: number;
  tint?: [string, string];
  ripples?: boolean;
  frame?: number;
}> = ({ y, amp = 90, seed = 3, tint = ['#1A1712', '#2A2318'], ripples = true, frame = 0 }) => {
  const uid = useId().replace(/[:]/g, '');
  const profile = useMemo(() => peakProfile({ seed, peaks: [
    { x: 120, h: amp * 0.7, w: 320 },
    { x: 620, h: amp, w: 380 },
    { x: 980, h: amp * 0.55, w: 260 },
  ], rough: 0.4 }), [seed, amp]);
  const surface = ridgePath(-60, 1140, y, profile, 16, 2400);
  const ripplesD = useMemo(() => {
    if (!ripples) return [] as string[];
    const out: string[] = [];
    const rnd = seeded(seed + 7);
    for (let i = 0; i < 22; i += 1) {
      const x = rnd() * 1080;
      const h = profile(x);
      const yy = y - h + 10 + rnd() * 26;
      out.push(`M ${x - 60} ${yy} C ${x - 20} ${yy - 7}, ${x + 20} ${yy - 3}, ${x + 64} ${yy - 10}`);
    }
    return out;
  }, [ripples, seed, profile, y]);
  return (
    <g>
      <defs>
        <linearGradient id={`dn${uid}`} x1="0%" y1="0%" x2="30%" y2="100%">
          <stop offset="0%" stopColor={tint[1]} />
          <stop offset="70%" stopColor={tint[0]} />
          <stop offset="100%" stopColor={shade(tint[0], -0.4)} />
        </linearGradient>
        <clipPath id={`dc${uid}`}>
          <path d={surface} />
        </clipPath>
      </defs>
      <path d={surface} fill={`url(#dn${uid})`} filter="url(#paint)" />
      <g clipPath={`url(#dc${uid})`} opacity={0.5}>
        {ripplesD.map((d, i) => (
          <path key={i} d={d} stroke={shade(tint[1], 0.3)} strokeWidth={1.5} fill="none" opacity={0.5} />
        ))}
      </g>
    </g>
  );
};

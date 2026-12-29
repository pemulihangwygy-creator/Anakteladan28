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
  const path = useMemo(() => ridgePath(from, to, base, profile, 12, closeTo), [from, to, base, profile, closeTo]);
  const snowCaps = useMemo(() => {
    if (snow <= 0) return [] as string[];
    const caps: string[] = [];
    const step = 10;
    let run: Pt[] = [];
    const flush = () => {
      if (run.length > 3) caps.push(ridgePath(run[0][0], run[run.length - 1][0], base, profile, step, 2600));
      run = [];
    };
    for (let x = from; x <= to; x += step) {
      const h = profile(x);
      const slope = (profile(x + 6) - profile(x - 6)) / 12;
      const isSnow = h > 150 * snow && Math.abs(slope) < 1.5 + 0.4 * snow;
      if (isSnow) run.push([x, 0]);
      else flush();
    }
    flush();
    return caps;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, base, profile, snow]);
  const gullies = useMemo(() => {
    const rnd = seeded(seed);
    const out: string[] = [];
    for (let i = 0; i < 14 * detail; i += 1) {
      const x = from + rnd() * (to - from);
      const h = profile(x);
      const len = 40 + rnd() * 130;
      out.push(`M ${x} ${base - h + 6} C ${x + (rnd() - 0.5) * 30} ${base - h + len * 0.5}, ${x + (rnd() - 0.5) * 40} ${base - h + len * 0.8}, ${x + (rnd() - 0.5) * 26} ${base - h + len}`);
    }
    return out;
  }, [from, to, base, profile, seed, detail]);

  return (
    <g>
      <defs>
        <linearGradient id={`rk${uid}`} x1="0%" y1="0%" x2="18%" y2="100%">
          <stop offset="0%" stopColor={rock[2]} />
          <stop offset="28%" stopColor={rock[1]} />
          <stop offset="66%" stopColor={rock[0]} />
          <stop offset="100%" stopColor={shade(rock[0], -0.35)} />
        </linearGradient>
        <linearGradient id={`hz${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="35%" stopColor={haze} stopOpacity={hazeAmount * 0.15} />
          <stop offset="100%" stopColor={haze} stopOpacity={hazeAmount} />
        </linearGradient>
        <clipPath id={`cm${uid}`}>
          <path d={path} />
        </clipPath>
      </defs>
      <path d={path} fill={`url(#rk${uid})`} filter="url(#paint)" />
      <g clipPath={`url(#cm${uid})`}>
        {gullies.map((g, i) => (
          <path key={i} d={g} stroke="rgba(10,12,16,0.35)" strokeWidth={1.6} fill="none" opacity={0.7} />
        ))}
        {snowCaps.map((c, i) => (
          <path key={i} d={c} fill="#EAF1F7" opacity={0.9} filter="url(#paintFine)" />
        ))}
        <rect x={from} y={0} width={to - from} height={base + 200} fill={`url(#hz${uid})`} />
      </g>
    </g>
  );
};

/** Multi-branch conifer cluster: each tree is a stack of drooping bough fronds. */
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
    return Array.from({ length: count }, () => {
      const h = height * (0.55 + rnd() * 0.75);
      return {
        x: rnd() * spread,
        h,
        lean: (rnd() - 0.5) * 0.16,
        w: h * (0.26 + rnd() * 0.12),
        tiers: 4 + Math.floor(rnd() * 3),
      };
    });
  }, [count, seed, spread, height]);
  return (
    <g opacity={opacity} filter="url(#paintFine)">
      {trees.map((t, i) => {
        const top: Pt = [t.x + t.lean * t.h, y - t.h];
        const tiers = Array.from({ length: t.tiers }, (_, k) => {
          const f = k / t.tiers;
          const yy = top[1] + t.h * (0.16 + f * 0.78);
          const w = t.w * (0.34 + f * 1.05);
          return `M ${t.x + t.lean * t.h * (1 - f)} ${yy - t.h * 0.16} C ${t.x - w * 0.5} ${yy - t.h * 0.02}, ${t.x - w} ${yy + t.h * 0.06}, ${t.x - w * 1.05} ${yy + t.h * 0.1} C ${t.x - w * 0.4} ${yy + t.h * 0.02}, ${t.x - w * 0.2} ${yy + t.h * 0.04}, ${t.x + t.lean * t.h * (1 - f)} ${yy + t.h * 0.16} C ${t.x + w * 0.2} ${yy + t.h * 0.04}, ${t.x + w * 0.4} ${yy + t.h * 0.02}, ${t.x + w * 1.05} ${yy + t.h * 0.1} C ${t.x + w} ${yy + t.h * 0.06}, ${t.x + w * 0.5} ${yy - t.h * 0.02}, ${t.x + t.lean * t.h * (1 - f)} ${yy - t.h * 0.16} Z`;
        });
        return (
          <g key={i}>
            <path d={`M ${t.x} ${y} L ${top[0]} ${top[1]}`} stroke={shade(color, 0.12)} strokeWidth={Math.max(1, t.h * 0.022)} />
            {tiers.map((d, k) => (
              <path key={k} d={d} fill={k < 2 ? shade(color, 0.1) : color} />
            ))}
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
  return `${curve(top)} L ${to} ${bottom[bottom.length - 1][1]} ${curve(bottom.slice().reverse()).replace(/^M[^C]*/, 'L ')} Z`;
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
  const divide = useMemo(() => {
    const pts: Pt[] = [];
    for (let y = -40; y <= height + 40; y += 30) {
      const wob = Math.sin(y * 0.012 + frame / 90) * 16 + Math.sin(y * 0.031 - frame / 60) * 7;
      pts.push([boundary(y) + wob, y]);
    }
    return curve(pts);
  }, [boundary, frame, height]);

  return (
    <g>
      <defs>
        <linearGradient id={`atl${uid}`} x1="0%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor={atlantic[2]} />
          <stop offset="42%" stopColor={atlantic[1]} />
          <stop offset="100%" stopColor={atlantic[0]} />
        </linearGradient>
        <linearGradient id={`med${uid}`} x1="0%" y1="0%" x2="100%" y2="80%">
          <stop offset="0%" stopColor={mediterranean[2]} />
          <stop offset="46%" stopColor={mediterranean[1]} />
          <stop offset="100%" stopColor={mediterranean[0]} />
        </linearGradient>
        <clipPath id={`atlClip${uid}`}>
          <path d={`${divide} L ${-200} ${height + 80} L ${-200} ${-80} Z`} />
        </clipPath>
        <clipPath id={`medClip${uid}`}>
          <path d={`${divide} L ${width + 200} ${-80} L ${width + 200} ${height + 80} Z`} />
        </clipPath>
      </defs>
      <rect width={width} height={height} fill={`url(#atl${uid})`} />
      <rect width={width} height={height} fill={`url(#med${uid})`} />
      {/* caustics, one set per mass so the two waters read differently */}
      <g clipPath={`url(#atlClip${uid})`} opacity={0.5} filter="url(#paintFine)">
        {Array.from({ length: 26 }, (_, i) => {
          const y = 120 + i * 62 + Math.sin(frame / 40 + i) * 14;
          return (
            <path
              key={i}
              d={`M ${-60} ${y} C 180 ${y - 26}, 320 ${y + 30}, 560 ${y - 6} C 760 ${y - 34}, 900 ${y + 18}, 1080 ${y - 12}`}
              stroke="#DFF6FA"
              strokeWidth={2.4}
              fill="none"
              opacity={0.16 + 0.14 * Math.sin(i * 1.7 + frame / 70)}
            />
          );
        })}
      </g>
      <g clipPath={`url(#medClip${uid})`} opacity={0.36}>
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={`M 560 ${260 + i * 130 + Math.sin(frame / 90 + i) * 18} C 760 ${240 + i * 130}, 900 ${300 + i * 130}, 1120 ${280 + i * 130}`}
            stroke="#7FB6D8"
            strokeWidth={2}
            fill="none"
            opacity={0.1}
          />
        ))}
      </g>
      {/* the front itself: a soft luminous refraction band */}
      <path d={divide} stroke="#DCF3F8" strokeWidth={26} fill="none" opacity={0.1} filter="url(#soft)" />
      <path d={divide} stroke="#BFE9F2" strokeWidth={5} fill="none" opacity={0.24} filter="url(#paintFine)" />
      <path d={divide} stroke="#EAFBFE" strokeWidth={1.6} fill="none" opacity={0.4} />
    </g>
  );
};

/**
 * A fish as a spine-driven body: the outline is a ribbon along a curved spine,
 * so tail beat, body roll and fin flutter all come from the same curve.
 */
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
  const h = len * 0.24;
  const amp = h * 0.34;
  const spine: Pt[] = [];
  const widths: number[] = [];
  const n = 10;
  for (let i = 0; i <= n; i += 1) {
    const t = i / n; // 0 tail → 1 head
    const wave = Math.sin(phase - t * 2.4) * amp * Math.pow(1 - t, 1.5);
    spine.push([-len * 0.5 + t * len, wave]);
    widths.push(h * (0.22 + 0.78 * Math.sin(Math.PI * Math.pow(t, 0.72))) * (0.9 + 0.1 * Math.sin(phase)));
  }
  const bodyD = ribbon(spine, widths, 0.7);
  const tail: Pt = [-len * 0.52, Math.sin(phase - 2.6) * amp * 0.9];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} opacity={opacity}>
      {/* caudal fin */}
      <path
        d={`M ${tail[0] + len * 0.03} ${tail[1]} C ${tail[0] - len * 0.1} ${tail[1] - h * 0.55}, ${tail[0] - len * 0.16} ${tail[1] - h * 0.3}, ${tail[0] - len * 0.14} ${tail[1]} C ${tail[0] - len * 0.16} ${tail[1] + h * 0.3}, ${tail[0] - len * 0.1} ${tail[1] + h * 0.55}, ${tail[0] + len * 0.03} ${tail[1]} Z`}
        fill={fin}
        opacity={0.9}
      />
      {/* pectoral fin */}
      <path
        d={`M ${len * 0.06} ${h * 0.28} C ${len * 0.02} ${h * 0.82}, ${-len * 0.05} ${h * 0.7}, ${-len * 0.03} ${h * 0.3} Z`}
        fill={fin}
        opacity={0.75}
      />
      <path d={bodyD} fill={body[0]} />
      {detail > 0.5 ? (
        <g>
          <path
            d={ribbon(spine.slice(2, 9), widths.slice(2, 9).map((w) => w * 0.42), 0.4)}
            fill={body[1]}
            opacity={0.55}
            transform={`translate(0 ${-h * 0.18})`}
          />
          <path
            d={spine.slice(3, 9).map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ')}
            stroke="rgba(255,255,255,0.5)"
            strokeWidth={1.2}
            fill="none"
          />
          {/* dorsal */}
          <path
            d={`M ${-len * 0.14} ${-h * 0.55} C ${len * 0.02} ${-h * 1.05}, ${len * 0.12} ${-h * 0.95}, ${len * 0.2} ${-h * 0.6} Z`}
            fill={fin}
            opacity={0.5}
          />
          <circle cx={len * 0.38} cy={-h * 0.16} r={Math.max(1.6, h * 0.13)} fill="#0A1218" />
          <circle cx={len * 0.38} cy={-h * 0.16} r={Math.max(0.8, h * 0.06)} fill="#EFF7FA" opacity={0.8} />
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
  const blobs = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, (_, i) => ({
      x: (i / (count - 1)) * width * 1.2 - width * 0.1 + (rnd() - 0.5) * 90,
      y: y + (rnd() - 0.5) * height * 0.3,
      rx: width * (0.12 + rnd() * 0.14),
      ry: height * (0.4 + rnd() * 0.5),
      o: 0.7 + rnd() * 0.3,
    }));
  }, [count, seed, width, height, y]);
  return (
    <g opacity={opacity} filter="url(#paintSoft)" style={{ transform: `translateX(${drift}px)` }}>
      <defs>
        <linearGradient id={`cb${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={lit} />
          <stop offset="48%" stopColor={shade(lit, -0.28)} />
          <stop offset="100%" stopColor={belly} />
        </linearGradient>
      </defs>
      {blobs.map((b, i) => (
        <path key={i} d={blob(b.x, b.y, b.rx, b.ry, i + seed, 0.14, 16)} fill={`url(#cb${uid})`} opacity={b.o} />
      ))}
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

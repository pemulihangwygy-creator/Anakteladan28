import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { CaptionScrim, Captions, Vignette, wordAt } from '../stage/chrome';
import { Chip, Header, Leader, Parchment, ParchmentInk, Plate, T } from '../stage/plate';
import { Dust } from '../stage/atmosphere';
import { curve, ribbon, type Pt } from '../stage/art/ink';
import { SANS } from '../fonts';
import { clamp01, mix, seeded, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 03 — iron is not born here.
 *
 * Three beats on one plate: the onion-shell cutaway of a massive star, the
 * collapse that flings those shells outward, and iron arriving at the top of an
 * atmosphere. Every shell boundary, filament and ablation trail is drawn.
 */

const CX = 540;
const CY = 872;
const R = 262;

const SHELLS = [
  { key: 'H', f: 1.0, fill: '#7A3B2C', ink: '#E8A98C' },
  { key: 'He', f: 0.8, fill: '#9A5228', ink: '#F0C08A' },
  { key: 'C', f: 0.62, fill: '#6E6A5C', ink: '#D8D2BE' },
  { key: 'O', f: 0.46, fill: '#39627E', ink: '#A8CCE2' },
  { key: 'Si', f: 0.31, fill: '#5B5570', ink: '#C6BFD8' },
  { key: 'Fe', f: 0.17, fill: '#C3CBD4', ink: '#F2F6FA' },
];

const WEDGE = { from: 16, to: 128 };

const wedgePath = () => {
  const a0 = (WEDGE.from * Math.PI) / 180;
  const a1 = (WEDGE.to * Math.PI) / 180;
  const x0 = CX + Math.cos(a0) * R;
  const y0 = CY + Math.sin(a0) * R;
  const x1 = CX + Math.cos(a1) * R;
  const y1 = CY + Math.sin(a1) * R;
  return `M ${CX} ${CY} L ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1} Z`;
};

const limb = { cx: 540, cy: 2520, r: 1340 };

const Meteor: React.FC<{
  from: Pt;
  to: Pt;
  lift: number;
  p: number;
  len: number;
  seed: number;
  opacity: number;
}> = ({ from, to, lift, p, len, seed, opacity }) => {
  const rnd = useMemo(() => seeded(seed), [seed]);
  const at = (q: number): Pt => {
    const c: Pt = [mix(from[0], to[0], 0.5) + lift, mix(from[1], to[1], 0.5)];
    return [
      (1 - q) * (1 - q) * from[0] + 2 * (1 - q) * q * c[0] + q * q * to[0],
      (1 - q) * (1 - q) * from[1] + 2 * (1 - q) * q * c[1] + q * q * to[1],
    ];
  };
  const steps = 14;
  const spine: Pt[] = Array.from({ length: steps }, (_, i) => at(Math.max(0, p - len * (1 - i / (steps - 1)))));
  const widths = spine.map((_, i) => 0.5 + 5.2 * (i / (steps - 1)) ** 1.6);
  const head = spine[spine.length - 1];
  const embers = Array.from({ length: 6 }, () => ({
    x: head[0] - (10 + rnd() * 90),
    y: head[1] - (4 + rnd() * 40),
    r: 0.8 + rnd() * 1.6,
    o: 0.35 + rnd() * 0.45,
  }));
  return (
    <g opacity={opacity}>
      <path d={ribbon(spine, widths.map((w) => w * 2.6), 0.5)} fill="#F2A25C" opacity={0.14} filter="url(#soft)" />
      <path d={ribbon(spine, widths, 0.5)} fill="#FFD9A6" opacity={0.5} />
      <path d={ribbon(spine.slice(-5).map(([x, y]): Pt => [x, y]), [0.6, 1.2, 2, 3, 4.2], 0.5)} fill="#FFF6E6" opacity={0.9} />
      {embers.map((e, i) => (
        <circle key={i} cx={e.x} cy={e.y} r={e.r} fill="#FFC98D" opacity={e.o} />
      ))}
      <circle cx={head[0]} cy={head[1]} r={8} fill="#FFFFFF" opacity={0.96} />
      <circle cx={head[0]} cy={head[1]} r={13} fill="#FFE9CC" opacity={0.5} />
      <circle cx={head[0]} cy={head[1]} r={26} fill="#FFB067" opacity={0.26} filter="url(#soft)" />
    </g>
  );
};

export const Y3: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();

  const t1957 = wordAt('y3', 'sembilan', lead, vo);
  const tStar = wordAt('y3', 'ditempa', lead, vo);
  const tBlast = wordAt('y3', 'meledak', lead, vo);
  const tEntry = wordAt('y3', 'jatuh', lead, vo);

  const open = smooth(clamp01((frame - tStar + 20) / 48));
  const blast = smooth(clamp01((frame - tBlast) / 26));
  const entry = smooth(clamp01((frame - tEntry) / 40));
  const starFade = 1 - 0.92 * entry;

  // plasma convection inside the photosphere
  const plasma = useMemo(() => {
    const rnd = seeded(7);
    return Array.from({ length: 9 }, (_, i) => ({
      y: -1 + (i / 8) * 2,
      amp: 12 + rnd() * 22,
      ph: rnd() * 6.28,
      o: 0.05 + rnd() * 0.07,
    }));
  }, []);

  // photospheric granulation: hot cells with dark intergranular lanes
  const cells = useMemo(() => {
    const rnd = seeded(53);
    return Array.from({ length: 150 }, () => {
      const ang = rnd() * Math.PI * 2;
      const rad = Math.sqrt(rnd()) * R * 0.92;
      const hot = rnd() > 0.42;
      return {
        x: Math.cos(ang) * rad,
        y: Math.sin(ang) * rad,
        rx: 7 + rnd() * 24,
        ry: 6 + rnd() * 18,
        hot,
        o: 0.05 + rnd() * 0.12,
      };
    });
  }, []);

  // ejecta: filaments flung outward once the core collapses
  const filaments = useMemo(() => {
    const rnd = seeded(29);
    return Array.from({ length: 34 }, () => {
      const ang = rnd() * Math.PI * 2;
      const reach = 0.5 + rnd() * 1.5;
      const wob = 0.18 + rnd() * 0.3;
      return { ang, reach, wob, w: 0.8 + rnd() * 1.8, o: 0.2 + rnd() * 0.5 };
    });
  }, []);

  const shock = blast > 0 ? [0, 0.22, 0.46].map((d) => clamp01((blast - d) / (1 - d))) : [];

  return (
    <AbsoluteFill>
      <Plate seed={3} tint="#0A0F16" />

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="starSkin" cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#F2B26A" />
            <stop offset="34%" stopColor="#D2763A" />
            <stop offset="70%" stopColor="#8E3F22" />
            <stop offset="100%" stopColor="#3A1810" />
          </radialGradient>
          <radialGradient id="corePulse" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
            <stop offset="45%" stopColor="#F6D9B0" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#F09A54" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="limbSea" cx="50%" cy="0%" r="90%">
            <stop offset="0%" stopColor="#143A52" />
            <stop offset="26%" stopColor="#0B1A2B" />
            <stop offset="100%" stopColor="#050A12" />
          </radialGradient>
          <linearGradient id="atmo" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7FD4E8" stopOpacity={0} />
            <stop offset="46%" stopColor="#6FC8E0" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#2F7E91" stopOpacity={0} />
          </linearGradient>
          <clipPath id="starClip">
            <circle cx={CX} cy={CY} r={R} />
          </clipPath>
          <clipPath id="wedgeClip">
            <path d={wedgePath()} />
          </clipPath>
        </defs>

        {/* --- earth limb, rises for the entry beat --------------------- */}
        <g opacity={entry}>
          <circle cx={limb.cx} cy={limb.cy} r={limb.r} fill="url(#limbSea)" />
          <circle cx={limb.cx} cy={limb.cy} r={limb.r + 30} fill="none" stroke="#2F7E91" strokeWidth={120} opacity={0.14} filter="url(#soft)" />
          <circle cx={limb.cx} cy={limb.cy} r={limb.r + 10} fill="none" stroke="#5FB8CE" strokeWidth={62} opacity={0.24} filter="url(#soft)" />
          <circle cx={limb.cx} cy={limb.cy} r={limb.r + 2} fill="none" stroke="#9BE2F0" strokeWidth={22} opacity={0.32} />
          <circle cx={limb.cx} cy={limb.cy} r={limb.r} fill="none" stroke="#D8F6FC" strokeWidth={2.6} opacity={0.7} />
          <circle cx={limb.cx} cy={limb.cy} r={limb.r - 8} fill="none" stroke="#0A1A24" strokeWidth={22} opacity={0.45} />
          {/* re-entry glow pooling just above the limb */}
          {[0, 1, 2].map((i) => (
            <ellipse
              key={i}
              cx={520 + Math.sin(frame / 40 + i) * 40 + i * 24}
              cy={1168 + i * 10}
              rx={120 + i * 40}
              ry={16 + i * 6}
              fill="#7FD4E8"
              opacity={0.05 * entry}
              filter="url(#soft)"
            />
          ))}
          {[
            { from: [960, -120] as Pt, to: [520, 1190] as Pt, lift: -150, delay: 0.0, len: 0.16 },
            { from: [1080, 40] as Pt, to: [640, 1200] as Pt, lift: -90, delay: 0.22, len: 0.13 },
            { from: [300, -180] as Pt, to: [430, 1180] as Pt, lift: 130, delay: 0.42, len: 0.18 },
          ].map((m, i) => (
            <Meteor
              key={i}
              from={m.from}
              to={m.to}
              lift={m.lift}
              p={clamp01((entry * 1.15 - m.delay) * 1.25)}
              len={m.len}
              seed={11 + i * 7}
              opacity={entry * 0.95}
            />
          ))}
        </g>

        {/* --- the star ------------------------------------------------- */}
        <g opacity={starFade}>
          <circle cx={CX} cy={CY} r={R + 26} fill="#F09A54" opacity={0.06 + 0.05 * Math.sin(frame / 34)} filter="url(#soft)" />
          <circle cx={CX} cy={CY} r={R} fill="url(#starSkin)" />

          <g clipPath="url(#starClip)">
            {cells.map((c, i) => (
              <ellipse
                key={`g${i}`}
                cx={CX + c.x}
                cy={CY + c.y}
                rx={c.rx}
                ry={c.ry}
                fill={c.hot ? '#FFD9A6' : '#8E3F22'}
                opacity={c.o}
              />
            ))}
            {plasma.map((p, i) => (
              <path
                key={i}
                d={curve(
                  Array.from({ length: 7 }, (_, k): Pt => {
                    const x = -R + (k / 6) * R * 2;
                    const y = p.y * R * 0.86 + Math.sin(frame / 46 + p.ph + k * 0.7) * p.amp;
                    return [CX + x, CY + y];
                  }),
                  false,
                )}
                stroke={i % 2 ? '#FFD9A6' : '#7A2C16'}
                strokeWidth={16 + i * 2}
                fill="none"
                opacity={p.o}
              />
            ))}
            {/* limb darkening */}
            <circle cx={CX} cy={CY} r={R} fill="none" stroke="#2A1008" strokeWidth={54} opacity={0.35} />
            <circle cx={CX} cy={CY} r={R} fill="none" stroke="#180803" strokeWidth={18} opacity={0.55} />
          </g>

          {/* --- onion-shell cutaway ------------------------------------- */}
          <g opacity={open}>
            <g clipPath="url(#wedgeClip)">
              <path d={wedgePath()} fill="#1A0D08" />
              {SHELLS.map((s, i) => (
                <circle key={s.key} cx={CX} cy={CY} r={R * s.f} fill={s.fill} opacity={i === SHELLS.length - 1 ? 0.94 : 0.86} />
              ))}
              {SHELLS.map((s, i) => (
                <circle
                  key={`e${s.key}`}
                  cx={CX}
                  cy={CY}
                  r={R * s.f}
                  fill="none"
                  stroke="rgba(12,16,20,0.55)"
                  strokeWidth={1.6}
                />
              ))}
              {/* the iron core, seen on the cut face only */}
              <circle cx={CX} cy={CY} r={R * 0.17} fill="#DCE3EA" />
              <circle cx={CX} cy={CY} r={R * 0.17} fill="none" stroke="#F6F9FC" strokeWidth={1.6} opacity={0.8} />
              {/* fusion front shimmer across the shells */}
              <circle
                cx={CX}
                cy={CY}
                r={R * (0.31 + 0.06 * Math.sin(frame / 40))}
                fill="none"
                stroke="#F6D9B0"
                strokeWidth={2.2}
                opacity={0.4}
              />
            </g>
            {/* crisp cut edges */}
            <path d={wedgePath()} fill="none" stroke="rgba(236,239,242,0.34)" strokeWidth={1.6} />
            <line
              x1={CX}
              y1={CY}
              x2={CX + Math.cos((WEDGE.from * Math.PI) / 180) * R}
              y2={CY + Math.sin((WEDGE.from * Math.PI) / 180) * R}
              stroke="rgba(236,239,242,0.34)"
              strokeWidth={1.6}
            />
            <circle cx={CX} cy={CY} r={R * 0.2 + 4 * Math.sin(frame / 12)} fill="url(#corePulse)" opacity={0.5} />
          </g>

          {/* shell legend, keyed to the cut face */}
          <g opacity={open}>
            <text x={68} y={604} fill={T.slate} fontFamily={SANS} fontSize={12.5} letterSpacing={2.8}>
              LAPISAN FUSI · r/R
            </text>
            {SHELLS.map((sh, i) => (
              <g key={sh.key} opacity={smooth(clamp01((frame - tStar + 10 - i * 5) / 20))}>
                <rect x={68} y={622 + i * 34} width={13} height={13} rx={2} fill={sh.fill} stroke="rgba(236,239,242,0.3)" />
                <text x={92} y={633 + i * 34} fill={T.ink} fontFamily={SANS} fontSize={14} letterSpacing={1.6}>
                  {sh.key}
                </text>
                <text x={136} y={633 + i * 34} fill={T.slate} fontFamily={SANS} fontSize={12.5} letterSpacing={1.2}>
                  {(sh.f).toFixed(2)}
                </text>
              </g>
            ))}
            <line x1={68} y1={580} x2={214} y2={580} stroke="rgba(236,239,242,0.22)" />
          </g>
          <Leader
            at={[CX - R * 0.72, CY + R * 0.36]}
            dx={-118}
            dy={86}
            label="Inti besi"
            sub="Fe · T ≈ 10⁹ K"
            at_frame={tStar + 26}
            side="left"
          />
          <Leader
            at={[CX + R * 0.62, CY + R * 0.58]}
            dx={64}
            dy={-152}
            label="Cangkang fusi"
            sub="H → He → C → O → Si → Fe"
            at_frame={tStar + 34}
          />

          {/* --- collapse: shock rings and turbulent ejecta ----------------- */}
          {blast > 0 ? (
            <g>
              {shock.map((s, i) =>
                s > 0 && s < 1 ? (
                  <circle
                    key={i}
                    cx={CX}
                    cy={CY}
                    r={R * (1 + s * 2.6)}
                    fill="none"
                    stroke={i === 0 ? '#FFE6C0' : '#F2A25C'}
                    strokeWidth={i === 0 ? 3 : 1.6}
                    opacity={(1 - s) * 0.75}
                  />
                ) : null,
              )}
              <g opacity={blast}>
                {filaments.map((f, i) => {
                  const len = R * (0.6 + f.reach * (0.4 + blast * 0.9));
                  const pts: Pt[] = Array.from({ length: 8 }, (_, k) => {
                    const t = k / 7;
                    const a = f.ang + Math.sin(t * 4 + frame / 30 + i) * f.wob * t;
                    const r = R * 0.3 + len * t;
                    return [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
                  });
                  return (
                    <path
                      key={i}
                      d={curve(pts, false)}
                      stroke={i % 3 === 0 ? '#FFD9A6' : '#E07B3C'}
                      strokeWidth={f.w * 2.4}
                      strokeLinecap="round"
                      fill="none"
                      opacity={f.o * (1 - entry) * blast}
                    />
                  );
                })}
                <circle cx={CX} cy={CY} r={R * 0.34} fill="#FFE9CC" opacity={0.16 * (1 - blast)} filter="url(#soft)" />
              </g>
            </g>
          ) : null}

          {/* --- archival telemetry ------------------------------------- */}
          <Parchment x={72} y={1152} w={404} h={132} at={t1957 + 16} skew={-0.6}>
            <ParchmentInk y={30} text="B²FH · BURBIDGE, FOWLER, HOYLE" size={15} weight={700} tracking={1.2} />
            <ParchmentInk y={62} text="Nukleosintesis bintang" size={24} weight={700} serif />
            <ParchmentInk y={86} text="Physical Review · 1957 · Vol. 106" size={13} tone="#4A4438" />
            <ParchmentInk y={110} text="Fe tidak lahir di kerak bumi" size={13.5} tone="#6B4A2A" />
          </Parchment>
        </g>

        <Chip x={1012} y={612} label="Iron · Fe 26" value="56" at={tStar + 20} align="right" />
        <Chip x={1012} y={688} label="Core temperature" value="≈ 10⁹ K" at={tStar + 10} align="right" />
        <Dust count={26} seed={13} width={1080} height={1600} size={2} tint="#FFD9AE" speed={0.4} top={80} opacity={0.24} />
      </svg>

      <Header
        eyebrow="02 • Astrofisika • Surah Al-Hadid"
        hero="1957"
        sub="B²FH · NUKLEOSINTESIS BINTANG"
        at={t1957}
        size={104}
        tone={frame > tStar ? T.amberHot : T.ink}
      />

      <CaptionScrim />
      <Vignette strength={0.44} />
      <Captions narration="y3" lead={lead} voFrames={vo} />
    </AbsoluteFill>
  );
};

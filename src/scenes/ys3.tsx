import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust } from '../stage/atmosphere';
import { Stars } from '../stage/scenery';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { arc, clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

const CY = 470;

/**
 * Shot 03 — a massive star dies, and the iron it forged falls.
 * The star is built from light only: a darkened limb, crawling granulation,
 * prominence loops that arc off the edge, and one slow shock front. Then the
 * frame fills with long, curved ember tracks heading for the planet below.
 */
export const Y3: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: 30, py: -190, zoom: 1.24, rot: -1.1 },
    { at: D * 0.32, px: 0, py: -70, zoom: 1.05, rot: -0.2 },
    { at: D * 0.64, px: -8, py: 40, zoom: 0.97, rot: 0.35 },
    { at: D, px: 14, py: 380, zoom: 1.08, rot: 0.8 },
  ]);
  const cam = drift(base, frame, 2.6, 4);

  const swell = smooth(clamp01(frame / (D * 0.6)));
  const flare = smooth(clamp01((frame - D * 0.12) / (D * 0.3)));
  const ringP = clamp01((frame - D * 0.2) / (D * 0.72));

  // granulation cells: many small, uneven, slowly crawling
  const cells = Array.from({ length: 54 }, (_, i) => {
    const a = i * 2.399;
    const rad = Math.sqrt(i / 54);
    const wob = Math.sin(frame / 70 + i) * 0.02;
    return {
      x: 540 + Math.cos(a) * rad * 250 * (1 + wob),
      y: CY + Math.sin(a) * rad * 200 * (1 + wob),
      rx: 14 + ((i * 13) % 34),
      ry: 8 + ((i * 7) % 20),
      o: 0.05 + ((i * 11) % 9) * 0.012,
    };
  });

  // prominences: loops that leave and return to the limb
  const prom = Array.from({ length: 7 }, (_, i) => {
    const a = -2.4 + i * 0.62 + Math.sin(frame / 180 + i) * 0.03;
    const r = 214;
    const x0 = 540 + Math.cos(a) * r;
    const y0 = CY + Math.sin(a) * r * 0.86;
    const ctl = r + 74 + Math.sin(frame / 60 + i * 1.7) * 22;
    const x1 = 540 + Math.cos(a + 0.26) * r;
    const y1 = CY + Math.sin(a + 0.26) * r * 0.86;
    return {
      d: `M ${x0} ${y0} Q ${540 + Math.cos(a + 0.13) * ctl} ${CY + Math.sin(a + 0.13) * ctl * 0.86} ${x1} ${y1}`,
      o: 0.18 + ((i * 7) % 5) * 0.03,
    };
  });

  const embers = Array.from({ length: 42 }, (_, i) => {
    const seed = i * 1.71;
    // stagger the whole fall so the sky is never without iron in it
    const dur = D * 1.15;
    const start = -(i * 47) % Math.floor(dur);
    const p = clamp01(((frame - start) % dur) / dur);
    const a: [number, number] = [520 + Math.sin(seed * 3.7) * 340, 380 + Math.cos(seed * 2.9) * 210];
    const b: [number, number] = [120 + ((i * 197) % 900), 1980 + (i % 5) * 26];
    const lift = 300 + (i % 6) * 80;
    const trailPts = Array.from({ length: 5 }, (_, k) => arc(Math.max(0, p - 0.012 * (5 - k)), a, b, lift))
      .map((pt2) => `${pt2.x.toFixed(1)},${pt2.y.toFixed(1)}`)
      .join(' ');
    return { pos: arc(p, a, b, lift), trailPts, p, r: 1.4 + ((i * 7) % 5) * 0.8, hot: i % 4 === 0 };
  });

  return (
    <Stage cam={cam} background="#04060B">
      {/* ---- space -------------------------------------------------------- */}
      <Layer p={0.1} dof={5} style={{ inset: -60 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(75% 55% at 54% 24%, #3E2E4C 0%, #202442 30%, #0E1729 58%, #05080F 84%, #03050A 100%)',
          }}
        />
        <Plane>
          {Array.from({ length: 6 }, (_, i) => (
            <ellipse
              key={i}
              cx={120 + i * 180}
              cy={260 + (i % 3) * 250}
              rx={340 - i * 26}
              ry={118 + (i % 2) * 80}
              fill={i % 2 ? '#7A5478' : '#44548A'}
              opacity={0.08 + (i % 3) * 0.022}
              style={{ filter: 'blur(40px)' }}
              transform={`rotate(${-16 + i * 6} 540 460)`}
            />
          ))}
        </Plane>
        <Stars count={170} seed={5} from={-60} to={1300} twinkle={0.5} />
      </Layer>

      {/* ---- the star ----------------------------------------------------- */}
      <Layer p={0.45} dof={1.6}>
        {/* halo */}
        <div
          style={{
            position: 'absolute',
            left: 540 - 700,
            top: CY - 700,
            width: 1400,
            height: 1400,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255,235,205,0.34) 0%, rgba(255,196,130,0.22) 20%, rgba(226,120,56,0.12) 38%, rgba(110,44,24,0.05) 60%, rgba(0,0,0,0) 78%)',
            opacity: 0.7 + flare * 0.3,
            filter: 'blur(10px)',
            mixBlendMode: 'screen',
            transform: `scale(${0.98 + swell * 0.06})`,
          }}
        />
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          <defs>
            <radialGradient id="photosphere" cx="0.46" cy="0.42" r="0.62">
              <stop offset="0%" stopColor="#FFFDF4" stopOpacity="0.98" />
              <stop offset="34%" stopColor="#FFEDC6" stopOpacity="0.92" />
              <stop offset="62%" stopColor="#FFC46E" stopOpacity="0.72" />
              <stop offset="86%" stopColor="#E07A32" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#8C3814" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="limbdark" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#000000" stopOpacity="0" />
              <stop offset="46%" stopColor="#2A0E04" stopOpacity="0" />
              <stop offset="76%" stopColor="#3A1206" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#200802" stopOpacity="0.34" />
            </radialGradient>
            <clipPath id="disc3">
              <ellipse cx={540} cy={CY} rx={210} ry={178} />
            </clipPath>
          </defs>

          {/* photosphere: three nested soft gradients, no visible edge */}
          <ellipse cx={540} cy={CY} rx={330} ry={286} fill="#FFB86A" opacity={0.16} style={{ filter: 'blur(26px)' }} />
          <ellipse cx={540} cy={CY} rx={268} ry={230} fill="#FFD79A" opacity={0.3} style={{ filter: 'blur(18px)' }} />
          <ellipse cx={540} cy={CY} rx={224} ry={192} fill="url(#photosphere)" opacity={0.9} />
          <g clipPath="url(#disc3)">
            {cells.map((c, i) => (
              <ellipse key={i} cx={c.x} cy={c.y} rx={c.rx} ry={c.ry} fill={i % 3 === 0 ? '#FFF4D8' : '#FFBE6E'} opacity={c.o * 2.6} style={{ filter: 'blur(7px)' }} />
            ))}
            <ellipse cx={540} cy={CY} rx={214} ry={182} fill="url(#limbdark)" opacity={0.5} />
          </g>

          {/* prominence loops */}
          {prom.map((p, i) => (
            <path key={i} d={p.d} stroke="#FFB86E" strokeOpacity={p.o} strokeWidth={4 + (i % 3) * 2} fill="none" strokeLinecap="round" style={{ filter: 'blur(1.6px)' }} />
          ))}

          {/* corona: curved wisps, uneven, fading outward */}
          {Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2 + 0.2;
            const r0 = 250;
            const len = 60 + ((i * 37) % 110) + Math.sin(frame / 46 + i * 1.3) * 22;
            const x0 = 540 + Math.cos(a) * r0;
            const y0 = CY + Math.sin(a) * r0 * 0.86;
            const x1 = 540 + Math.cos(a + 0.1) * (r0 + len);
            const y1 = CY + Math.sin(a + 0.1) * (r0 + len) * 0.86;
            return (
              <path
                key={`w-${i}`}
                d={`M ${x0} ${y0} Q ${540 + Math.cos(a + 0.16) * (r0 + len * 0.6)} ${CY + Math.sin(a + 0.16) * (r0 + len * 0.6) * 0.86} ${x1} ${y1}`}
                stroke="#FFD9A8"
                strokeWidth={2 + (i % 4)}
                strokeOpacity={0.1 + (i % 5) * 0.02}
                fill="none"
                strokeLinecap="round"
                style={{ filter: 'blur(2px)' }}
              />
            );
          })}

          {/* shock front */}
          <ellipse
            cx={540}
            cy={CY}
            rx={300 + smooth(ringP) * 620}
            ry={256 + smooth(ringP) * 540}
            fill="none"
            stroke="#FFD2A0"
            strokeWidth={30}
            strokeOpacity={0.07 * (1 - ringP)}
            style={{ filter: 'blur(18px)' }}
          />
        </svg>
      </Layer>

      {/* ---- iron, falling ------------------------------------------------- */}
      <Layer p={1}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          {embers.map((e, i) => (
            <g key={i} opacity={e.p > 0 ? 0.4 + 0.6 * (1 - e.p) : 0}>
              <polyline
                points={e.trailPts}
                stroke={e.hot ? '#FFEAC8' : '#FF9C4E'}
                strokeWidth={e.r * 1.1}
                strokeOpacity={0.5}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx={e.pos.x} cy={e.pos.y} r={e.r * 5} fill="#FFB05C" opacity={0.12} />
              <circle cx={e.pos.x} cy={e.pos.y} r={e.r} fill={e.hot ? '#FFF6E4' : '#FFC178'} />
            </g>
          ))}
        </svg>
      </Layer>

      {/* ---- the planet below --------------------------------------------- */}
      <Layer p={1.4} dof={6}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="limb3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10202E" />
              <stop offset="40%" stopColor="#081220" />
              <stop offset="100%" stopColor="#02040A" />
            </linearGradient>
          </defs>
          <path d="M -200 1920 Q 540 900 1280 1920 Z" fill="url(#limb3)" />
          <path d="M -200 1920 Q 540 900 1280 1920" fill="none" stroke="#8FB8D8" strokeOpacity={0.42} strokeWidth={3} />
          <path d="M -200 1920 Q 540 862 1280 1920" fill="none" stroke="#A8CCE8" strokeOpacity={0.11} strokeWidth={38} style={{ filter: 'blur(9px)' }} />
        </svg>
        {Array.from({ length: 9 }, (_, i) => {
          const p = clamp01((frame - D * 0.46 - i * 8) / (D * 0.34));
          return <circle key={i} cx={90 + i * 116} cy={1520 + i * 22} r={2.6} fill="#FFB463" opacity={p > 0 ? 0.75 * (1 - p * 0.55) : 0} />;
        })}
      </Layer>

      <Dust count={26} seed={44} width={1080} height={1200} size={1.8} tint="#DCE8FF" speed={0.35} opacity={0.5} />
      <CaptionScrim />
      <Vignette strength={0.6} />
      <Captions narration="y3" lead={lead} voFrames={vo} />
    </Stage>
  );
};

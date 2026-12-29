import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { CaptionScrim, Captions, Vignette, wordAt } from '../stage/chrome';
import { Badge, PALETTE } from '../stage/art/surface';
import { Fingertip } from '../stage/art/micro';
import { StarCutaway, Galaxy } from '../stage/art/cosmos';
import { MountainWall, peakProfile, Fish, CloudBank } from '../stage/art/nature';
import { blob, curve } from '../stage/art/ink';
import { clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 08 — the recap. Six frosted cards, each holding a live miniature of the
 * scene it stands for: the same components, the same animation, run small. A
 * card lifts on the exact frame its noun is spoken.
 */

const CARD_W = 430;
const CARD_H = 400;
const GAP = 26;
const LEFT = 84;
const TOP = 322;

const mountPeak = peakProfile({
  seed: 21,
  peaks: [
    { x: 70, h: 120, w: 90 },
    { x: 190, h: 160, w: 80 },
    { x: 300, h: 110, w: 90 },
  ],
  rough: 1.2,
});

const Tile: React.FC<{
  col: number;
  row: number;
  label: string;
  sub: string;
  at: number;
  frame: number;
  children: React.ReactNode;
  vignette: string;
}> = ({ col, row, label, sub, at, frame, children, vignette }) => {
  const x = LEFT + col * (CARD_W + GAP);
  const y = TOP + row * (CARD_H + GAP);
  const lift = smooth(clamp01((frame - at) / 12)) * (1 - smooth(clamp01((frame - at - 52) / 26)) * 0.72);
  const scale = 1 + lift * 0.045;
  const border = 0.16 + lift * 0.5;
  return (
    <g transform={`translate(${x + CARD_W / 2} ${y + CARD_H / 2}) scale(${scale}) translate(${-CARD_W / 2} ${-CARD_H / 2})`}>
      <defs>
        <clipPath id={`tc${col}${row}`}>
          <rect width={CARD_W} height={CARD_H} rx={26} />
        </clipPath>
        <linearGradient id={`tf${col}${row}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#12161E" />
          <stop offset="100%" stopColor="#080A0F" />
        </linearGradient>
      </defs>
      <rect width={CARD_W} height={CARD_H} rx={26} fill={`url(#tf${col}${row})`} />
      <g clipPath={`url(#tc${col}${row})`}>
        <rect width={CARD_W} height={CARD_H} fill={vignette} opacity={0.5} />
        {children}
        {/* frost: a translucent pane over the art, so text always reads */}
        <rect width={CARD_W} height={CARD_H} fill="#0C1018" opacity={0.24} />
        <rect x={0} y={CARD_H - 96} width={CARD_W} height={96} fill="url(#frostFade)" opacity={0.55} />
        <text x={26} y={CARD_H - 40} fill="rgba(255,246,232,0.96)" fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize={30} fontWeight={800} letterSpacing={0.6}>
          {label}
        </text>
        <text x={27} y={CARD_H - 16} fill={`rgba(255,214,160,${0.5 + lift * 0.4})`} fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize={15} letterSpacing={3.2}>
          {sub}
        </text>
      </g>
      <rect width={CARD_W} height={CARD_H} rx={26} fill="none" stroke={`rgba(255,226,190,${border})`} strokeWidth={1.4 + lift * 1.4} />
    </g>
  );
};

export const Y8: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const cam = drift(
    camPath(frame, [
      { at: 0, px: 0, py: 18, zoom: 1.04, rot: 0.1 },
      { at: D * 0.5, px: 0, py: 0, zoom: 1.0, rot: 0 },
      { at: D, px: 0, py: -16, zoom: 0.98, rot: -0.1 },
    ]),
    frame,
    9.1,
    2,
  );
  const at = (w: string) => wordAt('y8', w, lead, vo);

  return (
    <Stage cam={cam} background="#05070B">
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="frostFade" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0A0D14" stopOpacity={0} />
            <stop offset="55%" stopColor="#0A0D14" stopOpacity={0.8} />
            <stop offset="100%" stopColor="#0A0D14" stopOpacity={0.96} />
          </linearGradient>
        </defs>
      </svg>

      <Layer p={0.4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <radialGradient id="bg8" cx="50%" cy="34%" r="70%">
              <stop offset="0%" stopColor="#16202E" />
              <stop offset="60%" stopColor="#0A0E15" />
              <stop offset="100%" stopColor="#04060A" />
            </radialGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#bg8)" />
        </svg>
      </Layer>

      <Layer p={1}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {/* 1 — fingerprint */}
          <Tile col={0} row={0} label="Sidik Jari" sub="ANATOMI · 1980-AN" at={at('sidik')} frame={frame} vignette="#3A1E12">
            <g transform={`translate(${CARD_W * 0.5} ${CARD_H * 0.5 + 6}) rotate(-8)`}>
              <Fingertip scale={0.34} ridgeDensity={17} frame={frame} sheen={0.9} poreReveal={0.5} />
            </g>
          </Tile>

          {/* 2 — iron */}
          <Tile col={1} row={0} label="Besi" sub="NUKLEOSINTESIS · 1957" at={at('besi')} frame={frame} vignette="#2A1230">
            <StarCutaway cx={CARD_W * 0.5} cy={CARD_H * 0.46} r={140} frame={frame} reveal={1} />
          </Tile>

          {/* 3 — mountains */}
          <Tile col={0} row={1} label="Gunung" sub="ISOSTASI · ABAD 19" at={at('gunung')} frame={frame} vignette="#1E2A38">
            <MountainWall from={-40} to={CARD_W + 40} base={CARD_H * 0.78} profile={mountPeak} rock={['#2E3444', '#4A5164', '#7C8798']} snow={1} haze="#A8B6C8" hazeAmount={0.3} seed={4} detail={0.6} />
            <rect y={CARD_H * 0.78} width={CARD_W} height={CARD_H * 0.3} fill="#221610" />
            <path d={curve([[CARD_W * 0.5, CARD_H * 0.78], [CARD_W * 0.66, CARD_H * 0.98], [CARD_W * 0.34, CARD_H * 0.98]], true)} fill="#3A2415" />
          </Tile>

          {/* 4 — the two seas */}
          <Tile col={1} row={1} label="Laut" sub="SELAT GIBRALTAR · 1873" at={at('laut')} frame={frame} vignette="#0B2C3A">
            <rect width={CARD_W} height={CARD_H} fill="#0D5C63" />
            <rect x={CARD_W * 0.44} width={CARD_W * 0.6} height={CARD_H} fill="#0A2444" opacity={0.95} />
            <path d={`M ${CARD_W * 0.44} 0 C ${CARD_W * 0.4} ${CARD_H * 0.4}, ${CARD_W * 0.5} ${CARD_H * 0.7}, ${CARD_W * 0.46} ${CARD_H}`} stroke="#CFEFF7" strokeWidth={12} fill="none" opacity={0.18} filter="url(#soft)" />
            <Fish x={CARD_W * 0.26} y={CARD_H * 0.46} len={92} phase={frame / 12} body={['#9FB6A6', '#D6E6D2']} fin="#B2C8B8" />
            <Fish x={CARD_W * 0.7} y={CARD_H * 0.6} len={104} phase={frame / 14 + 1} flip body={['#7E93A6', '#B9CBD6']} fin="#93A9BC" />
          </Tile>

          {/* 5 — sky */}
          <Tile col={0} row={2} label="Langit" sub="HUBBLE · 1929" at={at('langit')} frame={frame} vignette="#101A32">
            <rect width={CARD_W} height={CARD_H} fill="#060A14" />
            {Array.from({ length: 40 }, (_, i) => {
              const x = ((i * 97) % CARD_W) - 10;
              const y = ((i * 61) % (CARD_H * 0.8)) + 10;
              return <circle key={i} cx={x} cy={y} r={1 + (i % 3) * 0.6} fill="#E4ECFF" opacity={0.35 + (i % 4) * 0.16} />;
            })}
            <Galaxy x={CARD_W * 0.42} y={CARD_H * 0.44} r={90} rot={frame * 0.03} tint={['#DCE9FF', '#FFC79A']} seed={5} />
            <Galaxy x={CARD_W * 0.74} y={CARD_H * 0.66} r={54} rot={-frame * 0.04} tint={['#FFD3B0', '#C9703F']} seed={8} />
          </Tile>

          {/* 6 — water */}
          <Tile col={1} row={2} label="Air" sub="SIKLUS HIDROLOGI" at={at('air')} frame={frame} vignette="#16281F">
            <rect width={CARD_W} height={CARD_H} fill="#1A2A32" />
            <CloudBank y={110} height={120} seed={6} lit="#C9D4E2" belly="#54627A" count={4} opacity={0.95} />
            {Array.from({ length: 22 }, (_, i) => {
              const x = ((i * 89) % (CARD_W + 40)) - 20;
              const fall = ((frame * (5 + (i % 3) * 3) + i * 90) % (CARD_H - 120)) + 120;
              return <path key={i} d={`M ${x} ${fall} L ${x - 8} ${fall + 26}`} stroke="#CFE6F4" strokeWidth={1.6} strokeLinecap="round" opacity={0.4} />;
            })}
            <path d={curve([[-10, CARD_H * 0.82], [CARD_W * 0.5, CARD_H * 0.76], [CARD_W + 10, CARD_H * 0.86], [CARD_W + 10, CARD_H], [-10, CARD_H]], true)} fill="#2C3A24" />
            <path d={curve([[CARD_W * 0.1, CARD_H * 0.9], [CARD_W * 0.5, CARD_H * 0.86], [CARD_W, CARD_H * 0.94]], false)} stroke="#7FB6C4" strokeWidth={8} fill="none" opacity={0.6} />
          </Tile>
        </svg>
      </Layer>

      <div
        style={{
          position: 'absolute',
          left: LEFT,
          top: 232,
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
          fontSize: 24,
          fontWeight: 600,
          letterSpacing: 6,
          color: 'rgba(255,240,220,0.9)',
          textTransform: 'uppercase',
          opacity: smooth(clamp01(frame / 14)),
        }}
      >
        Enam tanda · enam bidang
      </div>

      <Badge label="Rekap" sub="ENAM BIDANG ILMU" side="right" top={300} at={D * 0.06} />
      <CaptionScrim />
      <Vignette strength={0.36} />
      <Captions narration="y8" lead={lead} voFrames={vo} />
    </Stage>
  );
};

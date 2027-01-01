import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { CaptionScrim, Captions, Vignette, wordAt } from '../stage/chrome';
import { Chip, Header, Leader, LoupeBezel, Plate, T } from '../stage/plate';
import { Dust } from '../stage/atmosphere';
import { MiniPrint, VolarFinger, pickMinutia, solveFor } from '../stage/art/derm';
import type { Pt } from '../stage/art/ink';
import { SANS } from '../fonts';
import { clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 02 — the volar pad of an index finger, solved as dermatoglyphics.
 *
 * Ridges are streamlines of a warped elliptical whorl field, clipped by the pad
 * matte; they end and fork. Both forensic callouts point at minutiae read out of
 * that geometry. Everything sits on the shared editorial plate, so the frame
 * never drifts away from its own annotations.
 */

const PAD = { a: 132, b: 174, spacing: 8.2, seed: 12 };
const ORIGIN: Pt = [368, 838];
const TILT_DEG = -7;
const TILT = (TILT_DEG * Math.PI) / 180;

const toFrame = ([x, y]: Pt): Pt => [
  ORIGIN[0] + x * Math.cos(TILT) - y * Math.sin(TILT),
  ORIGIN[1] + x * Math.sin(TILT) + y * Math.cos(TILT),
];

const solved = solveFor(PAD.seed, PAD.a, PAD.b, PAD.spacing);
const BIF = pickMinutia(solved, 'bifurcation');
const END = pickMinutia(solved, 'ending');

const TWIN_A = 41;
const TWIN_B = 87;
const twinA = solveFor(TWIN_A, 49, 60, 5.2);
const twinB = solveFor(TWIN_B, 49, 60, 5.2);

export const Y2: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const scan = smooth(clamp01((frame - D * 0.02) / (D * 0.26)));
  const tLoupe = wordAt('y2', 'ilmuwan', lead, vo);
  const tTwin = wordAt('y2', 'kembar', lead, vo);
  const tChance = wordAt('y2', 'peluang', lead, vo);

  // a breath of parallax, applied to art and annotations together so the
  // leader lines stay welded to the ridges they point at
  const sx = Math.sin(frame / 110) * 4.5;
  const sy = Math.sin(frame / 150 + 0.7) * 5.5;

  const bifF = toFrame([BIF.x, BIF.y]);
  const endF = toFrame([END.x, END.y]);

  return (
    <AbsoluteFill>
      <Plate seed={2} tint="#0B1119" />

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${sx} ${sy})`}>
          {/* --- the finger ------------------------------------------------ */}
          <g transform={`translate(${ORIGIN[0]} ${ORIGIN[1]}) rotate(${TILT_DEG})`}>
            <VolarFinger uid="pad2" seed={PAD.seed} a={PAD.a} b={PAD.b} spacing={PAD.spacing} reveal={scan} bottom={1560} />
          </g>

          {/* --- optical loupe on the computed bifurcation ----------------- */}
          <defs>
            <clipPath id="loupe2">
              <circle cx={812} cy={700} r={104} />
            </clipPath>
          </defs>
          <g clipPath="url(#loupe2)" opacity={smooth(clamp01((frame - tLoupe) / 20))}>
            <circle cx={812} cy={700} r={104} fill="#120D0A" />
            <g transform={`translate(812 700) rotate(${TILT_DEG}) scale(4.1) translate(${-BIF.x} ${-BIF.y})`}>
              <rect x={-PAD.a} y={-PAD.b} width={PAD.a * 2} height={PAD.b * 2} fill="#9D7256" />
              <g fill="none" strokeLinecap="round">
                {solved.groove.map((b, i) => (
                  <path key={i} d={b.d} stroke="#1D1109" strokeWidth={b.w / 3.4} opacity={0.8} />
                ))}
                {solved.crest.map((b, i) => (
                  <path key={i} d={b.d} stroke="#EFC9A2" strokeWidth={b.w / 3.4} opacity={0.36} />
                ))}
              </g>
              <circle cx={BIF.x} cy={BIF.y} r={6.5} fill="none" stroke={T.amberHot} strokeWidth={1.2} opacity={0.9} />
            </g>
            <rect x={708} y={596 + ((frame * 1.5) % 208)} width={208} height={10} fill={T.amberHot} opacity={0.08} />
          </g>
          <LoupeBezel x={812} y={700} r={104} at={tLoupe} />

          {/* --- minutiae rings and technical leaders --------------------- */}
          <g opacity={smooth(clamp01((frame - tLoupe) / 18))}>
            <circle cx={bifF[0]} cy={bifF[1]} r={14} fill="none" stroke={T.amberHot} strokeWidth={1.6} />
            <circle cx={bifF[0]} cy={bifF[1]} r={22} fill="none" stroke={T.amberHot} strokeWidth={1} opacity={0.32} />
          </g>
          <Leader
            at={bifF}
            dx={-126}
            dy={-148}
            label="Bifurkasi"
            sub="RIDGE FORK · TERUKUR"
            at_frame={tLoupe + 6}
            side="left"
          />
          <g opacity={smooth(clamp01((frame - tTwin + 26) / 18))}>
            <circle cx={endF[0]} cy={endF[1]} r={11} fill="none" stroke={T.coral} strokeWidth={1.5} />
          </g>
          <Leader
            at={endF}
            dx={126}
            dy={132}
            label="Titik akhir"
            sub="RIDGE ENDING"
            tone={T.coral}
            at_frame={tTwin + 22}
            side="right"
          />

          {/* --- twin comparison card ------------------------------------ */}
          <g opacity={smooth(clamp01((frame - tTwin) / 24))}>
            <rect x={700} y={1002} width={312} height={252} rx={6} fill="rgba(8,13,20,0.8)" stroke="rgba(236,239,242,0.13)" />
            <g stroke="rgba(236,239,242,0.38)" strokeWidth={1.4} fill="none">
              {[
                [700, 1002, 1, 1],
                [1012, 1002, -1, 1],
                [700, 1254, 1, -1],
                [1012, 1254, -1, -1],
              ].map(([x, y, ax, ay], i) => (
                <path key={i} d={`M ${x} ${y + ay * 12} L ${x} ${y} L ${x + ax * 12} ${y}`} />
              ))}
            </g>
            <text x={716} y={1028} fill={T.slate} fontFamily={SANS} fontSize={12} letterSpacing={2.4}>
              PEMBANDING · POLA KEMBAR
            </text>
            <text x={778} y={1074} textAnchor="middle" fill={T.slate} fontFamily={SANS} fontSize={11.5} letterSpacing={2}>
              KEMBAR A
            </text>
            <text x={936} y={1074} textAnchor="middle" fill={T.slate} fontFamily={SANS} fontSize={11.5} letterSpacing={2}>
              KEMBAR B
            </text>
            <g transform="translate(778 1132)">
              <MiniPrint seed={TWIN_A} size={108} at={tTwin + 4} marks={twinA.minutiae.slice(0, 4)} />
            </g>
            <g transform="translate(936 1132)">
              <MiniPrint seed={TWIN_B} size={108} at={tTwin + 12} marks={twinB.minutiae.slice(0, 4)} />
            </g>
            <line x1={716} y1={1196} x2={996} y2={1196} stroke="rgba(236,239,242,0.12)" />
            <circle cx={722} cy={1214} r={3.2} fill={T.amberHot} />
            <text x={733} y={1218} fill={T.ink} fontFamily={SANS} fontSize={12} letterSpacing={1.2}>
              BIFURKASI
            </text>
            <circle cx={822} cy={1214} r={3.2} fill={T.coral} />
            <text x={833} y={1218} fill={T.ink} fontFamily={SANS} fontSize={12} letterSpacing={1.2}>
              TITIK AKHIR
            </text>
            <text x={716} y={1242} fill={T.amberHot} fontFamily={SANS} fontSize={12.5} letterSpacing={2}>
              0 DARI 12 MINUTIAE COCOK
            </text>
          </g>

          {/* --- plate margin chips -------------------------------------- */}
          <Chip x={68} y={604} label="Pad volar · kanan" value="1 : 1" at={D * 0.08} />
          <Chip x={1012} y={944} label="Ridge interval" value="0,48 mm" at={D * 0.16} align="right" />
          <Dust count={18} seed={37} width={1080} height={1400} size={1.8} tint="#D9E4EE" speed={0.3} top={120} opacity={0.18} />
        </g>
      </svg>

      <Header
        eyebrow="01 • Anatomi Manusia"
        hero="1 : 64 M"
        sub="ESTIMASI PELUANG POLA IDENTIK · MILIAR"
        at={0}
        size={92}
        tone={frame > tChance ? T.amberHot : T.ink}
      />

      <CaptionScrim />
      <Vignette strength={0.38} />
      <Captions narration="y2" lead={lead} voFrames={vo} />
    </AbsoluteFill>
  );
};

import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { Dust } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette, wordAt } from '../stage/chrome';
import { Chip, Header, Leader, LoupeBezel, Plate, T } from '../stage/plate';
import { MiniPrint, VolarFinger, pickMinutia, solveFor } from '../stage/art/derm';
import type { Pt } from '../stage/art/ink';
import { SANS } from '../fonts';
import { clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 02 — the volar pad of an index finger, solved as dermatoglyphics.
 *
 * The ridges are streamlines of a warped elliptical whorl field; they are cut by
 * the pad matte, they end, and they fork. The two forensic callouts point at
 * minutiae read out of that geometry, not painted over it.
 */

const PAD = { a: 134, b: 178, spacing: 8.6, seed: 12 };
const ORIGIN: Pt = [402, 902];
const TILT_DEG = -7;
const TILT = (TILT_DEG * Math.PI) / 180;

const toFrame = ([x, y]: Pt): Pt => [
  ORIGIN[0] + x * Math.cos(TILT) - y * Math.sin(TILT),
  ORIGIN[1] + x * Math.sin(TILT) + y * Math.cos(TILT),
];

const solved = solveFor(PAD.seed, PAD.a, PAD.b, PAD.spacing);
const BIF = pickMinutia(solved, 'bifurcation');
const END = pickMinutia(solved, 'ending');

const TWIN_A = { seed: 41, a: 50, b: 60 };
const TWIN_B = { seed: 87, a: 50, b: 60 };
const twinA = solveFor(TWIN_A.seed, TWIN_A.a, TWIN_A.b, 5.4);
const twinB = solveFor(TWIN_B.seed, TWIN_B.a, TWIN_B.b, 5.4);

export const Y2: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const cam = drift(
    camPath(frame, [
      { at: 0, px: 6, py: -8, zoom: 1.02, rot: 0.5 },
      { at: D * 0.55, px: 0, py: 4, zoom: 1.05, rot: 0 },
      { at: D, px: -8, py: 12, zoom: 1.07, rot: -0.4 },
    ]),
    frame,
    4.1,
    2.2,
  );

  const scan = smooth(clamp01((frame - D * 0.03) / (D * 0.24)));
  const tLoupe = wordAt('y2', 'ilmuwan', lead, vo);
  const tTwin = wordAt('y2', 'kembar', lead, vo);
  const tChance = wordAt('y2', 'peluang', lead, vo);

  const bifF = toFrame([BIF.x, BIF.y]);
  const endF = toFrame([END.x, END.y]);

  return (
    <AbsoluteFill>
      <Plate seed={2} tint="#0C131C" />

      <Stage cam={cam} background="transparent">
        {/* --- the finger ------------------------------------------------ */}
        <Layer p={1} dof={0.5}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
            <g transform={`translate(${ORIGIN[0]} ${ORIGIN[1]}) rotate(${TILT_DEG})`}>
              <VolarFinger
                uid="pad2"
                seed={PAD.seed}
                a={PAD.a}
                b={PAD.b}
                spacing={PAD.spacing}
                reveal={scan}
                frame={frame}
              />
            </g>
          </svg>
        </Layer>

        {/* --- forensic annotations -------------------------------------- */}
        <Layer p={1.04}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
            {/* bifurcation ring + leader, kept to the left margin */}
            <circle cx={bifF[0]} cy={bifF[1]} r={15} fill="none" stroke={T.amberHot} strokeWidth={1.6} opacity={0.9 * smooth(clamp01((frame - tLoupe) / 18))} />
            <circle cx={bifF[0]} cy={bifF[1]} r={23} fill="none" stroke={T.amberHot} strokeWidth={1} opacity={0.35 * smooth(clamp01((frame - tLoupe) / 18))} />
            <Leader
              at={bifF}
              dx={-140}
              dy={72}
              label="Bifurkasi"
              at_frame={tLoupe + 8}
              side="left"
              sub="RIDGE FORK · REAL"
            />
            {/* ridge ending, called out on the right */}
            <circle cx={endF[0]} cy={endF[1]} r={12} fill="none" stroke={T.coral} strokeWidth={1.5} opacity={0.9 * smooth(clamp01((frame - tTwin + 20) / 18))} />
            <Leader
              at={endF}
              dx={96}
              dy={104}
              label="Titik akhir"
              tone={T.coral}
              at_frame={tTwin + 26}
              side="right"
            />

            {/* --- optical loupe ------------------------------------------ */}
            <clipPath id="loupe2">
              <circle cx={812} cy={716} r={104} />
            </clipPath>
            <g clipPath="url(#loupe2)" opacity={smooth(clamp01((frame - tLoupe) / 20))}>
              <circle cx={812} cy={716} r={104} fill="#150F0C" />
              <g transform={`translate(812 716) rotate(${TILT_DEG}) scale(4.2) translate(${-BIF.x} ${-BIF.y})`}>
                <rect x={-PAD.a} y={-PAD.b} width={PAD.a * 2} height={PAD.b * 2} fill="#B98C68" />
                <g fill="none" strokeLinecap="round">
                  {solved.groove.map((b, i) => (
                    <path key={i} d={b.d} stroke="#2E1B12" strokeWidth={b.w / 4.2} opacity={0.6} />
                  ))}
                  {solved.crest.map((b, i) => (
                    <path key={i} d={b.d} stroke="#E7BE97" strokeWidth={b.w / 4.2} opacity={0.4} />
                  ))}
                </g>
                <circle cx={BIF.x} cy={BIF.y} r={7} fill="none" stroke={T.amberHot} strokeWidth={1.4} opacity={0.85} />
              </g>
              {/* scanning sweep inside the optic */}
              <rect
                x={708}
                y={612 + ((frame * 1.6) % 208)}
                width={208}
                height={12}
                fill="#F5BA5A"
                opacity={0.09}
              />
            </g>
            <LoupeBezel x={812} y={716} r={104} at={tLoupe} />

            {/* --- twin comparison card ---------------------------------- */}
            <g opacity={smooth(clamp01((frame - tTwin) / 24))}>
              <rect x={700} y={1006} width={312} height={250} rx={6} fill="rgba(9,14,21,0.74)" stroke="rgba(236,239,242,0.14)" />
              <g stroke="rgba(236,239,242,0.4)" strokeWidth={1.4} fill="none">
                {[
                  [700, 1006, 1, 1],
                  [1012, 1006, -1, 1],
                  [700, 1256, 1, -1],
                  [1012, 1256, -1, -1],
                ].map(([x, y, sx, sy], i) => (
                  <path key={i} d={`M ${x} ${y + sy * 12} L ${x} ${y} L ${x + sx * 12} ${y}`} />
                ))}
              </g>
              <text x={716} y={1032} fill={T.slate} fontFamily={SANS} fontSize={12.5} letterSpacing={2.6}>
                PEMBANDING · POLA KEMBAR
              </text>
              <g transform="translate(778 1124)">
                <MiniPrint seed={TWIN_A.seed} size={112} at={tTwin + 4} marks={twinA.minutiae.slice(0, 3)} tone="#93A7BC" />
              </g>
              <g transform="translate(936 1124)">
                <MiniPrint seed={TWIN_B.seed} size={112} at={tTwin + 12} marks={twinB.minutiae.slice(0, 3)} tone="#93A7BC" />
              </g>
              <text x={778} y={1064} textAnchor="middle" fill={T.slate} fontFamily={SANS} fontSize={12} letterSpacing={2}>
                KEMBAR A
              </text>
              <text x={936} y={1064} textAnchor="middle" fill={T.slate} fontFamily={SANS} fontSize={12} letterSpacing={2}>
                KEMBAR B
              </text>
              <line x1={716} y1={1196} x2={996} y2={1196} stroke="rgba(236,239,242,0.12)" />
              <circle cx={722} cy={1216} r={3.4} fill={T.amberHot} />
              <text x={734} y={1220} fill={T.ink} fontFamily={SANS} fontSize={12.5} letterSpacing={1.4}>
                BIFURKASI
              </text>
              <circle cx={830} cy={1216} r={3.4} fill={T.coral} />
              <text x={842} y={1220} fill={T.ink} fontFamily={SANS} fontSize={12.5} letterSpacing={1.4}>
                TITIK AKHIR
              </text>
              <text x={716} y={1244} fill={T.amberHot} fontFamily={SANS} fontSize={13} letterSpacing={2.2}>
                TIDAK IDENTIK · 0 DARI 12 COCOK
              </text>
            </g>

            {/* scale / coordinate chips on the plate margins */}
            <Chip x={68} y={612} label="PAD VOLAR · KIRI" value="1 : 1" at={D * 0.1} />
            <Chip x={1012} y={944} label="RIDGE INTERVAL" value="0,48 mm" at={D * 0.18} align="right" />
          </svg>
        </Layer>

        <Layer p={1.3}>
          <Dust count={20} seed={37} width={1080} height={1500} size={1.9} tint="#D9E4EE" speed={0.35} top={120} opacity={0.22} />
        </Layer>
      </Stage>

      <Header
        eyebrow="01 • Anatomi Manusia"
        hero="1 : 64 M"
        sub="ESTIMASI PELUANG POLA IDENTIK · MILIAR"
        at={0}
        size={92}
        tone={frame > tChance ? T.amberHot : T.ink}
      />

      <CaptionScrim />
      <Vignette strength={0.4} />
      <Captions narration="y2" lead={lead} voFrames={vo} />
    </AbsoluteFill>
  );
};

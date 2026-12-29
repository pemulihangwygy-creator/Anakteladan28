import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Dust, Shaft } from '../stage/atmosphere';
import { CrowdRows, Figure } from '../stage/figures';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { cloth, spring } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 01 — a hall in Riyadh, early eighties.
 * Warm tungsten light, smoke in the beams, four hundred seated doctors and one
 * man standing at a lectern. He lifts a hand; the cut rides that gesture into
 * the macro shot.
 */
export const Y1: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const base = camPath(frame, [
    { at: 0, px: 0, py: 10, zoom: 0.97, rot: -0.5 },
    { at: D * 0.42, px: -22, py: 0, zoom: 1.04, rot: 0.15 },
    { at: D * 0.8, px: -44, py: 34, zoom: 1.12, rot: 0.4 },
    { at: D, px: -66, py: 86, zoom: 1.22, rot: 0.6 },
  ]);
  const cam = drift(base, frame, 1.7, 3.5);

  const lamp = 0.9 + 0.1 * Math.sin((frame / 88) * Math.PI * 2);
  const armPose = Math.max(0, Math.min(1, spring((frame - D * 0.34) / 60, 1.4, 0.5)));
  const banner = cloth(frame, 2.2, 80);

  return (
    <Stage cam={cam} background="#07080A">
      {/* ---- back wall, windows, beams ---------------------------------- */}
      <Layer p={0.2} dof={3} style={{ inset: -40 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, #0E1217 0%, #141A21 40%, #1B2128 66%, #0B0E12 100%)',
          }}
        />
        <Plane>
          {/* window bays with warm evening light behind them */}
          {[
            { x: 60, w: 150, h: 620 },
            { x: 280, w: 130, h: 560 },
            { x: 690, w: 130, h: 560 },
            { x: 890, w: 150, h: 620 },
          ].map((win, i) => (
            <g key={i} opacity={0.95}>
              <rect x={win.x} y={300} width={win.w} height={win.h * 0.78} rx={win.w / 2} fill="#241A10" />
              <rect x={win.x + 9} y={309} width={win.w - 18} height={win.h * 0.78 - 18} rx={(win.w - 18) / 2} fill="#C98E4C" opacity={0.3 + i * 0.03} />
              <rect x={win.x + 9} y={309} width={win.w - 18} height={win.h * 0.78 - 18} rx={(win.w - 18) / 2} fill="none" stroke="#080A0D" strokeWidth={11} />
              <line x1={win.x + win.w / 2} y1={312} x2={win.x + win.w / 2} y2={300 + win.h * 0.78 - 10} stroke="#080A0D" strokeWidth={8} />
              <line x1={win.x + 10} y1={440} x2={win.x + win.w - 10} y2={440} stroke="#080A0D" strokeWidth={7} opacity={0.85} />
              <rect x={win.x - 6} y={300 + win.h * 0.78} width={win.w + 12} height={12} fill="#0B0E11" />
            </g>
          ))}
          {/* ceiling */}
          <path d="M -60 150 Q 540 30 1140 150 L 1140 0 L -60 0 Z" fill="#080A0C" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M -40 ${92 + i * 34} Q 540 ${-10 + i * 30} 1120 ${92 + i * 34}`} stroke="#12171C" strokeWidth={10 - i * 2} fill="none" opacity={0.9} />
          ))}
          {/* banner over the stage, breathing with the draft */}
          <g transform={`translate(452 236) rotate(${banner.a * 0.35})`}>
            <path
              d={`M 0 0 L 176 0 Q 186 ${86 + banner.b * 2} 176 ${172 + banner.a * 0.8} L 0 ${172 - banner.a * 0.5} Q -12 ${86 + banner.b * 1.6} 0 0 Z`}
              fill="#1C242B"
            />
            <path d={`M 10 14 L 168 14`} stroke="#C09455" strokeOpacity={0.4} strokeWidth={3} />
            <path d={`M 10 158 L 168 ${158 + banner.a * 0.35}`} stroke="#C09455" strokeOpacity={0.22} strokeWidth={3} />
            <rect x={-8} y={-26} width={10} height={26} fill="#12171C" />
            <rect x={174} y={-26} width={10} height={26} fill="#12171C" />
          </g>
        </Plane>
        {/* beams through the haze */}
        <Shaft x={-40} y={280} width={360} height={1400} angle={13} strength={0.42} seed={2} color="#FFD8A4" />
        <Shaft x={300} y={300} width={220} height={1200} angle={9} strength={0.22} seed={8} color="#FFE2B8" />
        <Shaft x={640} y={250} width={300} height={1300} angle={-10} strength={0.2} seed={5} color="#FFD8A4" />
        <div
          style={{
            position: 'absolute',
            left: 300,
            top: 620,
            width: 520,
            height: 620,
            background: 'radial-gradient(circle, rgba(255,196,124,0.16) 0%, transparent 70%)',
            mixBlendMode: 'screen',
          }}
        />
      </Layer>

      {/* ---- audience --------------------------------------------------- */}
      <Layer p={0.5} dof={1.6}>
        <CrowdRows rows={3} seed={7} top={904} gap={150} color="#0C1116" rim="#FFC98A" glow={0.85} />
      </Layer>
      <Layer p={0.78} dof={0.7}>
        <CrowdRows rows={2} seed={23} top={1316} gap={186} color="#070B0F" rim="#FFC98A" glow={0.7} />
      </Layer>

      {/* ---- hero: the professor at the lectern -------------------------- */}
      <Layer p={1}>
        <Plane>
          {/* lectern, lit from the left */}
          <path d="M 596 1520 L 604 1236 L 744 1236 L 748 1520 Z" fill="#0C1116" />
          <path d="M 604 1236 L 744 1236 L 752 1268 L 596 1268 Z" fill="#1A222A" />
          <path d="M 600 1246 L 748 1246" stroke="#FFCA8A" strokeOpacity={0.35} strokeWidth={3} />
          <path d="M 606 1268 L 606 1520" stroke="#000" strokeOpacity={0.5} strokeWidth={10} />
          {/* papers catching light */}
          <path d="M 622 1226 L 716 1220 L 720 1244 L 626 1250 Z" fill="#E8DCC6" opacity={0.5 * lamp} />
          {/* gooseneck mic */}
          <path d="M 706 1230 C 726 1180 700 1150 686 1128" stroke="#1B232A" strokeWidth={7} fill="none" strokeLinecap="round" />
          <ellipse cx={684} cy={1124} rx={9} ry={11} fill="#242C34" />
        </Plane>
        <div
          style={{
            position: 'absolute',
            left: 250,
            top: 1010,
            width: 460,
            height: 520,
            background: 'radial-gradient(circle at 52% 46%, rgba(255,186,104,0.2) 0%, rgba(255,150,70,0.06) 46%, transparent 74%)',
            mixBlendMode: 'screen',
          }}
        />
        <Figure x={660} base={1524} height={560} armPose={armPose} robe="#16202A" skin="#3A2A1E" rim="#FFE0B8" facing={1} />
        {/* the boards he stands on, lit */}
        <Plane>
          <rect x={0} y={1508} width={1080} height={26} fill="#1A1410" />
          <rect x={0} y={1508} width={1080} height={5} fill="#FFC98A" opacity={0.28} />
          <path d="M 520 1534 L 820 1534 L 900 1620 L 440 1620 Z" fill="#120F0D" opacity={0.8} />
        </Plane>
        {/* pool of light on the floor */}
        <Plane>
          <ellipse cx={662} cy={1530} rx={210} ry={30} fill="#FFB870" opacity={0.1 * lamp} style={{ filter: 'blur(14px)' }} />
        </Plane>
      </Layer>

      {/* ---- foreground: nearer heads and a shoulder -------------------- */}
      <Layer p={1.5} dof={9}>
        <Plane>
          <ellipse cx={40} cy={1830} rx={190} ry={210} fill="#05070A" />
          <ellipse cx={1046} cy={1860} rx={200} ry={220} fill="#05070A" />
          <path d="M -60 1920 L 120 1660 L 260 1920 Z" fill="#04060A" />
          <path d="M 980 1920 L 900 1700 L 1160 1920 Z" fill="#04060A" />
        </Plane>
        <Dust count={50} seed={9} width={1080} height={1300} size={3.2} top={240} tint="#FFE0B4" speed={0.6} />
      </Layer>

      <CaptionScrim />
      <Vignette strength={0.6} />
      <Captions narration="y1" lead={lead} voFrames={vo} />
    </Stage>
  );
};

import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, Plane, camPath, drift } from '../stage/rig';
import { Bubbles, Dust } from '../stage/atmosphere';
import { CaptionScrim, Captions, Vignette } from '../stage/chrome';
import { Badge, Halation } from '../stage/art/surface';
import { Fish, WaterColumn } from '../stage/art/nature';
import { curve } from '../stage/art/ink';
import { fishPath, steerFish, straitFront } from '../stage/art/rules';
import { seeded, clamp01, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 05 — the strait. Two water masses meet along a tilted, breathing front.
 * The fish are spine-driven bodies steered by a soft boundary field: they turn
 * off the front, never through it, and the front itself is a refraction band.
 */
export const Y5: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const cam = drift(
    camPath(frame, [
      { at: 0, px: -30, py: 40, zoom: 1.14, rot: 0.2 },
      { at: D * 0.5, px: 8, py: -10, zoom: 1.08, rot: 0 },
      { at: D, px: 26, py: -46, zoom: 1.02, rot: -0.24 },
    ]),
    frame,
    3.4,
    3,
  );

  // the boundary leans as it descends and undulates at two scales
  const boundary = straitFront;

  const frontPath = useMemo(() => {
    const pts: [number, number][] = [];
    for (let y = -80; y <= 2000; y += 26) {
      const wob = Math.sin(y * 0.011 + frame / 120) * 20 + Math.sin(y * 0.029 - frame / 80) * 9;
      pts.push([boundary(y) + wob, y]);
    }
    return curve(pts);
  }, [boundary, frame]);

  const schools = useMemo(
    () => [
      { seed: 3, cx: 236, cy: 800, ax: 108, ay: 96, len: 64, count: 7, side: -1, speed: 0.42 },
      { seed: 8, cx: 244, cy: 1180, ax: 96, ay: 120, len: 78, count: 6, side: -1, speed: 0.36 },
      { seed: 14, cx: 796, cy: 1020, ax: 92, ay: 110, len: 70, count: 6, side: 1, speed: 0.4 },
      { seed: 21, cx: 828, cy: 1430, ax: 80, ay: 96, len: 58, count: 5, side: 1, speed: 0.48 },
    ],
    [],
  );

  const fish = useMemo(
    () =>
      schools.flatMap((s, si) => {
        const rnd = seeded(s.seed);
        return Array.from({ length: s.count }, (_, i) => ({
          ...s,
          si,
          i,
          ph: rnd() * Math.PI * 2,
          amp: 0.55 + rnd() * 0.7,
          off: (rnd() - 0.5) * 90,
          bob: (rnd() - 0.5) * 60,
          scale: 0.7 + rnd() * 0.6,
          p: 0.9 + rnd() * 0.22,
        }));
      }),
    [schools],
  );

  return (
    <Stage cam={cam} background="#03131A">
      {/* --- water masses ------------------------------------------------ */}
      <Layer p={0.94} dof={0.6}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <WaterColumn
            frame={frame}
            boundary={boundary}
            atlantic={['#0D5C63', '#1E8F94', '#5FC4C0']}
            mediterranean={['#061A3A', '#0B2C5E', '#1E5A96']}
          />
          {/* depth haze and light shafts from the surface */}
          <defs>
            <radialGradient id="hazeAtl" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#7FDFD6" stopOpacity={0.22} />
              <stop offset="60%" stopColor="#2C8B8C" stopOpacity={0.08} />
              <stop offset="100%" stopColor="#082125" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="hazeMed" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#5C9BD8" stopOpacity={0.2} />
              <stop offset="62%" stopColor="#17427C" stopOpacity={0.07} />
              <stop offset="100%" stopColor="#04122C" stopOpacity={0} />
            </radialGradient>
            <linearGradient id="shaft" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E8FEFF" stopOpacity={0.4} />
              <stop offset="55%" stopColor="#BEF0F5" stopOpacity={0.12} />
              <stop offset="100%" stopColor="#9FE4EE" stopOpacity={0} />
            </linearGradient>
          </defs>
          <ellipse cx={230} cy={620} rx={420} ry={520} fill="url(#hazeAtl)" />
          <ellipse cx={830} cy={880} rx={400} ry={560} fill="url(#hazeMed)" />
          {[
            [130, 74, 210],
            [300, 96, 260],
            [452, 62, 200],
            [720, 84, 240],
            [880, 66, 190],
          ].map(([x, w, h], i) => (
            <path
              key={`sh${i}`}
              d={`M ${x} -40 L ${x + w} -40 L ${x + w + h * 0.42} ${h + 420} L ${x + h * 0.18} ${h + 420} Z`}
              fill="url(#shaft)"
              opacity={0.5 - i * 0.05}
            />
          ))}
          {/* the front itself */}
          <path d={frontPath} fill="none" stroke="#CFF6F8" strokeWidth={16} opacity={0.12} filter="url(#soft)" />
          <path d={frontPath} fill="none" stroke="#EAFDFF" strokeWidth={3.4} opacity={0.34} />

          {/* surface, seen from below */}
          <path d={curve([[-40, 60], [300, 30], [700, 74], [1120, 40]], false)} stroke="#CFEFF7" strokeWidth={9} fill="none" opacity={0.3} filter="url(#paintFine)" />
          <path d={curve([[-40, 96], [400, 60], [760, 110], [1120, 76]], false)} stroke="#A8E4EE" strokeWidth={16} fill="none" opacity={0.14} filter="url(#soft)" />
          {/* the Camarinal sill: a wide, softly shaded sea floor, not a black blob */}
          <defs>
            <linearGradient id="sillFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#123033" />
              <stop offset="42%" stopColor="#0C2226" />
              <stop offset="100%" stopColor="#061114" />
            </linearGradient>
            <linearGradient id="sillCrest" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#264E50" stopOpacity={0} />
              <stop offset="38%" stopColor="#4E8586" stopOpacity={0.5} />
              <stop offset="72%" stopColor="#356062" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#1B3839" stopOpacity={0} />
            </linearGradient>
          </defs>
          <path
            d={curve([[-60, 1960], [-40, 1720], [140, 1610], [360, 1626], [520, 1700], [700, 1656], [900, 1604], [1120, 1688], [1120, 1980], [-60, 1980]], true)}
            fill="url(#sillFill)"
          />
          <path
            d={curve([[-40, 1720], [140, 1610], [360, 1626], [520, 1700], [700, 1656], [900, 1604], [1120, 1688]], false)}
            stroke="url(#sillCrest)"
            strokeWidth={7}
            fill="none"
          />
          <path
            d={curve([[120, 1640], [200, 1700], [280, 1780]], false)}
            stroke="#0A1C1F"
            strokeWidth={2.4}
            fill="none"
            opacity={0.5}
          />
          <path
            d={curve([[760, 1660], [840, 1730], [930, 1810]], false)}
            stroke="#0A1C1F"
            strokeWidth={2.2}
            fill="none"
            opacity={0.45}
          />
        </svg>
      </Layer>

      {/* --- fish, steered off the front --------------------------------- */}
      {[0.98, 1.06].map((layerP, li) => (
        <Layer key={li} p={layerP} dof={li === 0 ? 1.6 : 0.4}>
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
            {fish
              .filter((f) => (li === 0 ? f.p < 1.02 : f.p >= 1.02))
              .map((f) => {
                const phase = t * f.speed + f.ph;
                const path = fishPath({ ...f, t });
                const y = path.y;
                const { x: steered, pushed } = steerFish(path.x, y, f.side as 1 | -1);
                const squeeze = clamp01((Math.abs(path.x - steered) - 8) / 70);
                const x = Math.min(1030, Math.max(50, steered - f.side * (1 - squeeze) * 18));
                const vx = Math.cos(phase) * f.ax * f.amp + (pushed ? (path.x - steered) * -f.side : 0);
                const flip = vx < 0;
                return (
                  <Fish
                    key={`${f.si}-${f.i}`}
                    x={x}
                    y={y}
                    len={f.len * f.scale}
                    phase={phase * 2.6}
                    flip={f.side > 0 ? !flip : flip}
                    body={f.side > 0 ? ['#1E3B57', '#5F87AC'] : ['#1D4A47', '#63A29B']}
                    fin={f.side > 0 ? '#3C5C7A' : '#3F6F69'}
                    opacity={0.82}
                    detail={f.scale > 0.86 ? 1 : 0.5}
                  />
                );
              })}
          </svg>
        </Layer>
      ))}

      {/* --- suspended matter and bubbles -------------------------------- */}
      <Layer p={1.2} dof={2}>
        <Bubbles count={18} seed={11} area={[70, 1500, 940, 380]} tint="#D6F2F8" />
        <Dust count={30} seed={23} width={1080} height={1700} size={1.8} tint="#CFEFF6" speed={0.16} top={80} opacity={0.3} />
      </Layer>

      {/* --- archival ship card ----------------------------------------- */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 232,
          padding: '18px 22px',
          border: '1px solid rgba(236,214,176,0.45)',
          background: 'rgba(10,14,18,0.34)',
          opacity: smooth(clamp01((frame - D * 0.5) / 22)),
          transform: `translateY(${(1 - smooth(clamp01((frame - D * 0.5) / 22))) * 10}px)`,
        }}
      >
        <svg width={168} height={76} viewBox="0 0 168 76" style={{ display: 'block', marginBottom: 10 }}>
          <g stroke="#E8D6B4" strokeWidth={1.2} fill="none" opacity={0.82}>
            <path d={curve([[6, 54], [40, 52], [120, 52], [160, 54], [150, 62], [20, 62]], true)} />
            <path d={curve([[52, 52], [56, 30], [110, 28], [116, 52]], false)} />
            <path d="M 84 28 L 84 8" />
            <path d={curve([[84, 10], [110, 16], [84, 22]], false)} />
            <path d="M 20 66 L 160 66" strokeDasharray="4 6" opacity={0.6} />
          </g>
        </svg>
        <div
          style={{
            fontFamily: 'ui-sans-serif, system-ui, sans-serif',
            fontSize: 16,
            letterSpacing: 4.4,
            color: 'rgba(244,226,196,0.92)',
            textTransform: 'uppercase',
          }}
        >
          1873 · Challenger
        </div>
        <div style={{ marginTop: 6, fontSize: 12.5, letterSpacing: 2.6, color: 'rgba(238,220,190,0.6)' }}>
          EKSPEDISI PENGUKURAN LAUT
        </div>
      </div>

      <Badge label="Selat Gibraltar" sub="DUA LAUT, SATU AMBANG" top={250} at={D * 0.2} />
      <Halation x={520} y={420} r={760} color="#9FE0E8" strength={0.12} />
      <CaptionScrim />
      <Vignette strength={0.38} />
      <Captions narration="y5" lead={lead} voFrames={vo} />
    </Stage>
  );
};

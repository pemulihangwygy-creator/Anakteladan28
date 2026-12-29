import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage, Layer, camPath, drift } from '../stage/rig';
import { CaptionScrim, Captions, Vignette, wordAt } from '../stage/chrome';
import { Badge } from '../stage/art/surface';
import { CloudBank } from '../stage/art/nature';
import { blob, curve, Pt, ribbon } from '../stage/art/ink';
import { clamp01, seeded, smooth } from '../stage/motion';
import type { SceneProps } from './types';

/**
 * Shot 07 — the water cycle, one continuous cutaway: cracked earth, the river,
 * the sea, vapour rising off it, the cloud deck, rain falling in three depths,
 * and the aquifer taking the water back underground. Four callouts land on the
 * exact frames the narration says their words.
 */

const GROUND = 1500;

const Callout: React.FC<{
  x: number;
  y: number;
  n: number;
  label: string;
  at: number;
  frame: number;
  icon: 'sun' | 'cloud' | 'rain' | 'soil';
  tint?: string;
}> = ({ x, y, n, label, at, frame, icon, tint = '#FFE0B4' }) => {
  const t = smooth(clamp01((frame - at) / 14));
  if (t <= 0.001) return null;
  return (
    <g opacity={t} transform={`translate(${x} ${y}) translate(${(1 - t) * 14} 0)`}>
      <circle cx={0} cy={0} r={23} fill="rgba(8,10,14,0.5)" stroke={tint} strokeWidth={1.3} opacity={0.95} />
      <g stroke={tint} strokeWidth={1.7} fill="none" strokeLinecap="round">
        {icon === 'sun' ? (
          <>
            <circle cx={0} cy={0} r={7} />
            {[-1, 0, 1].map((i) => (
              <path key={i} d={`M ${-13} ${i * 8 + 2} L ${-9} ${i * 5 + 1}`} />
            ))}
            <path d="M 9 -6 L 15 -11" />
          </>
        ) : null}
        {icon === 'cloud' ? (
          <path d={curve([[-12, 4], [-8, -6], [0, -7], [6, -4], [12, 2], [7, 7], [-7, 7]], true)} />
        ) : null}
        {icon === 'rain' ? (
          <>
            <path d="M -9 -6 L -12 4" />
            <path d="M 0 -8 L -3 4" />
            <path d="M 9 -6 L 6 4" />
          </>
        ) : null}
        {icon === 'soil' ? (
          <>
            <path d="M -10 -6 L 0 -1 L 10 -8" />
            <path d="M -10 2 L 0 7 L 10 0" opacity={0.7} />
          </>
        ) : null}
      </g>
      <text
        x={38}
        y={2}
        fill={tint}
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize={23}
        fontWeight={700}
        letterSpacing={1.2}
        style={{ textShadow: '0 2px 10px rgba(0,0,0,0.85)' }}
      >
        {n}. {label}
      </text>
    </g>
  );
};

export const Y7: React.FC<SceneProps> = ({ lead, vo, D }) => {
  const frame = useCurrentFrame();
  const cam = drift(
    camPath(frame, [
      { at: 0, px: 26, py: 40, zoom: 1.08, rot: 0.15 },
      { at: D * 0.5, px: 0, py: 0, zoom: 1.02, rot: 0 },
      { at: D, px: -26, py: -36, zoom: 0.98, rot: -0.2 },
    ]),
    frame,
    4.6,
    3,
  );

  const t = frame / 60;
  const rise = clamp01(frame / D);

  const drops = useMemo(() => {
    const rnd = seeded(17);
    return Array.from({ length: 3 }, (_, depth) =>
      Array.from({ length: 26 - depth * 6 }, () => ({
        x: rnd() * 1220 - 70,
        y: rnd() * 900,
        len: 26 + depth * 34 + rnd() * 26,
        speed: 7 + depth * 7 + rnd() * 5,
        o: 0.22 + depth * 0.2 + rnd() * 0.14,
        w: 1 + depth * 0.8,
      })),
    );
  }, []);

  const cracks = useMemo(() => {
    const rnd = seeded(31);
    const out: string[] = [];
    for (let i = 0; i < 26; i += 1) {
      const x = rnd() * 700;
      const y = GROUND + 30 + rnd() * 300;
      const spine: Pt[] = [[x, y]];
      let cx = x;
      let cy = y;
      for (let k = 0; k < 4; k += 1) {
        cx += (rnd() - 0.5) * 70;
        cy += 18 + rnd() * 26;
        spine.push([cx, cy]);
      }
      out.push(ribbon(spine, spine.map((_, k) => 2.4 - k * 0.4)));
    }
    return out;
  }, []);

  const aquifer = useMemo(() => {
    const rnd = seeded(43);
    return Array.from({ length: 9 }, (_, i) => ({
      x: 120 + i * 110,
      y: GROUND + 150 + rnd() * 120,
      d: 20 + rnd() * 40,
    }));
  }, []);

  const at = (w: string) => wordAt('y7', w, lead, vo);

  return (
    <Stage cam={cam} background="#0A1016">
      {/* --- sky and cloud deck ----------------------------------------- */}
      <Layer p={0.16} dof={2.4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="sky7" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#101C2C" />
              <stop offset="38%" stopColor="#2A3A50" />
              <stop offset="66%" stopColor="#6A6472" />
              <stop offset="86%" stopColor="#A98A78" />
              <stop offset="100%" stopColor="#C79A74" />
            </linearGradient>
          </defs>
          <rect width={1080} height={GROUND + 40} fill="url(#sky7)" />
          <circle cx={250} cy={640} r={90} fill="#FFE1B0" opacity={0.4} filter="url(#bloomSoft)" />
        </svg>
      </Layer>

      <Layer p={0.3} dof={1.6}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <CloudBank y={620} height={200} seed={4} lit="#C9D4E2" belly="#54627A" count={6} drift={Math.sin(t * 0.1) * 18} opacity={0.75} />
          <CloudBank y={520} height={240} seed={9} lit="#DDE6F0" belly="#68758C" count={5} drift={Math.cos(t * 0.08) * 26} opacity={0.9} />
        </svg>
      </Layer>

      {/* --- rain, three depths ----------------------------------------- */}
      <Layer p={0.5} blend="screen">
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {drops.map((layer, di) =>
            layer.map((d, i) => {
              const fall = ((t * d.speed + d.y) % 1000) + 260;
              const x = d.x + fall * 0.16;
              return (
                <path
                  key={`${di}-${i}`}
                  d={`M ${x} ${fall} L ${x - d.len * 0.16} ${fall + d.len}`}
                  stroke="#CFE6F4"
                  strokeWidth={d.w}
                  strokeLinecap="round"
                  opacity={d.o * (0.6 + 0.4 * rise)}
                />
              );
            }),
          )}
        </svg>
      </Layer>

      {/* --- landscape --------------------------------------------------- */}
      <Layer p={1} dof={0.4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="soilG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4A3A26" />
              <stop offset="26%" stopColor="#3A2C1C" />
              <stop offset="100%" stopColor="#191108" />
            </linearGradient>
            <linearGradient id="seaG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2E6E7E" />
              <stop offset="100%" stopColor="#123A4A" />
            </linearGradient>
            <linearGradient id="greenG" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4A3A22" />
              <stop offset="46%" stopColor="#3E5230" />
              <stop offset="100%" stopColor="#26381E" />
            </linearGradient>
          </defs>
          {/* far ridge */}
          <path d={curve([[-60, GROUND - 150], [180, GROUND - 250], [420, GROUND - 170], [700, GROUND - 250], [1140, GROUND - 150], [1140, GROUND], [-60, GROUND]], true)} fill="#2A3A44" opacity={0.9} />
          {/* sea in the middle distance */}
          <path d={curve([[380, GROUND - 10], [700, GROUND - 34], [1140, GROUND - 14], [1140, GROUND + 6], [380, GROUND + 6]], true)} fill="url(#seaG)" />
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={curve([[400 + i * 6, GROUND - 14 + i * 2], [700, GROUND - 26 + i * 3], [1120, GROUND - 8 + i * 2]], false)}
              stroke="#9FE0E8"
              strokeWidth={1.6}
              fill="none"
              opacity={0.18}
            />
          ))}
          {/* land */}
          <path d={curve([[-60, GROUND - 20], [200, GROUND - 40], [380, GROUND - 18], [380, GROUND + 10], [-60, GROUND + 10]], true)} fill="url(#greenG)" />
          <path d={curve([[-60, GROUND], [1140, GROUND], [1140, 1980], [-60, 1980]], true)} fill="url(#soilG)" />
          {/* river cutting back to the sea */}
          <path
            d={curve([[240, GROUND], [300, GROUND + 40], [420, GROUND + 20], [520, GROUND + 60], [620, GROUND + 30], [700, GROUND + 10], [700, GROUND - 10]], false)}
            stroke="#2E6E7E"
            strokeWidth={26}
            fill="none"
            opacity={0.9}
            strokeLinecap="round"
          />
          <path
            d={curve([[240, GROUND], [300, GROUND + 40], [420, GROUND + 20], [520, GROUND + 60], [620, GROUND + 30], [700, GROUND + 10]], false)}
            stroke="#8FD8E0"
            strokeWidth={3}
            fill="none"
            opacity={0.4}
          />
          {/* cracked earth */}
          {cracks.map((c, i) => (
            <path key={i} d={c} fill="#1A120A" opacity={0.6} />
          ))}
          {/* aquifer: strata and percolation */}
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={curve([[-60, GROUND + 120 + i * 78], [300, GROUND + 108 + i * 78], [700, GROUND + 132 + i * 78], [1140, GROUND + 116 + i * 78]], false)}
              stroke={i === 1 ? '#7FB6C4' : '#2A1E12'}
              strokeWidth={i === 1 ? 10 : 16}
              fill="none"
              opacity={i === 1 ? 0.4 : 0.7}
            />
          ))}
          {aquifer.map((a, i) => {
            const p = (frame / 90 + i * 0.4) % 1;
            return (
              <g key={i} opacity={0.5 * (1 - p)}>
                <ellipse cx={a.x} cy={a.y + p * 60} rx={a.d} ry={a.d * 0.34} fill="none" stroke="#9FE0E8" strokeWidth={2} />
              </g>
            );
          })}
        </svg>
      </Layer>

      {/* --- vapour curls ------------------------------------------------ */}
      <Layer p={1.1} dof={1.4}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: 7 }, (_, i) => {
            const rnd = seeded(i + 51);
            const x0 = 420 + i * 90 + rnd() * 30;
            const t0 = (frame / 120 + i * 0.15) % 1;
            const y = GROUND - 40 - t0 * 520;
            const amp = 26 + i * 4;
            const spine: Pt[] = Array.from({ length: 6 }, (_, k) => [
              x0 + Math.sin(t0 * 5 + k * 0.8 + i) * amp,
              y - k * 34,
            ] as Pt);
            return (
              <path
                key={i}
                d={ribbon(spine, spine.map((_, k) => 16 - k * 2.4))}
                fill="#DDEBF2"
                opacity={0.16 * (1 - t0)}
                filter="url(#soft)"
              />
            );
          })}
        </svg>
      </Layer>

      {/* --- splash ripples on the ground -------------------------------- */}
      <Layer p={1.12} blend="screen">
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: 14 }, (_, i) => {
            const rnd = seeded(i + 71);
            const p = (frame / 46 + rnd()) % 1;
            const x = 60 + rnd() * 980;
            const y = GROUND + 6 + rnd() * 40;
            return <ellipse key={i} cx={x} cy={y} rx={6 + p * 34} ry={2 + p * 10} fill="none" stroke="#CFEAF2" strokeWidth={1.5} opacity={0.34 * (1 - p)} />;
          })}
        </svg>
      </Layer>

      {/* --- callouts ---------------------------------------------------- */}
      <Layer p={1.02}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <Callout x={92} y={620} n={1} label="Penguapan" at={at('penguapan')} frame={frame} icon="sun" />
          <Callout x={92} y={780} n={2} label="Kondensasi" at={at('kondensasi')} frame={frame} icon="cloud" />
          <Callout x={92} y={980} n={3} label="Presipitasi" at={at('presipitasi')} frame={frame} icon="rain" tint="#CDE9F4" />
          <Callout x={92} y={1250} n={4} label="Penyerapan" at={at('penyerapan')} frame={frame} icon="soil" tint="#BFE6D2" />
        </svg>
      </Layer>

      <Badge label="Siklus air" sub="EMPAT LANGKAH" side="right" top={250} at={D * 0.12} />
      <CaptionScrim />
      <Vignette strength={0.4} />
      <Captions narration="y7" lead={lead} voFrames={vo} />
    </Stage>
  );
};

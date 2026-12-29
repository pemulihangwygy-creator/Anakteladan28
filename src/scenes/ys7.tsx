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
      Array.from({ length: 52 - depth * 12 }, () => ({
        x: rnd() * 1220 - 70,
        y: rnd() * 900,
        len: 40 + depth * 46 + rnd() * 34,
        speed: 7 + depth * 7 + rnd() * 5,
        o: 0.16 + depth * 0.16 + rnd() * 0.12,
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
      <Layer p={0.9} dof={0.6}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="soilG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4E3A22" />
              <stop offset="18%" stopColor="#3A2A18" />
              <stop offset="56%" stopColor="#251809" />
              <stop offset="100%" stopColor="#120B05" />
            </linearGradient>
            <linearGradient id="seaG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3E8494" />
              <stop offset="60%" stopColor="#1E5468" />
              <stop offset="100%" stopColor="#0C2A38" />
            </linearGradient>
            <linearGradient id="landG" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6A5A32" />
              <stop offset="34%" stopColor="#4A5A30" />
              <stop offset="100%" stopColor="#2E4622" />
            </linearGradient>
            <clipPath id="landClip">
              <path d={curve([[-60, GROUND - 28], [220, GROUND - 54], [420, GROUND - 22], [700, GROUND - 40], [1140, GROUND - 16], [1140, 1980], [-60, 1980]], true)} />
            </clipPath>
          </defs>

          {/* far ridge, veiled */}
          <g opacity={0.9}>
            <path d={curve([[-60, GROUND - 120], [140, GROUND - 236], [340, GROUND - 150], [560, GROUND - 240], [800, GROUND - 140], [1140, GROUND - 200], [1140, GROUND], [-60, GROUND]], true)} fill="#38424E" />
            <path d={curve([[-60, GROUND - 60], [200, GROUND - 150], [460, GROUND - 86], [760, GROUND - 160], [1140, GROUND - 90], [1140, GROUND], [-60, GROUND]], true)} fill="#2A3540" />
          </g>

          {/* the sea, right half */}
          <path d={curve([[560, GROUND - 22], [860, GROUND - 30], [1140, GROUND - 20], [1140, GROUND + 8], [560, GROUND + 8]], true)} fill="url(#seaG)" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d={curve([[560 + i * 10, GROUND - 16 + i * 2.2], [820, GROUND - 24 + i * 2.4], [1140, GROUND - 14 + i * 2]], false)}
              stroke="#A8E6EC"
              strokeWidth={1.4}
              fill="none"
              opacity={0.1 + i * 0.012}
            />
          ))}
          {/* sun glitter */}
          <path d={curve([[900, GROUND - 24], [1000, GROUND - 26], [1080, GROUND - 22]], false)} stroke="#FFF0CE" strokeWidth={3} fill="none" opacity={0.5} filter="url(#bloomTight)" />

          {/* the land mass: dry earth turning green, with the river cut into it */}
          <path
            d={curve([[-60, GROUND - 28], [220, GROUND - 54], [420, GROUND - 22], [700, GROUND - 40], [1140, GROUND - 16], [1140, 1980], [-60, 1980]], true)}
            fill="url(#landG)"
          />
          <path d={curve([[-60, GROUND - 28], [220, GROUND - 54], [420, GROUND - 22], [700, GROUND - 40], [1140, GROUND - 16]], false)} stroke="#8FA05A" strokeWidth={5} fill="none" opacity={0.4} />
          {/* the river: a band with banks, running from the hills into the sea */}
          <path
            d={curve([[-40, GROUND - 46], [180, GROUND - 40], [330, GROUND - 14], [470, GROUND - 18], [560, GROUND - 26], [620, GROUND - 22]], false)}
            stroke="#0C2A38"
            strokeWidth={30}
            fill="none"
            strokeLinecap="round"
            opacity={0.9}
          />
          <path
            d={curve([[-40, GROUND - 46], [180, GROUND - 40], [330, GROUND - 14], [470, GROUND - 18], [560, GROUND - 26], [620, GROUND - 22]], false)}
            stroke="#5FA8B8"
            strokeWidth={18}
            fill="none"
            strokeLinecap="round"
            opacity={0.7}
          />
          <path
            d={curve([[-40, GROUND - 46], [180, GROUND - 40], [330, GROUND - 14], [470, GROUND - 18], [560, GROUND - 26], [620, GROUND - 22]], false)}
            stroke="#CFEFF4"
            strokeWidth={2.4}
            fill="none"
            opacity={0.45}
          />

          {/* soil cutaway below the ground line */}
          <path d={curve([[-60, GROUND], [1140, GROUND], [1140, 1980], [-60, 1980]], true)} fill="url(#soilG)" />
          <g clipPath="url(#landClip)">
            {cracks.map((c, i) => (
              <path key={i} d={c} fill="#120A04" opacity={0.45} />
            ))}
          </g>
          {/* strata + aquifer */}
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={curve([[-60, GROUND + 96 + i * 84], [300, GROUND + 84 + i * 84], [700, GROUND + 108 + i * 84], [1140, GROUND + 92 + i * 84]], false)}
              stroke="#2A1D10"
              strokeWidth={18}
              fill="none"
              opacity={0.6}
            />
          ))}
          <path
            d={curve([[-60, GROUND + 180], [300, GROUND + 168], [700, GROUND + 192], [1140, GROUND + 176]], false)}
            stroke="#4A8494"
            strokeWidth={26}
            fill="none"
            opacity={0.35}
          />
          <path
            d={curve([[-60, GROUND + 180], [300, GROUND + 168], [700, GROUND + 192], [1140, GROUND + 176]], false)}
            stroke="#BFE9F0"
            strokeWidth={3}
            fill="none"
            opacity={0.3}
          />
          {aquifer.map((a, i) => {
            const p = (frame / 110 + i * 0.4) % 1;
            return (
              <g key={i} opacity={0.55 * (1 - p)}>
                <ellipse cx={a.x} cy={a.y + p * 70} rx={a.d} ry={a.d * 0.3} fill="none" stroke="#9FE0E8" strokeWidth={2} />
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

import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { C, M } from '../theme';
import { SANS } from '../fonts';
import { ChapterTag, FooterMark, MaskText, NoteLine, Paper, Watermark } from '../primitives';
import { Callout, FactNumeral, VersePlate, WaterCyclePlate } from './visuals';
import { useScene } from './beats';

const STEPS = [
  { k: 'Penguapan', v: 'air naik' },
  { k: 'Kondensasi', v: 'awan terbentuk' },
  { k: 'Presipitasi', v: 'hujan turun' },
  { k: 'Penyerapan', v: 'bumi menghijau' },
];

export const Y7: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(6, D * 0.86, 14, 18);
  const plate = beat(D * 0.42, D - 8, 16, 16);
  const steps = beat(12, D * 0.94, 14, 16);

  return (
    <AbsoluteFill>
      <Paper tone="light" />
      <ChapterTag chapter="Fakta 06" label="Siklus Air" delay={2} />

      <div style={{ position: 'absolute', top: 288, left: M.side }}>
        <FactNumeral value="06" label="Air" delay={4} size={142} />
      </div>

      <div style={{ position: 'absolute', top: 434, left: M.side, width: 904 }}>
        <MaskText delay={8} size={74} weight={700} lineHeight={1.06}>
          Air naik, turun,
        </MaskText>
        <MaskText delay={16} size={74} weight={700} lineHeight={1.06} color={C.gold}>
          lalu menghidupkan bumi.
        </MaskText>
      </div>

      <AbsoluteFill style={{ opacity: art }}>
        <div
          style={{
            position: 'absolute',
            top: 586,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <WaterCyclePlate tone="light" delay={2} width={790} />
        </div>

        <svg viewBox="0 0 1080 700" width={1080} height={700} style={{ position: 'absolute', top: 586, left: 0 }}>
          <Callout
            x={470}
            y={228}
            tx={196}
            ty={78}
            label="Awan"
            sub="kondensasi"
            progress={Math.min(1, frame / (D * 0.44))}
            align="left"
            size={22}
          />
          <Callout
            x={864}
            y={150}
            tx={1014}
            ty={318}
            label="Matahari"
            sub="penguapan" 
            progress={Math.min(1, (frame - D * 0.1) / (D * 0.36))}
            align="right"
            size={22}
          />
          <Callout
            x={430}
            y={470}
            tx={118}
            ty={560}
            label="Hujan"
            sub="presipitasi"
            progress={Math.min(1, (frame - D * 0.24) / (D * 0.34))}
            align="left"
            size={22}
          />
        </svg>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 1268, left: M.side, right: M.side, opacity: steps }}>
        <div style={{ display: 'flex', gap: 12 }}>
          {STEPS.map((s, i) => {
            const on = frame > 14 + i * (D * 0.12);
            return (
              <div
                key={s.k}
                style={{
                  flex: 1,
                  borderTop: `3px solid ${on ? C.gold : 'rgba(20,29,38,0.14)'}`,
                  paddingTop: 11,
                }}
              >
                <div
                  style={{
                    fontFamily: SANS,
                    fontSize: 16,
                    fontWeight: 800,
                    letterSpacing: 2.4,
                    color: on ? C.gold : C.inkMute,
                    opacity: on ? 1 : 0.45,
                  }}
                >
                  0{i + 1}
                </div>
                <div
                  style={{
                    fontFamily: SANS,
                    fontSize: 22,
                    fontWeight: 700,
                    letterSpacing: -0.3,
                    color: on ? C.ink : C.inkMute,
                    marginTop: 5,
                  }}
                >
                  {s.k}
                </div>
                <div
                  style={{
                    fontFamily: SANS,
                    fontSize: 17,
                    fontWeight: 500,
                    color: on ? C.inkMute : 'rgba(108,121,134,0.5)',
                    marginTop: 3,
                    opacity: interpolate(frame, [i * 8, i * 8 + 16], [0.3, 1], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    }),
                  }}
                >
                  {s.v}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: 'absolute', top: 1362, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. Az-Zumar · 39:21"
          quote="Allah menurunkan air dari langit, lalu mengalirkannya menjadi mata air di bumi."
          quoteSize={33}
          delay={2}
          width={904}
        />
      </div>

      <div style={{ position: 'absolute', top: 1600, left: M.side, opacity: plate }}>
        <NoteLine delay={10}>Urutan yang sama dipakai ayat ini: angin, awan, hujan, tumbuhan.</NoteLine>
      </div>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Fakta 06 · Air" right="7 / 9" delay={22} />
    </AbsoluteFill>
  );
};

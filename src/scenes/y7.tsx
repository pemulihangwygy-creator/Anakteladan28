import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { SANS } from '../fonts';
import { ChapterTag, FooterMark, MaskText, Paper, Watermark } from '../primitives';
import { FactNumeral, VersePlate, WaterCyclePlate } from './visuals';
import { useScene } from './beats';

const STEPS = ['Penguapan', 'Kondensasi', 'Presipitasi', 'Penyerapan'];

export const Y7: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(8, D * 0.8, 16, 20);
  const plate = beat(D * 0.46, D - 8, 18, 18);
  const steps = beat(14, D * 0.9, 16, 16);

  return (
    <AbsoluteFill>
      <Paper tone="light" />
      <ChapterTag chapter="Fakta 06" label="Siklus air" delay={2} />

      <div style={{ position: 'absolute', top: 286, left: M.side }}>
        <FactNumeral value="06" label="Air" delay={4} size={150} />
      </div>

      <div style={{ position: 'absolute', top: 448, left: M.side, width: 904 }}>
        <MaskText delay={8} size={78} weight={700} lineHeight={1.05}>
          Air naik, turun,
        </MaskText>
        <MaskText delay={16} size={78} weight={700} lineHeight={1.05} color={C.gold}>
          lalu menghidupkan bumi.
        </MaskText>
      </div>

      <AbsoluteFill style={{ opacity: art }}>
        <div
          style={{
            position: 'absolute',
            top: 606,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div style={{ width: 800 }}>
            <WaterCyclePlate tone="light" delay={2} />
          </div>
        </div>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 1300, left: M.side, right: M.side, opacity: steps }}>
        <div style={{ display: 'flex', gap: 14 }}>
          {STEPS.map((s, i) => {
            const on = frame > 20 + i * (D * 0.14);
            return (
              <div
                key={s}
                style={{
                  flex: 1,
                  borderTop: `3px solid ${on ? C.gold : 'rgba(20,29,38,0.16)'}`,
                  paddingTop: 12,
                }}
              >
                <div
                  style={{
                    fontFamily: SANS,
                    fontSize: 18,
                    fontWeight: 800,
                    letterSpacing: 2.6,
                    color: on ? C.gold : C.inkMute,
                    opacity: on ? 1 : 0.5,
                  }}
                >
                  0{i + 1}
                </div>
                <div
                  style={{
                    fontFamily: SANS,
                    fontSize: 23,
                    fontWeight: 700,
                    letterSpacing: -0.2,
                    color: on ? C.ink : C.inkMute,
                    marginTop: 6,
                  }}
                >
                  {s}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: 'absolute', top: 1420, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. Az-Zumar · 39:21"
          quote="Allah menurunkan air dari langit, lalu mengalirkannya menjadi mata air di bumi."
          quoteSize={38}
          delay={2}
          width={904}
        />
      </div>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Fakta 06 · Air" right="7 / 9" delay={24} />
    </AbsoluteFill>
  );
};

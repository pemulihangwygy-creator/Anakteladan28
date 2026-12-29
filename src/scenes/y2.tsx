import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { SANS } from '../fonts';
import {
  ChapterTag,
  FadeUp,
  FooterMark,
  MaskText,
  Paper,
  PushIn,
  Watermark,
} from '../primitives';
import {
  Callout,
  ChronologyRow,
  FactNumeral,
  FingerprintDial,
  HandOutline,
  VersePlate,
} from './visuals';
import { useScene } from './beats';

export const Y2: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(14, D * 0.72, 18, 20);
  const plate = beat(D * 0.34, D - 8, 18, 18);
  const chrono = beat(D * 0.62, D - 6, 16, 16);
  const pull = 1 + 0.03 * Math.min(1, frame / D);

  return (
    <AbsoluteFill>
      <Paper tone="light" />
      <ChapterTag chapter="Fakta 01" label="Ujung Jari" delay={2} />

      <div style={{ position: 'absolute', top: 286, left: M.side }}>
        <FactNumeral value="01" label="Sidik jari" delay={4} size={172} />
      </div>

      <div style={{ position: 'absolute', top: 470, left: M.side, width: 904 }}>
        <MaskText delay={8} size={84} weight={700} lineHeight={1.04}>
          Pola di ujung jarimu
        </MaskText>
        <MaskText delay={16} size={84} weight={700} lineHeight={1.04} color={C.gold}>
          tak pernah sama.
        </MaskText>
      </div>

      {/* main plate */}
      <AbsoluteFill style={{ opacity: art }}>
        <div
          style={{
            position: 'absolute',
            top: 700,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${pull})`,
          }}
        >
          <PushIn from={1} to={1.02} duration={D}>
            <FingerprintDial size={620} ridges={26} delay={8} />
          </PushIn>
        </div>

        <div style={{ position: 'absolute', top: 780, left: M.side - 30, opacity: 0.9 }}>
          <HandOutline width={330} progress={1} />
        </div>

        <svg
          viewBox="0 0 1080 700"
          width="100%"
          style={{ position: 'absolute', top: 690, left: 0, pointerEvents: 'none' }}
        >
          <Callout
            x={790}
            y={980 - 690}
            tx={1010}
            ty={150}
            label="1880"
            sub="Faulds, Nature"
            progress={Math.min(1, frame / (D * 0.4))}
            align="right"
          />
          <Callout
            x={300}
            y={1180 - 690}
            tx={70}
            ty={520}
            label="Ridge"
            sub="pola ganda"
            progress={Math.min(1, frame / (D * 0.5))}
            align="left"
          />
        </svg>
      </AbsoluteFill>

      {/* chronology */}
      <div style={{ position: 'absolute', top: 1330, left: M.side, opacity: chrono }}>
        <ChronologyRow
          width={904}
          items={[
            { year: '610', label: 'Al-Qur’an diturunkan' },
            { year: '1880', label: 'Sains memastikan' },
          ]}
          activeIndex={frame > D * 0.72 ? 1 : 0}
          delay={0}
          tone="light"
        />
      </div>

      {/* verse plate */}
      <div style={{ position: 'absolute', top: 1470, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. Al-Qiyamah · 75:3–4"
          quote="Apakah manusia mengira Kami tidak akan mengumpulkan tulang belulangnya? Bahkan Kami mampu menyusun kembali ujung jarinya."
          quoteSize={40}
          delay={2}
          width={904}
        />
      </div>

      <div style={{ position: 'absolute', top: 190, right: M.side }}>
        <FadeUp delay={26} size={20} color={C.inkMute} style={{ fontFamily: SANS, letterSpacing: 2.4, fontWeight: 700, textTransform: 'uppercase' }}>
          identitas
        </FadeUp>
      </div>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Fakta 01 · Sidik jari" right="2 / 9" delay={24} />
    </AbsoluteFill>
  );
};

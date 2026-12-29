import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { SANS } from '../fonts';
import {
  ChapterTag,
  DiagramLabel,
  FooterMark,
  MaskText,
  NoteLine,
  Paper,
  PushIn,
  StatStrip,
  Watermark,
} from '../primitives';
import { Callout, FactNumeral, FingerprintDial, VersePlate } from './visuals';
import { useScene } from './beats';

export const Y2: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(10, D * 0.8, 16, 18);
  const plate = beat(D * 0.3, D - 8, 16, 16);
  const stats = beat(D * 0.62, D - 6, 14, 16);

  return (
    <AbsoluteFill>
      <Paper tone="light" />
      <ChapterTag chapter="Fakta 01" label="Ujung Jari" delay={2} />

      <div style={{ position: 'absolute', top: 288, left: M.side }}>
        <FactNumeral value="01" label="Sidik jari" delay={4} size={142} />
      </div>

      <div style={{ position: 'absolute', top: 434, left: M.side, width: 904 }}>
        <MaskText delay={8} size={76} weight={700} lineHeight={1.06}>
          Pola di ujung jarimu
        </MaskText>
        <MaskText delay={16} size={76} weight={700} lineHeight={1.06} color={C.gold}>
          tak pernah sama.
        </MaskText>
      </div>

      {/* evidence plate */}
      <AbsoluteFill style={{ opacity: art }}>
        <div
          style={{
            position: 'absolute',
            top: 636,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <PushIn from={1.02} to={1} duration={D}>
            <FingerprintDial size={616} ridges={26} delay={6} />
          </PushIn>
        </div>

        <svg viewBox="0 0 1080 640" width={1080} height={640} style={{ position: 'absolute', top: 636, left: 0 }}>
          <Callout
            x={800}
            y={300}
            tx={1014}
            ty={110}
            label="1880"
            sub="Faulds, Nature"
            progress={Math.min(1, frame / (D * 0.42))}
            align="right"
            size={24}
          />
          <Callout
            x={286}
            y={470}
            tx={66}
            ty={586}
            label="Ridges"
            sub="pola ganda"
            progress={Math.min(1, (frame - D * 0.14) / (D * 0.4))}
            align="left"
            size={24}
          />
        </svg>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 1290, left: M.side, opacity: stats }}>
        <StatStrip
          width={904}
          delay={0}
          items={[
            { value: '1 : 64 milyar', label: 'peluang dua sidik jari sama' },
            { value: '> 50', label: 'ciri khas per ujung jari' },
            { value: '1880', label: 'diakui ilmu forensik' },
          ]}
        />
      </div>

      <div style={{ position: 'absolute', top: 1420, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. Al-Qiyamah · 75:3–4"
          quote="Apakah manusia mengira Kami tidak akan mengumpulkan tulang belulangnya? Bahkan Kami mampu menyusun kembali ujung jarinya."
          quoteSize={33}
          delay={2}
          width={904}
        />
      </div>

      <div style={{ position: 'absolute', top: 1690, left: M.side, opacity: plate }}>
        <NoteLine delay={10}>Ayat turun abad ke-7. Sains memastikan pola ini abad ke-19.</NoteLine>
      </div>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Fakta 01 · Sidik jari" right="2 / 9" delay={22} />
    </AbsoluteFill>
  );
};

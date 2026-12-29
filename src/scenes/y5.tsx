import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { SANS } from '../fonts';
import { ChapterTag, FooterMark, MaskText, NoteLine, Paper, StatStrip, Watermark } from '../primitives';
import { Callout, FactNumeral, TwoSeasPlate, VersePlate } from './visuals';
import { useScene } from './beats';

export const Y5: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(6, D * 0.84, 14, 18);
  const plate = beat(D * 0.38, D - 8, 16, 16);
  const stats = beat(D * 0.66, D - 6, 14, 16);

  return (
    <AbsoluteFill>
      <Paper tone="light" />
      <ChapterTag chapter="Fakta 04" label="Dua Laut" delay={2} />

      <div style={{ position: 'absolute', top: 288, left: M.side }}>
        <FactNumeral value="04" label="Dua laut" delay={4} size={142} />
      </div>

      <div style={{ position: 'absolute', top: 434, left: M.side, width: 904 }}>
        <MaskText delay={8} size={74} weight={700} lineHeight={1.06}>
          Dua laut bertemu,
        </MaskText>
        <MaskText delay={16} size={74} weight={700} lineHeight={1.06} color={C.gold}>
          tapi tidak menyatu.
        </MaskText>
      </div>

      <AbsoluteFill style={{ opacity: art }}>
        <div
          style={{
            position: 'absolute',
            top: 596,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <TwoSeasPlate tone="light" delay={2} width={880} />
        </div>

        <svg viewBox="0 0 1080 720" width={1080} height={720} style={{ position: 'absolute', top: 596, left: 0 }}>
          <Callout
            x={252}
            y={164}
            tx={64}
            ty={44}
            label="Mediterania"
            sub="hangat · 38,5 ‰"
            progress={Math.min(1, frame / (D * 0.44))}
            align="left"
            size={22}
          />
          <Callout
            x={812}
            y={238}
            tx={1016}
            ty={140}
            label="Atlantik"
            sub="dingin · 35 ‰"
            progress={Math.min(1, (frame - D * 0.12) / (D * 0.36))}
            align="right"
            size={22}
          />
          <Callout
            x={466}
            y={382}
            tx={792}
            ty={520}
            label="Batas"
            sub="haloklin · 1873"
            progress={Math.min(1, (frame - D * 0.28) / (D * 0.32))}
            align="right"
            size={22}
          />
        </svg>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 1330, left: M.side, opacity: stats }}>
        <StatStrip
          width={904}
          delay={0}
          items={[
            { value: 'Δ 3,5 ‰', label: 'selisih kadar garam' },
            { value: '1873', label: 'ekspedisi Challenger' },
            { value: '2', label: 'laut, satu batas' },
          ]}
        />
      </div>

      <div style={{ position: 'absolute', top: 1440, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. Ar-Rahman · 55:19–20"
          quote="Dia membiarkan dua laut mengalir, keduanya bertemu. Di antara keduanya ada batas yang tidak dilampaui."
          quoteSize={32}
          delay={2}
          width={904}
        />
      </div>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Fakta 04 · Dua laut" right="5 / 9" delay={22} />
    </AbsoluteFill>
  );
};

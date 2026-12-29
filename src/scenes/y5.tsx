import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { SANS } from '../fonts';
import { ChapterTag, FooterMark, MaskText, Paper, Watermark } from '../primitives';
import { Callout, FactNumeral, TwoSeasPlate, VersePlate } from './visuals';
import { useScene } from './beats';

export const Y5: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(8, D * 0.76, 16, 22);
  const plate = beat(D * 0.42, D - 8, 18, 18);

  return (
    <AbsoluteFill>
      <Paper tone="light" />
      <ChapterTag chapter="Fakta 04" label="Dua Laut" delay={2} />

      <div style={{ position: 'absolute', top: 286, left: M.side }}>
        <FactNumeral value="04" label="Dua laut" delay={4} size={150} />
      </div>

      <div style={{ position: 'absolute', top: 448, left: M.side, width: 904 }}>
        <MaskText delay={8} size={78} weight={700} lineHeight={1.05}>
          Dua laut bertemu,
        </MaskText>
        <MaskText delay={16} size={78} weight={700} lineHeight={1.05} color={C.gold}>
          tapi tidak menyatu.
        </MaskText>
      </div>

      <AbsoluteFill style={{ opacity: art }}>
        <div
          style={{
            position: 'absolute',
            top: 620,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div style={{ width: 860 }}>
            <TwoSeasPlate tone="light" delay={2} />
          </div>
        </div>

        <svg viewBox="0 0 1080 800" width="100%" style={{ position: 'absolute', top: 620, left: 0 }}>
          <Callout
            x={250}
            y={210}
            tx={70}
            ty={70}
            label="Mediterania"
            sub="lebih hangat, lebih asin"
            progress={Math.min(1, frame / (D * 0.45))}
            align="left"
            size={23}
          />
          <Callout
            x={790}
            y={300}
            tx={1010}
            ty={190}
            label="Atlantik"
            sub="lebih dingin, lebih ringan"
            progress={Math.min(1, (frame - D * 0.12) / (D * 0.34))}
            align="right"
            size={23}
          />
          <Callout
            x={553}
            y={430}
            tx={806}
            ty={530}
            label="Batas"
            sub="haloklin · 1873"
            progress={Math.min(1, (frame - D * 0.3) / (D * 0.3))}
            align="right"
            size={23}
          />
        </svg>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 1345, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. Ar-Rahman · 55:19–20"
          quote="Dia membiarkan dua laut mengalir, keduanya bertemu. Di antara keduanya ada batas yang tidak dilampaui."
          quoteSize={37}
          delay={2}
          width={904}
        />
      </div>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Fakta 04 · Dua laut" right="5 / 9" delay={24} />
    </AbsoluteFill>
  );
};

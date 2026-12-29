import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { SANS } from '../fonts';
import { ChapterTag, Body, FooterMark, MaskText, Paper, Watermark } from '../primitives';
import { Callout, ElementCard, FactNumeral, StarCore, VersePlate } from './visuals';
import { useScene } from './beats';

export const Y3: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(10, D * 0.74, 18, 22);
  const plate = beat(D * 0.36, D - 8, 18, 18);
  const pulse = 1 + 0.014 * Math.sin(frame / 26);

  return (
    <AbsoluteFill>
      <Paper tone="ink" />
      <ChapterTag chapter="Fakta 02" label="Besi" delay={2} tone="ink" />

      <div style={{ position: 'absolute', top: 286, left: M.side }}>
        <FactNumeral value="02" label="Besi" delay={4} size={150} tone="ink" />
      </div>

      <div style={{ position: 'absolute', top: 452, left: M.side, width: 904 }}>
        <MaskText delay={8} size={80} weight={700} lineHeight={1.05} color={C.paper}>
          Besi tidak lahir
        </MaskText>
        <MaskText delay={16} size={80} weight={700} lineHeight={1.05} color={C.paper}>
          di bumi.
        </MaskText>
        <MaskText delay={26} size={80} weight={700} lineHeight={1.05} color={C.goldLight}>
          Ia turun dari bintang.
        </MaskText>
      </div>

      <AbsoluteFill style={{ opacity: art }}>
        <div
          style={{
            position: 'absolute',
            top: 690,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${pulse})`,
          }}
        >
          <StarCore size={700} tone="ink" delay={4} />
        </div>

        <div style={{ position: 'absolute', top: 700, right: M.side - 24 }}>
          <ElementCard tone="ink" delay={26} width={210} />
        </div>

        <svg viewBox="0 0 1080 700" width="100%" style={{ position: 'absolute', top: 690, left: 0 }}>
          <Callout
            x={540}
            y={350}
            tx={230}
            ty={96}
            label="Inti bintang"
            sub="fusi berlapis"
            progress={Math.min(1, frame / (D * 0.42))}
            tone="ink"
          />
          <Callout
            x={756}
            y={280}
            tx={960}
            ty={470}
            label="Supernova"
            sub="unsur berat terlempar"
            progress={Math.min(1, (frame - D * 0.18) / (D * 0.3))}
            tone="ink"
            align="right"
          />
        </svg>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 1470, left: M.side }}>
        <Body delay={Math.round(D * 0.5)} size={26} color="rgba(244,236,224,0.66)" style={{ maxWidth: 560, opacity: 0.9 }}>
          Besi hanya bisa ditempa di inti bintang bermassa besar — lalu tersebar lewat ledakan.
        </Body>
      </div>

      <div style={{ position: 'absolute', top: 1440, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. Al-Hadid · 57:25"
          quote="Dan Kami menurunkan besi yang memiliki kekuatan hebat dan banyak manfaat bagi manusia."
          note="Kata yang dipakai: anzala — menurunkan. Bukan khalaqa — menciptakan."
          quoteSize={38}
          delay={2}
          tone="ink"
          width={904}
        />
      </div>

      <Watermark tone="ink" opacity={0.6} />
      <FooterMark left="Fakta 02 · Besi" right="3 / 9" tone="ink" delay={24} />
    </AbsoluteFill>
  );
};

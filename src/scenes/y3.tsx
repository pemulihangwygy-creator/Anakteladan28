import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { SANS } from '../fonts';
import { ChapterTag, FooterMark, MaskText, NoteLine, Paper, StatStrip, Watermark } from '../primitives';
import { Callout, ElementCard, FactNumeral, StarCore, VersePlate } from './visuals';
import { useScene } from './beats';

export const Y3: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(8, D * 0.82, 16, 20);
  const plate = beat(D * 0.34, D - 8, 16, 16);
  const stats = beat(D * 0.64, D - 6, 14, 16);
  const pulse = 1 + 0.012 * Math.sin(frame / 28);

  return (
    <AbsoluteFill>
      <Paper tone="ink" />
      <ChapterTag chapter="Fakta 02" label="Besi" delay={2} tone="ink" />

      <div style={{ position: 'absolute', top: 288, left: M.side }}>
        <FactNumeral value="02" label="Besi" delay={4} size={142} tone="ink" />
      </div>

      <div style={{ position: 'absolute', top: 434, left: M.side, width: 904 }}>
        <MaskText delay={8} size={74} weight={700} lineHeight={1.08} color={C.paper}>
          Besi tidak lahir di bumi.
        </MaskText>
        <MaskText delay={18} size={74} weight={700} lineHeight={1.08} color={C.goldLight}>
          Ia turun dari bintang.
        </MaskText>
      </div>

      <AbsoluteFill style={{ opacity: art }}>
        <div
          style={{
            position: 'absolute',
            top: 668,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${pulse})`,
          }}
        >
          <StarCore size={560} tone="ink" delay={4} />
        </div>

        <div style={{ position: 'absolute', top: 674, right: M.side - 26 }}>
          <ElementCard tone="ink" delay={24} width={196} />
        </div>

        <svg viewBox="0 0 1080 600" width={1080} height={600} style={{ position: 'absolute', top: 668, left: 0 }}>
          <Callout
            x={540}
            y={290}
            tx={206}
            ty={78}
            label="Inti bintang"
            sub="fusi berlapis"
            progress={Math.min(1, frame / (D * 0.44))}
            tone="ink"
            size={24}
          />
          <Callout
            x={700}
            y={252}
            tx={986}
            ty={430}
            label="Supernova"
            sub="unsur berat terlempar"
            progress={Math.min(1, (frame - D * 0.16) / (D * 0.34))}
            tone="ink"
            align="right"
            size={24}
          />
        </svg>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 1264, left: M.side, opacity: stats }}>
        <StatStrip
          width={904}
          tone="ink"
          delay={0}
          items={[
            { value: '26', label: 'proton · lambang Fe' },
            { value: '1957', label: 'nukleosintesis B²FH' },
            { value: '~85 %', label: 'besi di inti bumi' },
          ]}
        />
      </div>

      <div style={{ position: 'absolute', top: 1380, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. Al-Hadid · 57:25"
          quote="Dan Kami menurunkan besi yang memiliki kekuatan hebat dan banyak manfaat bagi manusia."
          note="Kata yang dipakai: anzala — menurunkan. Bukan khalaqa — menciptakan."
          quoteSize={33}
          delay={2}
          tone="ink"
          width={904}
        />
      </div>

      <div style={{ position: 'absolute', top: 1652, left: M.side, opacity: plate }}>
        <NoteLine delay={10} tone="ink">
          Besi hanya bisa ditempa di inti bintang bermassa besar, lalu tersebar lewat ledakan.
        </NoteLine>
      </div>

      <Watermark tone="ink" opacity={0.6} />
      <FooterMark left="Fakta 02 · Besi" right="3 / 9" tone="ink" delay={22} />
    </AbsoluteFill>
  );
};

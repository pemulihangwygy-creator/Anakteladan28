import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { ChapterTag, Body, FooterMark, MaskText, Paper, Watermark } from '../primitives';
import { Callout, EraRuler, ExpandingUniverse, FactNumeral, VersePlate } from './visuals';
import { useScene } from './beats';

export const Y6: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(8, D * 0.78, 16, 22);
  const plate = beat(D * 0.44, D - 8, 18, 18);
  const ruler = beat(D * 0.6, D - 6, 16, 16);

  return (
    <AbsoluteFill>
      <Paper tone="ink" />
      <ChapterTag chapter="Fakta 05" label="Langit" delay={2} tone="ink" />

      <div style={{ position: 'absolute', top: 286, left: M.side }}>
        <FactNumeral value="05" label="Alam semesta" delay={4} size={150} tone="ink" />
      </div>

      <div style={{ position: 'absolute', top: 448, left: M.side, width: 904 }}>
        <MaskText delay={8} size={80} weight={700} lineHeight={1.05} color={C.paper}>
          Langit tidak diam.
        </MaskText>
        <MaskText delay={16} size={80} weight={700} lineHeight={1.05} color={C.goldLight}>
          Ia meluas.
        </MaskText>
      </div>

      <AbsoluteFill style={{ opacity: art }}>
        <div
          style={{
            position: 'absolute',
            top: 640,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <ExpandingUniverse tone="ink" delay={2} size={780} />
        </div>

        <svg viewBox="0 0 1080 760" width="100%" style={{ position: 'absolute', top: 640, left: 0 }}>
          <Callout
            x={540}
            y={380}
            tx={120}
            ty={130}
            label="Observer"
            sub="garis pandang kita"
            progress={Math.min(1, frame / (D * 0.4))}
            tone="ink"
            align="left"
            size={23}
          />
          <Callout
            x={820}
            y={250}
            tx={1010}
            ty={520}
            label="Menjauh"
            sub="1929 · Hubble"
            progress={Math.min(1, (frame - D * 0.2) / (D * 0.32))}
            tone="ink"
            align="right"
            size={23}
          />
        </svg>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 1330, left: M.side, opacity: ruler }}>
        <EraRuler
          width={860}
          labels={['1927 · Lemaître', '1929 · Hubble', '1998 · akselerasi']}
          activeIndex={frame > D * 0.78 ? 1 : 0}
          tone="ink"
        />
      </div>

      <div style={{ position: 'absolute', top: 1430, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. Adz-Dzariyat · 51:47"
          quote="Dan langit itu Kami bangun dengan kekuasaan, dan sesungguhnya Kami benar-benar meluaskannya."
          quoteSize={38}
          delay={2}
          tone="ink"
          width={904}
        />
      </div>

      <Watermark tone="ink" opacity={0.6} />
      <FooterMark left="Fakta 05 · Langit" right="6 / 9" tone="ink" delay={24} />
    </AbsoluteFill>
  );
};

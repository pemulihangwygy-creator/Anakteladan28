import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { SANS } from '../fonts';
import { ChapterTag, FooterMark, MaskText, NoteLine, Paper, Watermark } from '../primitives';
import { Callout, EraRuler, ExpandingUniverse, FactNumeral, VersePlate } from './visuals';
import { useScene } from './beats';

export const Y6: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(6, D * 0.86, 14, 18);
  const ruler = beat(D * 0.56, D - 6, 14, 14);
  const plate = beat(D * 0.4, D - 8, 16, 16);

  return (
    <AbsoluteFill>
      <Paper tone="ink" />
      <ChapterTag chapter="Fakta 05" label="Langit" delay={2} tone="ink" />

      <div style={{ position: 'absolute', top: 288, left: M.side }}>
        <FactNumeral value="05" label="Alam semesta" delay={4} size={142} tone="ink" />
      </div>

      <div style={{ position: 'absolute', top: 434, left: M.side, width: 904 }}>
        <MaskText delay={8} size={74} weight={700} lineHeight={1.06} color={C.paper}>
          Langit tidak diam.
        </MaskText>
        <MaskText delay={16} size={74} weight={700} lineHeight={1.06} color={C.goldLight}>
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
          <ExpandingUniverse tone="ink" delay={2} size={620} />
        </div>

        <svg viewBox="0 0 1080 620" width={1080} height={620} style={{ position: 'absolute', top: 640, left: 0 }}>
          <Callout
            x={540}
            y={330}
            tx={126}
            ty={100}
            label="Observer"
            sub="garis pandang kita"
            progress={Math.min(1, frame / (D * 0.42))}
            tone="ink"
            align="left"
            size={22}
          />
          <Callout
            x={772}
            y={214}
            tx={1008}
            ty={442}
            label="Menjauh"
            sub="1929 · Hubble"
            progress={Math.min(1, (frame - D * 0.18) / (D * 0.34))}
            tone="ink"
            align="right"
            size={22}
          />
        </svg>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 1268, left: M.side, opacity: ruler }}>
        <EraRuler
          width={860}
          labels={['1927 · Lemaître', '1929 · Hubble', '1998 · akselerasi']}
          activeIndex={frame > D * 0.74 ? 2 : frame > D * 0.6 ? 1 : 0}
          tone="ink"
        />
      </div>

      <div style={{ position: 'absolute', top: 1384, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. Adz-Dzariyat · 51:47"
          quote="Dan langit itu Kami bangun dengan kekuasaan, dan sesungguhnya Kami benar-benar meluaskannya."
          quoteSize={32}
          delay={2}
          tone="ink"
          width={904}
        />
      </div>

      <div style={{ position: 'absolute', top: 1600, left: M.side, opacity: plate }}>
        <NoteLine delay={10} tone="ink">
          Kata &quot;mūsi&apos;ūn&quot; berarti meluaskan — bukan sekadar membentangkan.
        </NoteLine>
      </div>

      <Watermark tone="ink" opacity={0.6} />
      <FooterMark left="Fakta 05 · Langit" right="6 / 9" tone="ink" delay={22} />
    </AbsoluteFill>
  );
};

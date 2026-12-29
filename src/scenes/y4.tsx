import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { SANS } from '../fonts';
import { ChapterTag, DiagramLabel, FooterMark, MaskText, Paper, Watermark } from '../primitives';
import { Callout, FactNumeral, MountainPlate, VersePlate } from './visuals';
import { useScene } from './beats';

export const Y4: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(8, D * 0.76, 16, 22);
  const plate = beat(D * 0.4, D - 8, 18, 18);
  const drift = 1 + 0.02 * Math.min(1, frame / D);

  return (
    <AbsoluteFill>
      <Paper tone="light" />
      <ChapterTag chapter="Fakta 03" label="Gunung" delay={2} />

      <div style={{ position: 'absolute', top: 286, left: M.side }}>
        <FactNumeral value="03" label="Gunung" delay={4} size={150} />
      </div>

      <div style={{ position: 'absolute', top: 448, left: M.side, width: 904 }}>
        <MaskText delay={8} size={78} weight={700} lineHeight={1.05}>
          Gunung punya akar,
        </MaskText>
        <MaskText delay={16} size={78} weight={700} lineHeight={1.05} color={C.gold}>
          lebih dalam dari tubuhnya.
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
            transform: `scale(${drift})`,
          }}
        >
          <div style={{ width: 830 }}>
            <MountainPlate tone="light" delay={2} />
          </div>
        </div>

        <svg viewBox="0 0 1080 810" width="100%" style={{ position: 'absolute', top: 606, left: 0 }}>
          <Callout
            x={540}
            y={330}
            tx={250}
            ty={110}
            label="Permukaan"
            sub="kerak benua"
            progress={Math.min(1, frame / (D * 0.45))}
            align="left"
          />
          <Callout
            x={470}
            y={690}
            tx={780}
            ty={620}
            label="Akar"
            sub="menjulang ke mantel"
            progress={Math.min(1, (frame - D * 0.22) / (D * 0.32))}
            align="right"
          />
        </svg>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 1300, left: M.side, right: M.side, display: 'flex', gap: 34, opacity: art }}>
        <DiagramLabel delay={Math.round(D * 0.52)} color={C.inkMute}>
          isostasi · 1855
        </DiagramLabel>
        <DiagramLabel delay={Math.round(D * 0.58)} color={C.inkMute}>
          akar ≈ 10× tinggi
        </DiagramLabel>
        <DiagramLabel delay={Math.round(D * 0.64)} color={C.inkMute}>
          kerak stabil
        </DiagramLabel>
      </div>

      <div style={{ position: 'absolute', top: 1360, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. An-Naba · 78:6–7"
          quote="Bukankah Kami telah menjadikan bumi sebagai hamparan, dan gunung-gunung sebagai pasak?"
          quoteSize={38}
          delay={2}
          width={904}
        />
      </div>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Fakta 03 · Gunung" right="4 / 9" delay={24} />
    </AbsoluteFill>
  );
};

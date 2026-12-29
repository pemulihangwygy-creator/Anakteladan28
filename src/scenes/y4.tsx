import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { SANS } from '../fonts';
import {
  ChapterTag,
  FooterMark,
  MaskText,
  Paper,
  StatStrip,
  Watermark,
} from '../primitives';
import { FactNumeral, MountainPlate, VersePlate } from './visuals';
import { useScene } from './beats';

export const Y4: React.FC = () => {
  const { frame, D, beat } = useScene();
  const art = beat(6, D * 0.84, 14, 18);
  const plate = beat(D * 0.36, D - 8, 16, 16);
  const stats = beat(D * 0.66, D - 6, 14, 16);
  const drift = 1 + 0.018 * Math.min(1, frame / D);

  return (
    <AbsoluteFill>
      <Paper tone="light" />
      <ChapterTag chapter="Fakta 03" label="Gunung" delay={2} />

      <div style={{ position: 'absolute', top: 288, left: M.side }}>
        <FactNumeral value="03" label="Gunung" delay={4} size={142} />
      </div>

      <div style={{ position: 'absolute', top: 434, left: M.side, width: 904 }}>
        <MaskText delay={8} size={74} weight={700} lineHeight={1.06}>
          Gunung punya akar,
        </MaskText>
        <MaskText delay={16} size={74} weight={700} lineHeight={1.06} color={C.gold}>
          lebih dalam dari tubuhnya.
        </MaskText>
      </div>

      <AbsoluteFill style={{ opacity: art }}>
        <div
          style={{
            position: 'absolute',
            top: 660,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${drift})`,
            transformOrigin: '50% 20%',
          }}
        >
          <MountainPlate tone="light" delay={2} width={790} />
        </div>


      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 1300, left: M.side, opacity: stats }}>
        <StatStrip
          width={904}
          delay={0}
          items={[
            { value: '10×', label: 'rasio akar : tinggi' },
            { value: '70 km', label: 'ketebalan kerak benua' },
            { value: '78:7', label: 'gunung = pasak' },
          ]}
        />
      </div>

      <div style={{ position: 'absolute', top: 1392, left: M.side, opacity: plate }}>
        <VersePlate
          reference="QS. An-Naba · 78:6–7"
          quote="Bukankah Kami telah menjadikan bumi sebagai hamparan, dan gunung-gunung sebagai pasak?"
          note="Isostasi: akar yang dalam menahan beban gunung di atasnya."
          quoteSize={32}
          delay={2}
          width={904}
        />
      </div>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Fakta 03 · Gunung" right="4 / 9" delay={22} />
    </AbsoluteFill>
  );
};

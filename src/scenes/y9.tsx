import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { C, M } from '../theme';
import { SANS, SERIF } from '../fonts';
import { Body, MaskText, Paper, Rule, SceneFade, Watermark } from '../primitives';
import { SealMark } from './visuals';
import { useScene } from './beats';

export const Y9: React.FC = () => {
  const { frame, D, beat } = useScene();
  const top = beat(2, D * 0.42, 14, 14);
  const cta = beat(D * 0.34, D - 4, 16, 34);
  const glow = interpolate(frame, [0, D], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill>
      <Paper tone="ink" />

      <AbsoluteFill style={{ opacity: top }}>
        <div
          style={{
            position: 'absolute',
            top: 300,
            left: M.side,
            right: M.side,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <SealMark size={190} progress={1} tone="ink" spin={frame * 0.3} />
          <div style={{ marginTop: 42, width: 880 }}>
            <MaskText delay={8} size={72} weight={700} lineHeight={1.1} color={C.paper} align="center">
              Masih banyak tanda
            </MaskText>
            <MaskText delay={16} size={72} weight={700} lineHeight={1.1} color={C.goldLight} align="center">
              yang belum kita baca.
            </MaskText>
          </div>
          <div style={{ marginTop: 30, opacity: 0.9 }}>
            <Rule progress={1} width={220} color={C.gold} thickness={2} />
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ opacity: cta }}>
        <div
          style={{
            position: 'absolute',
            top: 900,
            left: M.side,
            right: M.side,
            border: `1.4px solid rgba(244,236,224,0.24)`,
            borderRadius: 6,
            padding: '42px 36px 46px',
            backgroundColor: 'rgba(244,236,224,0.05)',
          }}
        >
          <div
            style={{
              fontFamily: SANS,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 5,
              color: C.goldLight,
              textAlign: 'center',
            }}
          >
            SATU KATA DI KOMENTAR
          </div>
          <div
            style={{
              fontFamily: SERIF,
              fontSize: 86,
              fontWeight: 700,
              letterSpacing: -1.6,
              color: C.paper,
              textAlign: 'center',
              marginTop: 18,
            }}
          >
            Insya Allah
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 26 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '16px 30px',
                borderRadius: 999,
                backgroundColor: C.gold,
              }}
            >
              <span style={{ fontFamily: SANS, fontSize: 26, fontWeight: 800, letterSpacing: 0.4, color: '#12191F' }}>
                Ikuti @Anakteladan28
              </span>
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', top: 1290, left: M.side, right: M.side, textAlign: 'center' }}>
          <Body delay={20} size={27} color="rgba(244,236,224,0.62)" align="left" style={{ textAlign: 'center' }}>
            Setiap fakta di video ini dibandingkan dengan sumber sains yang bisa kamu periksa sendiri.
          </Body>
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 220,
          display: 'flex',
          justifyContent: 'center',
          opacity: 0.55 * glow,
        }}
      >
        <div style={{ fontFamily: SANS, fontSize: 20, fontWeight: 700, letterSpacing: 6, color: C.goldLight }}>
          ANAKTELADAN28
        </div>
      </div>

      <Watermark tone="ink" opacity={0.62} />
      <SceneFade outFrames={40}>
        <AbsoluteFill />
      </SceneFade>
    </AbsoluteFill>
  );
};

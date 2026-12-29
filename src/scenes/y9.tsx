import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { C, M } from '../theme';
import { SANS, SERIF } from '../fonts';
import { MaskText, NoteLine, Paper, Rule, Watermark } from '../primitives';
import { SealMark, StarField } from './visuals';
import { useScene } from './beats';

export const Y9: React.FC = () => {
  const { frame, D, beat } = useScene();
  const top = beat(2, D * 0.3, 12, 12);
  const cta = beat(D * 0.28, D - 4, 14, 26);
  const closing = beat(D * 0.62, D - 4, 14, 24);
  const fadeOut = interpolate(frame, [D - 42, D], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill>
      <Paper tone="ink" />

      <AbsoluteFill style={{ opacity: 0.9 }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', top: 0, left: 0 }}>
          <StarField width={1080} height={760} count={54} seed={5} progress={0.9} />
          {[0, 1, 2].map((k) => (
            <circle
              key={k}
              cx={540}
              cy={760}
              r={220 + k * 150 + (frame % 240) * 0.6}
              fill="none"
              stroke={C.goldLight}
              strokeOpacity={0.08 - k * 0.02}
              strokeWidth={1.4}
            />
          ))}
        </svg>
      </AbsoluteFill>

      <AbsoluteFill style={{ opacity: top }}>
        <div
          style={{
            position: 'absolute',
            top: 250,
            left: M.side,
            right: M.side,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <SealMark size={172} progress={1} tone="ink" spin={frame * 0.26} />
          <div style={{ marginTop: 40, width: 880 }}>
            <MaskText delay={8} size={68} weight={700} lineHeight={1.12} color={C.paper} align="center">
              Masih banyak tanda
            </MaskText>
            <MaskText delay={16} size={68} weight={700} lineHeight={1.12} color={C.goldLight} align="center">
              yang belum kita baca.
            </MaskText>
          </div>
          <div style={{ marginTop: 28, opacity: 0.9 }}>
            <Rule progress={1} width={200} color={C.gold} thickness={2} />
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ opacity: cta }}>
        <div
          style={{
            position: 'absolute',
            top: 830,
            left: M.side,
            right: M.side,
            border: '1.4px solid rgba(244,236,224,0.22)',
            borderRadius: 6,
            padding: '38px 34px 42px',
            backgroundColor: 'rgba(244,236,224,0.05)',
          }}
        >
          <div
            style={{
              fontFamily: SANS,
              fontSize: 19,
              fontWeight: 800,
              letterSpacing: 4.6,
              color: C.goldLight,
              textAlign: 'center',
            }}
          >
            SATU KATA DI KOMENTAR
          </div>
          <div
            style={{
              fontFamily: SERIF,
              fontSize: 82,
              fontWeight: 700,
              letterSpacing: -1.6,
              color: C.paper,
              textAlign: 'center',
              marginTop: 16,
            }}
          >
            Insya Allah
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '15px 28px',
                borderRadius: 999,
                backgroundColor: C.gold,
              }}
            >
              <span style={{ fontFamily: SANS, fontSize: 25, fontWeight: 800, letterSpacing: 0.3, color: '#12191F' }}>
                Ikuti @Anakteladan28
              </span>
            </div>
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ opacity: closing }}>
        <div style={{ position: 'absolute', top: 1220, left: M.side, right: M.side }}>
          <NoteLine delay={4} tone="ink" width={880}>
            Enam fakta, enam bidang ilmu. Semuanya bisa kamu periksa sendiri — dan semuanya sudah tertulis.
          </NoteLine>
        </div>
        <div
          style={{
            position: 'absolute',
            top: 1420,
            left: M.side,
            right: M.side,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ fontFamily: SANS, fontSize: 19, fontWeight: 700, letterSpacing: 5, color: 'rgba(244,236,224,0.5)' }}>
            ANAKTELADAN28
          </div>
          <div style={{ fontFamily: SANS, fontSize: 19, fontWeight: 600, letterSpacing: 2, color: 'rgba(244,236,224,0.4)' }}>
            Episode 01
          </div>
        </div>
      </AbsoluteFill>

      <Watermark tone="ink" opacity={0.62} />
      <AbsoluteFill style={{ backgroundColor: '#0B1116', opacity: 1 - fadeOut, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};

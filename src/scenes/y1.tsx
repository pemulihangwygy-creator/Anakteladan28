import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { C, M } from '../theme';
import { SANS, SERIF } from '../fonts';
import {
  Body,
  Eyebrow,
  FooterMark,
  MaskText,
  NoteLine,
  Paper,
  PushIn,
  Rule,
  Watermark,
} from '../primitives';
import { FingerprintDial, LectureHall, SealMark } from './visuals';
import { useScene } from './beats';

export const Y1: React.FC = () => {
  const { frame, D, beat } = useScene();

  /* Four beats, non-overlapping so the frame always has one clear subject. */
  const b1 = beat(4, D * 0.245, 12, 12);
  const b2 = beat(D * 0.265, D * 0.545, 14, 14);
  const b3 = beat(D * 0.565, D * 0.765, 14, 12);
  const b4 = beat(D * 0.785, D - 6, 16, 12);

  const hallDim = interpolate(b2, [0, 1], [1, 0.16]);
  const yearPull = interpolate(frame, [0, D], [1.035, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill>
      <Paper tone="light" />

      {/* --- Beat A --------------------------------------------------------- */}
      <AbsoluteFill style={{ opacity: b1 }}>
        <div style={{ position: 'absolute', top: 258, left: M.side, right: M.side }}>
          <Eyebrow delay={4} color={C.gold}>
            Riyadh · Konferensi Medis
          </Eyebrow>
          <div style={{ marginTop: 24 }}>
            <MaskText delay={10} size={88} weight={700} lineHeight={1.02}>
              Pertengahan
            </MaskText>
            <MaskText delay={18} size={88} weight={700} lineHeight={1.02}>
              tahun 1980-an.
            </MaskText>
          </div>
          <div style={{ marginTop: 26, display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 3, height: 40, backgroundColor: C.gold, opacity: 0.8 }} />
            <div style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 600, color: C.inkSoft, letterSpacing: -0.3 }}>
              Sebuah ruangan penuh dokter.
            </div>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            top: 700,
            left: 0,
            right: 0,
            transform: `scale(${yearPull})`,
            transformOrigin: '50% 30%',
            opacity: hallDim,
          }}
        >
          <LectureHall tone="light" height={720} />
        </div>

        <div style={{ position: 'absolute', top: 1462, left: M.side, right: M.side }}>
          <Body delay={26} size={33} style={{ maxWidth: 800 }}>
            Seorang profesor anatomi dari Thailand berdiri di podium, di depan ratusan dokter.
          </Body>
        </div>
      </AbsoluteFill>

      {/* --- Beat B --------------------------------------------------------- */}
      <AbsoluteFill style={{ opacity: b2 }}>
        <div style={{ position: 'absolute', top: 690, left: 0, right: 0, opacity: 0.22 }}>
          <LectureHall tone="light" height={700} />
        </div>

        <div
          style={{
            position: 'absolute',
            top: 430,
            left: M.side,
            right: M.side,
            padding: '46px 42px 50px',
            backgroundColor: 'rgba(244,236,224,0.95)',
            border: '1.5px solid rgba(20,29,38,0.16)',
            borderTop: `6px solid ${C.gold}`,
            borderRadius: 4,
          }}
        >
          <div
            style={{
              fontFamily: SANS,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 5,
              color: C.gold,
              textAlign: 'center',
            }}
          >
            DUA KALIMAT SYAHADAT
          </div>
          <div style={{ marginTop: 26 }}>
            <MaskText delay={12} size={58} weight={700} lineHeight={1.2} letterSpacing={-1} align="center">
              Asy-hadu an laa ilaaha
            </MaskText>
            <MaskText delay={20} size={58} weight={700} lineHeight={1.2} letterSpacing={-1} align="center">
              illallah.
            </MaskText>
            <MaskText delay={32} size={58} weight={700} lineHeight={1.2} letterSpacing={-1} align="center" color={C.gold}>
              Wa asy-hadu anna
            </MaskText>
            <MaskText delay={40} size={58} weight={700} lineHeight={1.2} letterSpacing={-1} align="center" color={C.gold}>
              Muhammadan rasulullah.
            </MaskText>
          </div>
          <div style={{ marginTop: 30, display: 'flex', justifyContent: 'center' }}>
            <Rule progress={1} width={200} color={C.gold} thickness={2} />
          </div>
        </div>

        <div style={{ position: 'absolute', top: 1430, left: M.side, right: M.side }}>
          <NoteLine delay={30}>Prof. Tejatat Tejasen, Chiang Mai University — konferensi medis, Riyadh.</NoteLine>
        </div>
      </AbsoluteFill>

      {/* --- Beat C --------------------------------------------------------- */}
      <AbsoluteFill style={{ opacity: b3 }}>
        <div style={{ position: 'absolute', top: 296, left: M.side, right: M.side }}>
          <Eyebrow delay={2} color={C.inkMute}>
            Bukan karena ceramah
          </Eyebrow>
          <div style={{ marginTop: 28, width: 780 }}>
            <MaskText delay={10} size={92} weight={700} lineHeight={1.0}>
              Satu ayat
            </MaskText>
            <MaskText delay={18} size={92} weight={700} lineHeight={1.0}>
              tentang
            </MaskText>
            <MaskText delay={26} size={92} weight={700} lineHeight={1.0} color={C.gold}>
              ujung jari.
            </MaskText>
          </div>
        </div>

        <div style={{ position: 'absolute', top: 830, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <FingerprintDial size={640} ridges={24} delay={8} />
        </div>

        <div style={{ position: 'absolute', top: 1490, left: M.side, right: M.side }}>
          <div style={{ fontFamily: SANS, fontSize: 24, fontWeight: 600, letterSpacing: 3.2, textTransform: 'uppercase', color: C.inkMute }}>
            QS. Al-Qiyamah · 75:3–4
          </div>
        </div>
      </AbsoluteFill>

      {/* --- Beat D --------------------------------------------------------- */}
      <AbsoluteFill style={{ opacity: b4 }}>
        <div style={{ position: 'absolute', top: 330, left: M.side, right: M.side }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ width: 760 }}>
              <Eyebrow delay={2} color={C.gold}>
                Enam fakta
              </Eyebrow>
              <div style={{ marginTop: 22 }}>
                <MaskText delay={8} size={98} weight={700} lineHeight={0.99}>
                  Sains dalam
                </MaskText>
                <MaskText delay={16} size={98} weight={700} lineHeight={0.99}>
                  Al-Qur&apos;an
                </MaskText>
                <MaskText delay={24} size={98} weight={700} lineHeight={0.99} color={C.gold}>
                  yang terbukti.
                </MaskText>
              </div>
              <div style={{ marginTop: 28, display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 3, height: 44, backgroundColor: C.ink, opacity: 0.2 }} />
                <div style={{ fontFamily: SERIF, fontSize: 36, fontWeight: 600, letterSpacing: -0.4, color: C.inkSoft }}>
                  1.400 tahun lebih dulu.
                </div>
              </div>
            </div>
            <SealMark size={158} progress={1} tone="light" spin={frame * 0.22} />
          </div>
        </div>

        <div style={{ position: 'absolute', top: 900, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <FingerprintDial size={520} ridges={20} delay={4} />
        </div>

        <div style={{ position: 'absolute', top: 1470, left: M.side, right: M.side, display: 'flex', gap: 16 }}>
          {['Sidik jari', 'Besi', 'Gunung', 'Dua laut', 'Langit', 'Air'].map((t, i) => (
            <div
              key={t}
              style={{
                flex: 1,
                borderTop: `2.4px solid ${C.gold}`,
                paddingTop: 10,
                fontFamily: SANS,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: 0.4,
                color: C.inkSoft,
                opacity: interpolate(frame, [D * 0.85 + i * 4, D * 0.85 + 10 + i * 4], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
              }}
            >
              0{i + 1}
            </div>
          ))}
        </div>
      </AbsoluteFill>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Anakteladan28" right="Bagian 1 dari 9" delay={18} />
    </AbsoluteFill>
  );
};

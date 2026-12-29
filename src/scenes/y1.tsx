import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, M } from '../theme';
import { SANS, SERIF } from '../fonts';
import {
  Body,
  Eyebrow,
  FooterMark,
  MaskText,
  Paper,
  PushIn,
  Rule,
  Watermark,
} from '../primitives';
import { FingerprintDial, LectureHall, SealMark } from './visuals';
import { useScene } from './beats';

export const Y1: React.FC = () => {
  const { frame, D, beat } = useScene();

  const b1 = beat(6, D * 0.33);
  const b2 = beat(D * 0.3, D * 0.6, 16, 16);
  const b3 = beat(D * 0.57, D * 0.79, 14, 14);
  const b4 = beat(D * 0.77, D - 6, 16, 16);

  const hallDim = 1 - 0.45 * beat(D * 0.28, D * 0.62, 20, 20);

  return (
    <AbsoluteFill>
      <Paper tone="light" />

      {/* --- Beat A: the conference ------------------------------------------ */}
      <AbsoluteFill style={{ opacity: b1 }}>
        <div style={{ position: 'absolute', top: 262, left: M.side, right: M.side }}>
          <Eyebrow delay={4} color={C.gold}>
            Riyadh · Konferensi Medis
          </Eyebrow>
          <div style={{ marginTop: 22 }}>
            <MaskText delay={10} size={92} weight={700} lineHeight={1.02} style={{ width: 900 }}>
              Pertengahan
            </MaskText>
            <MaskText delay={18} size={92} weight={700} lineHeight={1.02} style={{ width: 900 }}>
              tahun 1980-an.
            </MaskText>
          </div>
        </div>

        <div style={{ position: 'absolute', top: 700, left: 0, right: 0, opacity: hallDim }}>
          <PushIn from={1.04} to={1.0} duration={D * 0.9} origin="50% 40%">
            <LectureHall tone="light" />
          </PushIn>
        </div>

        <div style={{ position: 'absolute', top: 1480, left: M.side, right: M.side }}>
          <Body delay={30} size={34} color={C.inkSoft} style={{ maxWidth: 780 }}>
            Seorang profesor anatomi dari Thailand berdiri di podium, di depan ratusan dokter.
          </Body>
        </div>
      </AbsoluteFill>

      {/* --- Beat B: the shahada --------------------------------------------- */}
      <AbsoluteFill style={{ opacity: b2, justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <LectureHall tone="light" />
        </div>
        <div
          style={{
            position: 'absolute',
            top: 470,
            left: M.side,
            right: M.side,
            padding: '54px 46px 58px',
            backgroundColor: 'rgba(244,236,224,0.94)',
            border: `1.5px solid rgba(20,29,38,0.16)`,
            borderTop: `6px solid ${C.gold}`,
            borderRadius: 4,
          }}
        >
          <div
            style={{
              fontFamily: SANS,
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 5,
              color: C.gold,
              textAlign: 'center',
            }}
          >
            DUA KALIMAT SYAHADAT
          </div>
          <div style={{ marginTop: 30 }}>
            <MaskText delay={12} size={62} weight={700} lineHeight={1.18} letterSpacing={-1} align="center">
              Asy-hadu an laa ilaaha
            </MaskText>
            <MaskText delay={20} size={62} weight={700} lineHeight={1.18} letterSpacing={-1} align="center">
              illallah.
            </MaskText>
            <MaskText delay={32} size={62} weight={700} lineHeight={1.18} letterSpacing={-1} align="center" color={C.gold}>
              Wa asy-hadu anna
            </MaskText>
            <MaskText delay={40} size={62} weight={700} lineHeight={1.18} letterSpacing={-1} align="center" color={C.gold}>
              Muhammadan rasulullah.
            </MaskText>
          </div>
          <div style={{ marginTop: 34, display: 'flex', justifyContent: 'center' }}>
            <Rule progress={1} width={220} color={C.gold} thickness={2} />
          </div>
        </div>
      </AbsoluteFill>

      {/* --- Beat C: the reason ---------------------------------------------- */}
      <AbsoluteFill style={{ opacity: b3 }}>
        <div style={{ position: 'absolute', top: 300, left: M.side, right: M.side }}>
          <Eyebrow delay={2} color={C.inkMute}>
            Bukan karena ceramah
          </Eyebrow>
          <div style={{ marginTop: 26 }}>
            <MaskText delay={10} size={96} weight={700} lineHeight={1.0}>
              Satu ayat
            </MaskText>
            <MaskText delay={18} size={96} weight={700} lineHeight={1.0}>
              tentang
            </MaskText>
            <MaskText delay={26} size={96} weight={700} lineHeight={1.0} color={C.gold}>
              ujung jari.
            </MaskText>
          </div>
        </div>
        <div style={{ position: 'absolute', top: 880, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <FingerprintDial size={680} ridges={22} delay={10} />
        </div>
      </AbsoluteFill>

      {/* --- Beat D: the title ----------------------------------------------- */}
      <AbsoluteFill style={{ opacity: b4 }}>
        <div
          style={{
            position: 'absolute',
            top: 340,
            left: M.side,
            right: M.side,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <Eyebrow delay={2} color={C.gold} rule>
                Enam fakta
              </Eyebrow>
              <div style={{ marginTop: 20, width: 820 }}>
                <MaskText delay={8} size={104} weight={700} lineHeight={0.98}>
                  Sains dalam
                </MaskText>
                <MaskText delay={16} size={104} weight={700} lineHeight={0.98}>
                  Al-Qur&apos;an
                </MaskText>
                <MaskText delay={24} size={104} weight={700} lineHeight={0.98} color={C.gold}>
                  yang terbukti.
                </MaskText>
              </div>
              <div style={{ marginTop: 30, display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 3, height: 46, backgroundColor: C.ink, opacity: 0.22 }} />
                <div
                  style={{
                    fontFamily: SERIF,
                    fontSize: 38,
                    fontWeight: 600,
                    letterSpacing: -0.4,
                    color: C.inkSoft,
                  }}
                >
                  1.400 tahun lebih dulu.
                </div>
              </div>
            </div>
            <div style={{ opacity: 0.9 }}>
              <SealMark size={170} progress={1} tone="light" spin={frame * 0.25} />
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', top: 980, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <FingerprintDial size={560} ridges={20} delay={4} />
        </div>
      </AbsoluteFill>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Anakteladan28" right="Bagian 1 dari 9" delay={20} />
    </AbsoluteFill>
  );
};

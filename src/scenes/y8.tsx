import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { C, M } from '../theme';
import { SANS, SERIF } from '../fonts';
import {
  ChapterTag,
  Counter,
  FooterMark,
  MaskText,
  NoteLine,
  Paper,
  Rule,
  Watermark,
} from '../primitives';
import { GlyphKind, MiniGlyph } from './visuals';
import { useScene } from './beats';

const ROWS: { n: string; title: string; year: string; glyph: GlyphKind; ref: string }[] = [
  { n: '01', title: 'Ujung jari', year: '1880', glyph: 'finger', ref: '75:3–4' },
  { n: '02', title: 'Besi dari bintang', year: '1957', glyph: 'iron', ref: '57:25' },
  { n: '03', title: 'Gunung berpakar', year: '1855', glyph: 'mountain', ref: '78:7' },
  { n: '04', title: 'Dua laut', year: '1873', glyph: 'seas', ref: '55:19' },
  { n: '05', title: 'Langit meluas', year: '1929', glyph: 'universe', ref: '51:47' },
  { n: '06', title: 'Siklus air', year: '1674', glyph: 'water', ref: '39:21' },
];

export const Y8: React.FC = () => {
  const { frame, D, beat } = useScene();
  const head = beat(2, D * 0.36, 12, 14);
  const rows = beat(6, D * 0.88, 12, 16);
  const footer = beat(D * 0.62, D - 6, 14, 16);

  return (
    <AbsoluteFill>
      <Paper tone="warm" />
      <ChapterTag chapter="Rangkuman" label="Enam Tanda" delay={2} />

      <AbsoluteFill style={{ opacity: head }}>
        <div style={{ position: 'absolute', top: 300, left: M.side, right: M.side }}>
          <MaskText delay={4} size={72} weight={700} lineHeight={1.06}>
            Semuanya sudah
          </MaskText>
          <MaskText delay={12} size={72} weight={700} lineHeight={1.06} color={C.gold}>
            tertulis lebih dulu.
          </MaskText>
        </div>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 500, left: M.side, right: M.side, opacity: rows }}>
        {ROWS.map((r, i) => {
          const p = interpolate(frame, [i * 8 + 5, i * 8 + 26], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <div
              key={r.n}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                padding: '15px 0',
                opacity: p,
                transform: `translateY(${(1 - p) * 20}px)`,
                borderBottom: i < ROWS.length - 1 ? '1.3px solid rgba(20,29,38,0.12)' : 'none',
              }}
            >
              <div style={{ fontFamily: SERIF, fontSize: 40, fontWeight: 700, color: C.gold, width: 54 }}>{r.n}</div>
              <div style={{ width: 42, display: 'flex', justifyContent: 'center' }}>
                <MiniGlyph kind={r.glyph} size={42} progress={p} />
              </div>
              <div style={{ flex: 1, fontFamily: SANS, fontSize: 31, fontWeight: 600, letterSpacing: -0.2, color: C.ink }}>
                {r.title}
              </div>
              <div style={{ fontFamily: SANS, fontSize: 19, fontWeight: 700, letterSpacing: 1.4, color: C.inkMute, width: 78 }}>
                {r.ref}
              </div>
              <div
                style={{
                  fontFamily: SERIF,
                  fontSize: 30,
                  fontWeight: 600,
                  color: C.inkSoft,
                  fontVariantNumeric: 'tabular-nums',
                  width: 84,
                  textAlign: 'right',
                }}
              >
                {r.year}
              </div>
            </div>
          );
        })}
      </div>

      <AbsoluteFill style={{ opacity: footer }}>
        <div style={{ position: 'absolute', top: 1058, left: M.side, right: M.side }}>
          <Rule progress={1} color="rgba(20,29,38,0.2)" />
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, marginTop: 24 }}>
            <Counter to={1400} delay={4} duration={56} size={138} suffix="tahun" color={C.gold} />
            <div
              style={{
                fontFamily: SANS,
                fontSize: 24,
                fontWeight: 600,
                lineHeight: 1.34,
                color: C.inkSoft,
                maxWidth: 320,
                paddingBottom: 22,
              }}
            >
              jarak antara ayat yang turun dan sains yang membuktikannya.
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', top: 1276, left: M.side, right: M.side }}>
          <div
            style={{
              fontFamily: SERIF,
              fontSize: 42,
              fontWeight: 600,
              lineHeight: 1.28,
              letterSpacing: -0.5,
              color: C.ink,
              width: 880,
            }}
          >
            Tidak ada satu pun yang perlu dipaksakan. Yang diminta hanya satu: berpikir.
          </div>
        </div>

        <div style={{ position: 'absolute', top: 1450, left: M.side, right: M.side }}>
          <NoteLine delay={10}>Enam bidang: forensik, astrofisika, geofisika, oseanografi, kosmologi, hidrologi.</NoteLine>
        </div>
      </AbsoluteFill>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Rangkuman · 6 fakta" right="8 / 9" delay={22} />
    </AbsoluteFill>
  );
};

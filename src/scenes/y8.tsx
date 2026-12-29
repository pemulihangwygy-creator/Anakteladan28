import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { C, M } from '../theme';
import { SANS, SERIF } from '../fonts';
import { ChapterTag, Counter, FooterMark, MaskText, Paper, Rule, Watermark } from '../primitives';
import { GlyphKind, MiniGlyph } from './visuals';
import { useScene } from './beats';

const ROWS: { n: string; title: string; year: string; glyph: GlyphKind }[] = [
  { n: '01', title: 'Ujung jari', year: '1880', glyph: 'finger' },
  { n: '02', title: 'Besi dari bintang', year: '1957', glyph: 'iron' },
  { n: '03', title: 'Gunung berpakar', year: '1855', glyph: 'mountain' },
  { n: '04', title: 'Dua laut', year: '1873', glyph: 'seas' },
  { n: '05', title: 'Langit meluas', year: '1929', glyph: 'universe' },
  { n: '06', title: 'Siklus air', year: '1674', glyph: 'water' },
];

export const Y8: React.FC = () => {
  const { frame, D, beat } = useScene();
  const head = beat(4, D * 0.34, 14, 16);
  const rows = beat(10, D * 0.82, 14, 18);
  const footer = beat(D * 0.66, D - 6, 16, 16);

  return (
    <AbsoluteFill>
      <Paper tone="warm" />
      <ChapterTag chapter="Rangkuman" label="Enam tanda" delay={2} />

      <AbsoluteFill style={{ opacity: head }}>
        <div style={{ position: 'absolute', top: 292, left: M.side, right: M.side }}>
          <MaskText delay={4} size={74} weight={700} lineHeight={1.06}>
            Semuanya sudah
          </MaskText>
          <MaskText delay={12} size={74} weight={700} lineHeight={1.06}>
            tertulis lebih dulu.
          </MaskText>
        </div>
      </AbsoluteFill>

      <div style={{ position: 'absolute', top: 500, left: M.side, right: M.side, opacity: rows }}>
        {ROWS.map((r, i) => {
          const p = interpolate(
            frame,
            [i * 9 + 6, i * 9 + 30],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          );
          return (
            <div
              key={r.n}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '18px 0',
                opacity: p,
                transform: `translateY(${(1 - p) * 22}px)`,
                borderBottom: i < ROWS.length - 1 ? `1.4px solid rgba(20,29,38,0.12)` : 'none',
              }}
            >
              <div
                style={{
                  fontFamily: SERIF,
                  fontSize: 44,
                  fontWeight: 700,
                  color: C.gold,
                  width: 62,
                }}
              >
                {r.n}
              </div>
              <div style={{ width: 44, display: 'flex', justifyContent: 'center' }}>
                <MiniGlyph kind={r.glyph} size={44} progress={p} />
              </div>
              <div
                style={{
                  flex: 1,
                  fontFamily: SANS,
                  fontSize: 33,
                  fontWeight: 600,
                  letterSpacing: -0.4,
                  color: C.ink,
                }}
              >
                {r.title}
              </div>
              <div
                style={{
                  fontFamily: SERIF,
                  fontSize: 32,
                  fontWeight: 600,
                  color: C.inkSoft,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {r.year}
              </div>
            </div>
          );
        })}
      </div>

      <AbsoluteFill style={{ opacity: footer }}>
        <div style={{ position: 'absolute', top: 1310, left: M.side, right: M.side }}>
          <Rule progress={1} color="rgba(20,29,38,0.2)" />
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 22, marginTop: 26 }}>
            <Counter to={1400} delay={4} duration={54} size={148} suffix="tahun" color={C.gold} />
            <div
              style={{
                fontFamily: SANS,
                fontSize: 26,
                fontWeight: 600,
                lineHeight: 1.34,
                color: C.inkSoft,
                maxWidth: 360,
                paddingBottom: 26,
              }}
            >
              jarak antara ayat yang turun dan sains yang membuktikannya.
            </div>
          </div>
        </div>
      </AbsoluteFill>

      <Watermark tone="light" opacity={0.55} />
      <FooterMark left="Rangkuman · 6 fakta" right="8 / 9" delay={24} />
    </AbsoluteFill>
  );
};

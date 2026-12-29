import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SANS } from '../fonts';
import { clamp01, smooth } from './motion';
import { wordsOf, type NarrationKey } from './words';

/* ------------------------------------------------------------------------- */
/* Persistent chrome                                                          */
/* ------------------------------------------------------------------------- */

/** Channel mark, parked in the top safe zone over every shot. */
export const Watermark: React.FC<{ opacity?: number }> = ({ opacity = 0.72 }) => (
  <div
    style={{
      position: 'absolute',
      top: 74,
      right: 52,
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      opacity,
      fontSize: 25,
      fontFamily: SANS,
      fontWeight: 600,
      letterSpacing: 1.6,
      color: 'rgba(255,255,255,0.9)',
      textShadow: '0 1px 12px rgba(0,0,0,0.55), 0 0 2px rgba(0,0,0,0.4)',
      pointerEvents: 'none',
    }}
  >
    <span style={{ fontSize: 15, opacity: 0.75 }}>✦</span>
    <span>@Anakteladan28</span>
  </div>
);

/** Film grain, deterministic per frame so it breathes instead of flickering. */
export const FilmGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => {
  const frame = useCurrentFrame();
  const seed = frame % 7;
  return (
    <AbsoluteFill
      style={{
        opacity,
        mixBlendMode: 'overlay',
        backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(
          `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='0.55'/></svg>`,
        )}")`,
        backgroundSize: '320px 320px',
        pointerEvents: 'none',
      }}
    />
  );
};

/** Cinematic edge falloff — keeps the eye centred without a visible frame. */
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.55 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(120% 78% at 50% 46%, rgba(0,0,0,0) 42%, rgba(0,0,0,${strength * 0.55}) 78%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

/* ------------------------------------------------------------------------- */
/* Word-synced captions                                                       */
/* ------------------------------------------------------------------------- */

const WEIGHT_PAUSE: Record<string, number> = { '.': 2.1, '?': 2.1, '!': 2.1, ':': 1.5, ';': 1.2, ',': 0.9 };

const weightOf = (word: string) => {
  const tail = word.slice(-1);
  return Math.max(3, word.replace(/[^\p{L}\p{N}]/gu, '').length) + (WEIGHT_PAUSE[tail] ?? 0);
};

type Timed = { text: string; from: number; to: number };

/** Distributes words across the VO window, weighted by length and punctuation. */
const schedule = (words: string[], start: number, end: number): Timed[] => {
  const weights = words.map(weightOf);
  const total = weights.reduce((a, b) => a + b, 0);
  let cursor = start;
  const span = end - start;
  return words.map((text, i) => {
    const d = (weights[i] / total) * span;
    const item = { text, from: cursor, to: cursor + d };
    cursor += d;
    return item;
  });
};

/** Groups words into caption lines of at most `maxChars` characters. */
const groupLines = (timed: Timed[], maxChars = 20): Timed[][] => {
  const lines: Timed[][] = [];
  let line: Timed[] = [];
  let len = 0;
  timed.forEach((w) => {
    const add = w.text.length + 1;
    if (len + add > maxChars && line.length) {
      lines.push(line);
      line = [];
      len = 0;
    }
    line.push(w);
    len += add;
  });
  if (line.length) lines.push(line);
  return lines;
};

/**
 * Burned-in captions in the lower safe zone. The active word is lifted and
 * brightened as it is spoken; lines cross-fade rather than cut.
 */
export const Captions: React.FC<{
  narration: NarrationKey;
  lead: number;
  voFrames: number;
  bottom?: number;
  size?: number;
}> = ({ narration, lead, voFrames, bottom = 262, size = 46 }) => {
  const frame = useCurrentFrame();
  const words = wordsOf(narration);
  const timed = schedule(words, lead, lead + voFrames);
  const lines = groupLines(timed);

  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom, height: size * 2.8, pointerEvents: 'none' }}>
      {lines.map((line, i) => {
        const from = line[0].from;
        const to = line[line.length - 1].to;
        if (frame < from - 6 || frame > to + 10) return null;
        const enter = smooth(clamp01((frame - from + 4) / 8));
        const exit = 1 - smooth(clamp01((frame - (to - 2)) / 8));
        const opacity = Math.min(enter, exit === 0 ? enter : Math.max(exit, 0.0)) * (frame > to ? 1 : 1);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              gap: size * 0.28,
              opacity: frame > to + 4 ? 0 : Math.min(1, enter) * Math.min(1, Math.max(exit, 0) + (frame > to - 2 ? 0 : 1)),
              transform: `translateY(${(1 - enter) * 14}px)`,
              fontFamily: SANS,
              fontSize: size,
              fontWeight: 800,
              letterSpacing: 0.4,
              lineHeight: 1.15,
              textAlign: 'center',
            }}
          >
            {line.map((w, j) => {
              const active = frame >= w.from && frame <= w.to + 1;
              const spoken = frame > w.to;
              const pop = active ? 1 : 0;
              return (
                <span
                  key={j}
                  style={{
                    color: active ? '#FFFFFF' : `rgba(255,255,255,${spoken ? 0.62 : 0.86})`,
                    transform: `translateY(${-pop * 3}px) scale(${1 + pop * 0.035})`,
                    textShadow:
                      '0 2px 10px rgba(0,0,0,0.75), 0 1px 3px rgba(0,0,0,0.85), 0 0 26px rgba(0,0,0,0.55)',
                    transition: 'none',
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Subtitle legibility gradient: a soft darkening at the very bottom of frame,
 * the way film prints handle burned-in dialogue.
 */
export const CaptionScrim: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        'linear-gradient(to top, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.34) 12%, rgba(0,0,0,0.08) 22%, rgba(0,0,0,0) 30%)',
      pointerEvents: 'none',
    }}
  />
);

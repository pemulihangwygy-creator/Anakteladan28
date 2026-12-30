import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SANS } from '../fonts';
import { FPS } from '../score';
import { clamp01, smooth } from './motion';
import { VO_WORD_TIMES, wordsOf, type NarrationKey } from './words';

/* ------------------------------------------------------------------------- */
/* Persistent chrome                                                          */
/* ------------------------------------------------------------------------- */

/** Channel mark, parked in the top safe zone over every shot. */
export const Watermark: React.FC<{ opacity?: number }> = ({ opacity = 0.72 }) => (
  <div
    style={{
      position: 'absolute',
      top: 112,
      right: 68,
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      opacity,
      fontSize: 24,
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

/**
 * Places every word. When the narration build has measured this scene, the
 * engine's own word boundaries drive the captions (and every callout built on
 * `wordAt`), so picture and voice cannot drift. Without measurements it falls
 * back to a length-and-punctuation weighting.
 */
const schedule = (words: string[], start: number, end: number, key?: string): Timed[] => {
  const measured = key ? VO_WORD_TIMES[key] : undefined;
  if (measured && measured.length) {
    const m = measured.length;
    const n = words.length;
    const span = end - start;
    return words.map((text, i) => {
      const j = n === m ? i : Math.min(m - 1, Math.round((i * (m - 1)) / Math.max(1, n - 1)));
      const entry = measured[j];
      const next = measured[Math.min(m - 1, j + 1)];
      const from = start + entry.t * FPS;
      const natural = start + (entry.t + Math.max(0.05, entry.d)) * FPS;
      const to = n === m ? natural : Math.min(natural, start + (next.t + next.d) * FPS);
      return { text, from, to: i === n - 1 ? Math.min(end, Math.max(to, from + 1)) : Math.max(from + 2, to) };
    });
  }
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

/**
 * Frame at which a given word is spoken, using exactly the same schedule the
 * captions use. Callouts and recap tiles lock to this, so picture and subtitle
 * can never drift apart.
 */
export const wordAt = (narration: NarrationKey, target: string, lead: number, voFrames: number): number => {
  const timed = schedule(wordsOf(narration), lead, lead + voFrames, narration);
  const needle = target.toLowerCase();
  const hit = timed.find((w) => w.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').startsWith(needle));
  return hit ? hit.from : lead;
};

/** Groups words into caption lines of at most `maxChars` characters. */
const lineLength = (line: Timed[]) => line.reduce((n, w) => n + w.text.length + 1, 0);

const groupLines = (timed: Timed[], maxChars = 30): Timed[][] => {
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

  // never leave a single orphan word dangling on its own line
  for (let i = lines.length - 1; i > 0; i -= 1) {
    if (lines[i].length === 1 && lineLength(lines[i - 1]) + lines[i][0].text.length + 1 <= maxChars + 8) {
      lines[i - 1] = lines[i - 1].concat(lines[i]);
      lines.splice(i, 1);
    }
  }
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
}> = ({ narration, lead, voFrames, bottom = 350, size = 44 }) => {
  const frame = useCurrentFrame();
  const words = wordsOf(narration);
  const timed = schedule(words, lead, lead + voFrames, narration);
  const lines = groupLines(timed);

  // one line at a time, so two lines never overlap during a hand-off
  const activeIndex = lines.findIndex(
    (line) => frame >= line[0].from - 3 && frame <= line[line.length - 1].to + 3,
  );

  return (
    <div
      style={{
        position: 'absolute',
        // bottom safe zone: the lowest caption pixel never drops below 18% of frame height
        left: '8%',
        right: '8%',
        bottom,
        height: size * 2.8,
        pointerEvents: 'none',
      }}
    >
      {lines.map((line, i) => {
        if (i !== activeIndex && !(activeIndex === -1 && i === lines.length - 1)) return null;
        const from = line[0].from;
        const to = line[line.length - 1].to;
        const enter = smooth(clamp01((frame - from + 3) / 6));
        const exit = 1 - smooth(clamp01((frame - to + 1) / 5));
        const opacity = Math.min(enter, Math.max(exit, 0));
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
              opacity,
              transform: `translateY(${(1 - enter) * 10}px)`,
              fontFamily: SANS,
              fontSize: size,
              fontWeight: 800,
              letterSpacing: 0.4,
              lineHeight: 1.15,
              textAlign: 'center',
            }}
          >
            {line.map((w, j) => {
              const spoken = frame > w.to;
              const active = frame >= w.from && frame <= w.to + 1;
              return (
                <span
                  key={j}
                  style={{
                    // off-white stays readable at 76%: no dim grey text on a moving plate
                    color: active ? '#F5BA5A' : `rgba(240,244,248,${spoken ? 0.76 : 0.92})`,
                    transform: `translateY(${active ? -3 : 0}px) scale(${active ? 1.02 : 1})`,
                    transition: 'none',
                    textShadow: active
                      ? '0 2px 12px rgba(0,0,0,0.86), 0 1px 3px rgba(0,0,0,0.95), 0 0 34px rgba(255,196,120,0.35)'
                      : '0 2px 10px rgba(0,0,0,0.8), 0 1px 3px rgba(0,0,0,0.9), 0 0 26px rgba(0,0,0,0.6)',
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
        // transparent at 66% of the frame, 0.92 at the bottom edge, on every frame
        'linear-gradient(to top, rgba(8,12,18,0.92) 0%, rgba(8,12,18,0.78) 6%, rgba(8,12,18,0.46) 16%, rgba(8,12,18,0.16) 26%, rgba(8,12,18,0.04) 31%, rgba(8,12,18,0) 34%)',
      pointerEvents: 'none',
    }}
  />
);

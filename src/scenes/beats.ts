import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Local scene clock. Every scene is mounted inside its own <Sequence>, so
 * useCurrentFrame() already returns the scene-relative frame.
 */
export const useScene = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  /** Opacity ramp for a beat window, with soft in/out edges. */
  const beat = (start: number, end: number, fadeIn = 14, fadeOut = 14) =>
    interpolate(frame, [start, start + fadeIn, end - fadeOut, end], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  /** 0..1 inside a beat window (for one-shot animations). */
  const within = (start: number, end: number) =>
    interpolate(frame, [start, end], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  return { frame, D: durationInFrames, beat, within };
};

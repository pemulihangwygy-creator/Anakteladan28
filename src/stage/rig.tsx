import React, { createContext, useContext } from 'react';

/* ------------------------------------------------------------------------- */
/* Camera rig                                                                 */
/* ------------------------------------------------------------------------- */

export type Cam = {
  /** camera translation in stage px */
  px: number;
  py: number;
  /** >1 pushes in */
  zoom: number;
  /** degrees */
  rot: number;
};

export const IDENTITY_CAM: Cam = { px: 0, py: 0, zoom: 1, rot: 0 };

const CamCtx = createContext<Cam>(IDENTITY_CAM);
export const useCam = () => useContext(CamCtx);

/**
 * Full-screen stage. Every shot is a world, not a layout: children are layers
 * positioned in stage coordinates (1080 x 1920) that the rig transforms.
 */
export const Stage: React.FC<{
  cam: Cam;
  background?: string;
  children: React.ReactNode;
}> = ({ cam, background = '#06080c', children }) => (
  <CamCtx.Provider value={cam}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        backgroundColor: background,
        transform: 'translateZ(0)',
      }}
    >
      {children}
    </div>
  </CamCtx.Provider>
);

/**
 * Depth layer. `p` is the parallax factor: 0 = infinitely far, 1 = at the
 * focus plane, >1 = foreground that slides faster than the camera.
 * `dof` fakes depth of field (px) and is kept tiny because blur is expensive
 * at 60 fps.
 */
export const Layer: React.FC<{
  p?: number;
  dof?: number;
  opacity?: number;
  blend?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ p = 1, dof = 0, opacity = 1, blend, children, style }) => {
  const cam = useCam();
  // 1.14 overscan keeps the frame covered even when the camera pulls back
  const scale = (1 + (cam.zoom - 1) * (0.55 + 0.45 * p)) * 1.14;
  const tx = -cam.px * p;
  const ty = -cam.py * p;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotate(${cam.rot * p}deg)`,
        transformOrigin: '50% 55%',
        filter: dof > 0.05 ? `blur(${dof}px)` : undefined,
        opacity,
        mixBlendMode: (blend as React.CSSProperties['mixBlendMode']) ?? undefined,
        willChange: 'transform',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Absolutely positioned SVG world plane in stage coordinates. */
export const Plane: React.FC<{
  w?: number;
  h?: number;
  top?: number;
  left?: number;
  viewBox?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ w = 1080, h = 1920, top = 0, left = 0, viewBox, children, style }) => (
  <svg
    width={w}
    height={h}
    viewBox={viewBox ?? `0 0 ${w} ${h}`}
    style={{ position: 'absolute', top, left, display: 'block', overflow: 'visible', ...style }}
    preserveAspectRatio="xMidYMid slice"
  >
    {children}
  </svg>
);

/* ------------------------------------------------------------------------- */
/* Camera path helpers                                                        */
/* ------------------------------------------------------------------------- */

type CamKey = { at: number; px?: number; py?: number; zoom?: number; rot?: number };

const ease = (t: number) => {
  const x = t < 0 ? 0 : t > 1 ? 1 : t;
  return x * x * (3 - 2 * x);
};

/**
 * Keyframed camera with smoothstep easing between keys, so moves accelerate
 * and settle like a real dolly rather than a linear slide.
 */
export const camPath = (frame: number, keys: CamKey[]): Cam => {
  if (keys.length === 1) {
    return {
      px: keys[0].px ?? 0,
      py: keys[0].py ?? 0,
      zoom: keys[0].zoom ?? 1,
      rot: keys[0].rot ?? 0,
    };
  }
  let i = 0;
  while (i < keys.length - 2 && frame > keys[i + 1].at) i += 1;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const t = ease((frame - a.at) / Math.max(1, b.at - a.at));
  return {
    px: (a.px ?? 0) + ((b.px ?? 0) - (a.px ?? 0)) * t,
    py: (a.py ?? 0) + ((b.py ?? 0) - (a.py ?? 0)) * t,
    zoom: (a.zoom ?? 1) + ((b.zoom ?? 1) - (a.zoom ?? 1)) * t,
    rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * t,
  };
};

/** Adds a constant slow float so no shot is ever static. */
export const drift = (cam: Cam, frame: number, seed = 1, amp = 5): Cam => ({
  px: cam.px + Math.sin((frame / 190) * Math.PI * 2 + seed) * amp,
  py: cam.py + Math.sin((frame / 151) * Math.PI * 2 + seed * 1.7) * amp * 0.8,
  zoom: cam.zoom + Math.sin((frame / 240) * Math.PI * 2 + seed) * 0.004,
  rot: cam.rot + Math.sin((frame / 310) * Math.PI * 2 + seed * 2.3) * 0.12,
});

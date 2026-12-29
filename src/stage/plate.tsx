import React from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { Layer } from './rig';
import { plate } from './plate-meta';
import { clamp01, smooth } from './motion';

/* ------------------------------------------------------------------------- */
/* Painted plates on a 2.5D rig                                               */
/* ------------------------------------------------------------------------- */

/**
 * A full-frame painted plate. The art is a finished illustration; the rig only
 * translates it. `drift` adds the slow Ken Burns breathe that keeps a plate
 * alive without ever reading as a slide.
 */
export const Plate: React.FC<{
  scene: string;
  name?: string;
  p?: number;
  dof?: number;
  opacity?: number;
  blend?: React.CSSProperties['mixBlendMode'];
  /** slow push, in stage px, over the shot */
  drift?: { x?: number; y?: number; zoom?: number; rot?: number };
  /** extra vertical offset in stage px, animated by the caller */
  offset?: { x?: number; y?: number };
  filter?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ scene, name = 'bg', p = 1, dof = 0, opacity = 1, blend, drift, offset, filter, style, children }) => {
  const frame = useCurrentFrame();
  const dx = (drift?.x ?? 0) * (frame / 60);
  const dy = (drift?.y ?? 0) * (frame / 60);
  const dz = 1 + (drift?.zoom ?? 0) * (frame / 60);
  const dr = (drift?.rot ?? 0) * (frame / 60);
  return (
    <Layer p={p} dof={dof} opacity={opacity} blend={blend}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate3d(${dx + (offset?.x ?? 0)}px, ${dy + (offset?.y ?? 0)}px, 0) scale(${dz}) rotate(${dr}deg)`,
          transformOrigin: '50% 52%',
          willChange: 'transform',
          ...style,
        }}
      >
        <img
          src={staticFile(`plates/${scene}/${name}.webp`)}
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter,
            display: 'block',
          }}
        />
        {children}
      </div>
    </Layer>
  );
};

/**
 * An isolated cut-out plate planted in stage coordinates. `anchorX/anchorY` are
 * the point of the artwork (0..1 of its own box) that sits at `x/y` on stage —
 * feet on the floor, waterline, horizon.
 */
export const Subject: React.FC<{
  scene: string;
  name: string;
  /** stage position of the anchor point */
  x: number;
  y: number;
  /** drawn height in stage px */
  height: number;
  anchorX?: number;
  anchorY?: number;
  p?: number;
  dof?: number;
  opacity?: number;
  rot?: number;
  flip?: boolean;
  filter?: string;
  blend?: React.CSSProperties['mixBlendMode'];
  shadow?: { rx: number; ry: number; opacity: number; tint?: string };
  style?: React.CSSProperties;
}> = ({
  scene,
  name,
  x,
  y,
  height,
  anchorX = 0.5,
  anchorY = 1,
  p = 1,
  dof = 0,
  opacity = 1,
  rot = 0,
  flip = false,
  filter,
  blend,
  shadow,
  style,
}) => {
  const meta = plate(`${scene}/${name}`);
  const width = (meta.w / meta.h) * height;
  return (
    <Layer p={p} dof={dof} opacity={opacity} blend={blend}>
      {shadow ? (
        <div
          style={{
            position: 'absolute',
            left: x - shadow.rx,
            top: y - shadow.ry,
            width: shadow.rx * 2,
            height: shadow.ry * 2,
            borderRadius: '50%',
            background: `radial-gradient(closest-side, ${shadow.tint ?? 'rgba(4,6,10,1)'} 0%, transparent 100%)`,
            opacity: shadow.opacity,
            filter: 'blur(14px)',
          }}
        />
      ) : null}
      <img
        src={staticFile(`plates/${scene}/${name}.webp`)}
        alt=""
        style={{
          position: 'absolute',
          left: x - width * anchorX,
          top: y - height * anchorY,
          width,
          height,
          transform: `rotate(${rot}deg) scaleX(${flip ? -1 : 1})`,
          transformOrigin: `${anchorX * 100}% ${anchorY * 100}%`,
          filter,
          display: 'block',
          ...style,
        }}
      />
    </Layer>
  );
};

/* ------------------------------------------------------------------------- */
/* Focus                                                                      */
/* ------------------------------------------------------------------------- */

/** Rack focus: a blur amount that eases between two depths over a window. */
export const rack = (frame: number, from: number, to: number, start: number, end: number): number =>
  from + (to - from) * smooth(clamp01((frame - start) / Math.max(1, end - start)));

/* ------------------------------------------------------------------------- */
/* Light                                                                      */
/* ------------------------------------------------------------------------- */

/**
 * Halation: bright areas bloom into a warm halo the way a fast film stock does,
 * without dimming the mid-tones the way a plain screen blend would.
 */
export const Halation: React.FC<{ amount?: number; tint?: string; blur?: number }> = ({
  amount = 0.22,
  tint = '#FFB877',
  blur = 26,
}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background: `radial-gradient(60% 40% at 50% 42%, ${tint} 0%, transparent 72%)`,
      opacity: amount,
      mixBlendMode: 'soft-light',
      filter: `blur(${blur}px)`,
      pointerEvents: 'none',
    }}
  />
);

/** Volumetric wedge: one soft shaft of light with dust drifting through it. */
export const Beam: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  opacity?: number;
  tint?: string;
}> = ({ x, y, w, h, rot = 0, opacity = 0.3, tint = '#FFD9A0' }) => {
  const frame = useCurrentFrame();
  const breathe = 0.82 + 0.18 * Math.sin(frame / 46);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `rotate(${rot}deg)`,
        transformOrigin: '50% 0%',
        background: `linear-gradient(180deg, ${tint} 0%, transparent 92%)`,
        opacity: opacity * breathe,
        filter: 'blur(18px)',
        mixBlendMode: 'screen',
        maskImage: 'linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%)',
        pointerEvents: 'none',
      }}
    />
  );
};

/* ------------------------------------------------------------------------- */
/* Typographic callouts                                                       */
/* ------------------------------------------------------------------------- */

/**
 * A small optical badge — a museum label, not a UI card: no box, no border, just
 * tracked-out type sitting on the plate with a hairline rule that wipes in.
 */
export const Badge: React.FC<{
  label: string;
  sub?: string;
  side?: 'left' | 'right';
  top?: number;
  at?: number;
}> = ({ label, sub, side = 'left', top = 250, at = 0 }) => {
  const frame = useCurrentFrame();
  const t = smooth(clamp01((frame - at) / 16));
  const rule = smooth(clamp01((frame - at - 6) / 20));
  if (t <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        [side]: 72,
        opacity: t,
        transform: `translateY(${(1 - t) * 8}px)`,
        textAlign: side === 'left' ? 'left' : 'right',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
          fontSize: 25,
          fontWeight: 600,
          letterSpacing: 5.2,
          color: 'rgba(255,246,232,0.94)',
          textTransform: 'uppercase',
          textShadow: '0 2px 12px rgba(0,0,0,0.75)',
        }}
      >
        {label}
      </div>
      <div
        style={{
          height: 1,
          width: `${rule * 150}px`,
          marginTop: 10,
          marginLeft: side === 'left' ? 0 : 'auto',
          background: 'linear-gradient(90deg, rgba(255,214,160,0.85), rgba(255,214,160,0))',
        }}
      />
      {sub ? (
        <div
          style={{
            marginTop: 10,
            fontFamily: 'ui-sans-serif, system-ui, sans-serif',
            fontSize: 19,
            fontWeight: 500,
            letterSpacing: 2.6,
            color: 'rgba(255,232,204,0.66)',
            textShadow: '0 2px 10px rgba(0,0,0,0.8)',
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

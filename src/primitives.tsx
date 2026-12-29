import React, { ReactNode } from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { C, EASE, M } from './theme';
import { SANS, SERIF } from './fonts';

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const useProgress = (delay = 0, duration = 26, ease: (t: number) => number = EASE.out) => {
  const frame = useCurrentFrame();
  return interpolate(frame - delay, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });
};

export const useTimeline = (delay = 0, duration = 26) => {
  const frame = useCurrentFrame();
  return (offset: number, length = duration) => clamp01((frame - delay - offset) / length);
};

export const useSpringIn = (
  delay = 0,
  config: { damping?: number; mass?: number; stiffness?: number; overshootClamping?: boolean } = {},
) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, mass: 0.7, stiffness: 120, ...config },
  });
};

/** Fine paper stock with light bloom, fibers and edge burn. */
export const Paper: React.FC<{ tone?: 'light' | 'warm' | 'ink'; children?: ReactNode }> = ({
  tone = 'light',
  children,
}) => {
  const isInk = tone === 'ink';
  const base = isInk
    ? 'linear-gradient(172deg, #101A24 0%, #16222D 46%, #0C1319 100%)'
    : tone === 'warm'
      ? `linear-gradient(172deg, ${C.paperWarm} 0%, ${C.paperDeep} 62%, ${C.paperShade} 100%)`
      : `linear-gradient(172deg, ${C.paper} 0%, ${C.paperWarm} 56%, ${C.paperDeep} 100%)`;
  return (
    <AbsoluteFill style={{ backgroundColor: isInk ? '#0E161E' : C.paper }}>
      <AbsoluteFill style={{ background: base }} />
      <AbsoluteFill
        style={{
          background: isInk
            ? 'radial-gradient(72% 42% at 30% 6%, rgba(120,170,190,0.16), rgba(0,0,0,0) 72%)'
            : 'radial-gradient(68% 40% at 28% 4%, rgba(255,253,246,0.92), rgba(255,253,246,0) 68%)',
        }}
      />
      <AbsoluteFill
        style={{
          opacity: isInk ? 0.35 : 0.55,
          backgroundImage: isInk
            ? 'repeating-linear-gradient(94deg, rgba(255,253,246,0.035) 0 1px, transparent 1px 9px)'
            : 'repeating-linear-gradient(94deg, rgba(20,29,38,0.028) 0 1px, transparent 1px 8px)',
        }}
      />
      <AbsoluteFill
        style={{
          background: isInk
            ? 'radial-gradient(115% 76% at 50% 48%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.55) 100%)'
            : 'radial-gradient(118% 78% at 50% 46%, rgba(20,29,38,0) 50%, rgba(20,29,38,0.15) 100%)',
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

/** Static paper grain. Rendered small and scaled up to keep the filter cheap. */
export const Grain: React.FC<{ opacity?: number; seed?: number }> = ({ opacity = 0.05, seed = 3 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', opacity, mixBlendMode: 'multiply' }}>
    <svg width={216} height={384} viewBox="0 0 216 384" style={{ width: '100%', height: '100%' }}>
      <filter id={`grain-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves={3} seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={216} height={384} filter={`url(#grain-${seed})`} />
    </svg>
  </AbsoluteFill>
);

export const DotField: React.FC<{
  size?: number;
  gap?: number;
  color?: string;
  opacity?: number;
  from?: number;
  to?: number;
}> = ({ size = 2.6, gap = 46, color = 'rgba(20,29,38,0.3)', opacity = 0.55, from = 0, to = 100 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE.out,
  });
  return (
    <AbsoluteFill
      style={{
        opacity: opacity * p,
        backgroundImage: `radial-gradient(circle at ${size}px ${size}px, ${color} ${size * 0.55}px, rgba(0,0,0,0) ${size * 0.62}px)`,
        backgroundSize: `${gap}px ${gap}px`,
      }}
    />
  );
};

type TextProps = {
  children: ReactNode;
  delay?: number;
  duration?: number;
  style?: React.CSSProperties;
  color?: string;
  size?: number;
  weight?: number;
  lineHeight?: number;
  letterSpacing?: number;
  align?: 'left' | 'center' | 'right';
  distance?: number;
};

const baseText = (props: Omit<TextProps, 'children'>): React.CSSProperties => ({
  fontFamily: SERIF,
  fontSize: props.size ?? 84,
  fontWeight: props.weight ?? 700,
  lineHeight: props.lineHeight ?? 1.04,
  letterSpacing: props.letterSpacing ?? -1.6,
  color: props.color ?? C.ink,
  textAlign: props.align ?? 'left',
  margin: 0,
  ...props.style,
});

/** Masked line: the text rises out of a clipping window. */
export const MaskText: React.FC<TextProps & { serif?: boolean }> = ({
  children,
  delay = 0,
  duration = 30,
  distance = 118,
  serif = true,
  ...rest
}) => {
  const p = useProgress(delay, duration);
  return (
    <div style={{ overflow: 'hidden', paddingBottom: '0.08em', marginBottom: '-0.08em' }}>
      <div
        style={{
          ...baseText(rest),
          fontFamily: serif ? SERIF : SANS,
          transform: `translateY(${(1 - p) * distance}%)`,
          opacity: interpolate(p, [0, 0.18], [0, 1], { extrapolateRight: 'clamp' }),
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const FadeUp: React.FC<TextProps & { serif?: boolean }> = ({
  children,
  delay = 0,
  duration = 34,
  distance = 26,
  serif = false,
  ...rest
}) => {
  const p = useProgress(delay, duration);
  return (
    <div
      style={{
        ...baseText(rest),
        fontFamily: serif ? SERIF : SANS,
        transform: `translateY(${(1 - p) * distance}px)`,
        opacity: p,
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
};

export const Eyebrow: React.FC<{
  children: ReactNode;
  delay?: number;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
  rule?: boolean;
  ruleColor?: string;
}> = ({ children, delay = 0, color = C.gold, size = 23, style, rule = true, ruleColor }) => {
  const p = useProgress(delay, 24);
  const r = useProgress(delay + 6, 30);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        opacity: p,
        transform: `translateY(${(1 - p) * 14}px)`,
        ...style,
      }}
    >
      {rule ? (
        <span
          style={{
            display: 'block',
            width: 34 * r,
            height: 2.5,
            backgroundColor: ruleColor ?? color,
            borderRadius: 2,
          }}
        />
      ) : null}
      <span
        style={{
          fontFamily: SANS,
          fontSize: size,
          fontWeight: 700,
          letterSpacing: 4.4,
          textTransform: 'uppercase',
          color,
          whiteSpace: 'nowrap',
        }}
      >
        {children}
      </span>
    </div>
  );
};

export const Body: React.FC<TextProps> = ({ children, delay = 0, duration = 32, distance = 20, ...rest }) => {
  const p = useProgress(delay, duration);
  return (
    <p
      style={{
        fontFamily: SANS,
        fontSize: rest.size ?? 36,
        fontWeight: rest.weight ?? 500,
        lineHeight: rest.lineHeight ?? 1.42,
        letterSpacing: rest.letterSpacing ?? -0.2,
        color: rest.color ?? C.inkSoft,
        margin: 0,
        transform: `translateY(${(1 - p) * distance}px)`,
        opacity: p,
        ...rest.style,
      }}
    >
      {children}
    </p>
  );
};

export const Rule: React.FC<{ progress: number; color?: string; thickness?: number; width?: number | string; style?: React.CSSProperties }> = ({
  progress,
  color = C.inkLine,
  thickness = 1.5,
  width = '100%',
  style,
}) => (
  <div
    style={{
      width,
      height: thickness,
      backgroundColor: color,
      transform: `scaleX(${progress})`,
      transformOrigin: 'left center',
      ...style,
    }}
  />
);

/** Hand-drawn underline that draws itself. */
export const InkUnderline: React.FC<{ progress: number; color?: string; width?: number; height?: number }> = ({
  progress,
  color = C.gold,
  width = 420,
  height = 18,
}) => (
  <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: 'block', overflow: 'visible' }}>
    <path
      d={`M4 11 C ${width * 0.22} 4, ${width * 0.42} 16, ${width * 0.62} 9 S ${width * 0.86} 5, ${width - 4} 12`}
      fill="none"
      stroke={color}
      strokeWidth={4.2}
      strokeLinecap="round"
      strokeDasharray={width}
      strokeDashoffset={width * (1 - progress)}
    />
  </svg>
);

export const PushIn: React.FC<{
  children: ReactNode;
  from?: number;
  to?: number;
  duration?: number;
  origin?: string;
  style?: React.CSSProperties;
}> = ({ children, from = 1, to = 1.055, duration = 260, origin = '50% 42%', style }) => {
  const p = useProgress(0, duration, EASE.inOut);
  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${from + (to - from) * p})`,
        transformOrigin: origin,
        willChange: 'transform',
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Small caps tag with a hairline frame, used for citations. */
export const Cartouche: React.FC<{
  reference: string;
  sub?: string;
  delay?: number;
  tone?: 'light' | 'ink';
  width?: number;
}> = ({ reference, sub, delay = 0, tone = 'light', width }) => {
  const p = useProgress(delay, 30);
  const q = useProgress(delay + 8, 34);
  const ink = tone === 'light' ? C.ink : C.paper;
  const line = tone === 'light' ? 'rgba(20,29,38,0.22)' : 'rgba(244,236,224,0.3)';
  return (
    <div
      style={{
        width,
        padding: '18px 26px 20px',
        border: `1.5px solid ${line}`,
        borderLeft: `4px solid ${C.gold}`,
        borderRadius: 3,
        opacity: p,
        transform: `translateY(${(1 - p) * 18}px)`,
        backgroundColor: tone === 'light' ? 'rgba(255,253,246,0.5)' : 'rgba(255,253,246,0.05)',
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontSize: 21,
          fontWeight: 700,
          letterSpacing: 3.6,
          textTransform: 'uppercase',
          color: C.gold,
        }}
      >
        {reference}
      </div>
      {sub ? (
        <div
          style={{
            fontFamily: SERIF,
            fontSize: 34,
            fontWeight: 600,
            lineHeight: 1.22,
            letterSpacing: -0.5,
            color: ink,
            marginTop: 10,
            opacity: q,
            transform: `translateY(${(1 - q) * 12}px)`,
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

export const Watermark: React.FC<{ tone?: 'light' | 'ink'; opacity?: number }> = ({
  tone = 'light',
  opacity = 0.62,
}) => {
  const ink = tone === 'light' ? C.ink : C.paper;
  return (
    <div
      style={{
        position: 'absolute',
        top: M.watermark,
        right: M.side,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        opacity,
      }}
    >
      <svg width={26} height={26} viewBox="0 0 26 26">
        <circle cx={13} cy={13} r={11.2} fill="none" stroke={ink} strokeWidth={1.6} />
        <path d="M13 3.4 L15.4 10.6 L22.6 13 L15.4 15.4 L13 22.6 L10.6 15.4 L3.4 13 L10.6 10.6 Z" fill={ink} />
      </svg>
      <span
        style={{
          fontFamily: SANS,
          fontSize: 27,
          fontWeight: 700,
          letterSpacing: 1.4,
          color: ink,
        }}
      >
        @Anakteladan28
      </span>
    </div>
  );
};

export const ChapterTag: React.FC<{
  chapter: string;
  label: string;
  delay?: number;
  tone?: 'light' | 'ink';
}> = ({ chapter, label, delay = 0, tone = 'light' }) => {
  const p = useProgress(delay, 26);
  const q = useProgress(delay + 7, 30);
  const ink = tone === 'light' ? C.ink : C.paper;
  const mute = tone === 'light' ? C.inkMute : 'rgba(244,236,224,0.62)';
  return (
    <div
      style={{
        position: 'absolute',
        top: M.top,
        left: M.side,
        opacity: p,
        transform: `translateY(${(1 - p) * 16}px)`,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: 5,
          color: C.gold,
        }}
      >
        {chapter}
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 25,
          fontWeight: 500,
          letterSpacing: 0.4,
          color: mute,
          marginTop: 8,
          opacity: q,
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const FooterMark: React.FC<{ left: string; right?: string; tone?: 'light' | 'ink'; delay?: number }> = ({
  left,
  right,
  tone = 'light',
  delay = 0,
}) => {
  const p = useProgress(delay, 28);
  const mute = tone === 'light' ? C.inkMute : 'rgba(244,236,224,0.6)';
  return (
    <div
      style={{
        position: 'absolute',
        left: M.side,
        right: M.side,
        bottom: M.bottom,
        opacity: p * 0.9,
      }}
    >
      <Rule progress={p} color={tone === 'light' ? C.inkLine : 'rgba(244,236,224,0.2)'} />
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 16,
        }}
      >
        <span
          style={{
            fontFamily: SANS,
            fontSize: 19,
            fontWeight: 600,
            letterSpacing: 3.2,
            textTransform: 'uppercase',
            color: mute,
          }}
        >
          {left}
        </span>
        {right ? (
          <span
            style={{
              fontFamily: SERIF,
              fontSize: 21,
              fontWeight: 600,
              letterSpacing: 0.4,
              color: mute,
            }}
          >
            {right}
          </span>
        ) : null}
      </div>
    </div>
  );
};

export const Counter: React.FC<{
  to: number;
  delay?: number;
  duration?: number;
  size?: number;
  color?: string;
  suffix?: string;
  weight?: number;
}> = ({ to, delay = 0, duration = 40, size = 150, color = C.ink, suffix = '', weight = 700 }) => {
  const p = useProgress(delay, duration, EASE.out);
  const value = Math.round(to * p).toLocaleString('id-ID');
  return (
    <div
      style={{
        fontFamily: SERIF,
        fontSize: size,
        fontWeight: weight,
        color,
        letterSpacing: -4,
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 0.92,
        display: 'flex',
        alignItems: 'baseline',
        gap: 10,
      }}
    >
      <span>{value}</span>
      {suffix ? (
        <span style={{ fontFamily: SANS, fontSize: size * 0.32, fontWeight: 700, letterSpacing: 1, color }}>{suffix}</span>
      ) : null}
    </div>
  );
};

export const CornerTicks: React.FC<{ color?: string; size?: number; opacity?: number; inset?: number }> = ({
  color = C.inkSoft,
  size = 26,
  opacity = 0.4,
  inset = M.side,
}) => (
  <AbsoluteFill style={{ opacity }}>
    {[
      { top: inset + 66, left: inset },
      { top: inset + 66, right: inset, transform: 'scaleX(-1)' },
      { bottom: inset + 8, left: inset },
      { bottom: inset + 8, right: inset, transform: 'scaleX(-1)' },
    ].map((pos, i) => (
      <svg key={i} width={size} height={size} viewBox="0 0 26 26" style={{ position: 'absolute', ...pos } as React.CSSProperties}>
        <path d="M1 12 L1 1 L12 1" fill="none" stroke={color} strokeWidth={1.8} />
      </svg>
    ))}
  </AbsoluteFill>
);

export const DiagramLabel: React.FC<{
  children: ReactNode;
  delay?: number;
  color?: string;
  align?: 'left' | 'right' | 'center';
  size?: number;
  weight?: number;
  letterSpacing?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, color = C.inkMute, align = 'left', size = 22, weight = 600, letterSpacing = 2.6, style }) => {
  const p = useProgress(delay, 24);
  return (
    <div
      style={{
        fontFamily: SANS,
        fontSize: size,
        fontWeight: weight,
        letterSpacing,
        textTransform: 'uppercase',
        color,
        textAlign: align,
        opacity: p,
        transform: `translateY(${(1 - p) * 10}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Halftone: React.FC<{ opacity?: number; color?: string; gap?: number; radius?: number }> = ({
  opacity = 0.18,
  color = 'rgba(20,29,38,0.4)',
  gap = 9,
  radius = 1.7,
}) => (
  <AbsoluteFill
    style={{
      opacity,
      backgroundImage: `radial-gradient(circle at ${radius}px ${radius}px, ${color} ${radius}px, rgba(0,0,0,0) ${radius + 0.4}px)`,
      backgroundSize: `${gap}px ${gap}px`,
    }}
  />
);

export const SceneFade: React.FC<{ children: ReactNode; inFrames?: number; outFrames?: number }> = ({
  children,
  inFrames = 0,
  outFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const a = inFrames > 0 ? interpolate(frame, [0, inFrames], [0, 1], { extrapolateRight: 'clamp' }) : 1;
  const b =
    outFrames > 0
      ? interpolate(frame, [durationInFrames - outFrames, durationInFrames], [1, 0], {
          extrapolateLeft: 'clamp',
        })
      : 1;
  return <AbsoluteFill style={{ opacity: Math.min(a, b) }}>{children}</AbsoluteFill>;
};

export const GoldDot: React.FC<{ size?: number; color?: string; opacity?: number }> = ({
  size = 8,
  color = C.gold,
  opacity = 1,
}) => (
  <span
    style={{
      display: 'inline-block',
      width: size,
      height: size,
      borderRadius: size,
      backgroundColor: color,
      opacity,
      verticalAlign: 'middle',
    }}
  />
);

/** Compact three-up data strip used under diagram plates. */
export const StatStrip: React.FC<{
  items: { value: string; label: string }[];
  delay?: number;
  tone?: 'light' | 'ink';
  width?: number;
}> = ({ items, delay = 0, tone = 'light', width = 904 }) => {
  const p = useProgress(delay, 30);
  const ink = tone === 'light' ? C.ink : C.paper;
  const mute = tone === 'light' ? C.inkMute : 'rgba(244,236,224,0.56)';
  return (
    <div style={{ width, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      <div style={{ display: 'flex', alignItems: 'stretch', gap: 0 }}>
        {items.map((it, i) => (
          <div
            key={it.label}
            style={{
              flex: 1,
              paddingLeft: i === 0 ? 0 : 22,
              borderLeft: i === 0 ? 'none' : `1px solid ${tone === 'light' ? 'rgba(20,29,38,0.16)' : 'rgba(244,236,224,0.18)'}`,
            }}
          >
            <div
              style={{
                fontFamily: SERIF,
                fontSize: 42,
                fontWeight: 700,
                letterSpacing: -1,
                color: ink,
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1,
              }}
            >
              {it.value}
            </div>
            <div
              style={{
                fontFamily: SANS,
                fontSize: 17,
                fontWeight: 700,
                letterSpacing: 1.8,
                textTransform: 'uppercase',
                color: mute,
                marginTop: 10,
                lineHeight: 1.3,
              }}
            >
              {it.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** One line footnote with a gold tick. */
export const NoteLine: React.FC<{ children: ReactNode; delay?: number; tone?: 'light' | 'ink'; width?: number }> = ({
  children,
  delay = 0,
  tone = 'light',
  width = 904,
}) => {
  const p = useProgress(delay, 28);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        width,
        opacity: p * 0.92,
        transform: `translateY(${(1 - p) * 10}px)`,
      }}
    >
      <span style={{ display: 'block', width: 7, height: 7, borderRadius: 7, backgroundColor: C.gold, marginTop: 9 }} />
      <span
        style={{
          fontFamily: SANS,
          fontSize: 22,
          fontWeight: 500,
          lineHeight: 1.45,
          color: tone === 'light' ? C.inkMute : 'rgba(244,236,224,0.58)',
        }}
      >
        {children}
      </span>
    </div>
  );
};

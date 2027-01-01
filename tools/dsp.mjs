/**
 * Tiny offline DSP kit used to design the score and the sound effects.
 * Everything is deterministic: same seed, same master, every render.
 */

export const SR = 44100;

export const rng = (seed = 1) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

export const buf = (seconds, channels = 2) => {
  const n = Math.max(1, Math.floor(seconds * SR));
  const data = Array.from({ length: channels }, () => new Float32Array(n));
  return { n, channels, data, seconds };
};

export const mixInto = (dst, src, offsetSamples = 0, gain = 1, pan = 0) => {
  const l = 0.5 * (1 - pan) + 0.5;
  const r = 0.5 * (1 + pan) + 0.5;
  for (let c = 0; c < dst.channels; c += 1) {
    const g = (c === 0 ? l : r) * gain;
    const d = dst.data[c];
    const s = src.data[Math.min(c, src.channels - 1)];
    for (let i = 0; i < src.n; i += 1) {
      const j = offsetSamples + i;
      if (j >= 0 && j < dst.n) d[j] += s[i] * g;
    }
  }
};

export const gainAll = (b, g) => {
  for (let c = 0; c < b.channels; c += 1) for (let i = 0; i < b.n; i += 1) b.data[c][i] *= g;
  return b;
};

export const normalize = (b, peak = 0.89) => {
  let max = 0;
  for (let c = 0; c < b.channels; c += 1) for (let i = 0; i < b.n; i += 1) max = Math.max(max, Math.abs(b.data[c][i]));
  if (max < 1e-9) return b;
  const g = peak / max;
  return gainAll(b, g);
};

export const fadeEdges = (b, inS = 0.01, outS = 0.05) => {
  const fi = Math.floor(inS * SR);
  const fo = Math.floor(outS * SR);
  for (let c = 0; c < b.channels; c += 1) {
    const d = b.data[c];
    for (let i = 0; i < fi && i < b.n; i += 1) d[i] *= i / fi;
    for (let i = 0; i < fo && i < b.n; i += 1) d[b.n - 1 - i] *= i / fo;
  }
  return b;
};

export const softClip = (b, drive = 1.4) => {
  for (let c = 0; c < b.channels; c += 1) {
    const d = b.data[c];
    for (let i = 0; i < b.n; i += 1) d[i] = Math.tanh(d[i] * drive) / Math.tanh(drive);
  }
  return b;
};

/* --- oscillators -------------------------------------------------------- */

export const sine = (freq, t) => Math.sin(2 * Math.PI * freq * t);

export const osc = (type, phase) => {
  const p = phase - Math.floor(phase);
  if (type === 'sine') return Math.sin(2 * Math.PI * p);
  if (type === 'tri') return 4 * Math.abs(p - 0.5) - 1;
  if (type === 'saw') return 2 * p - 1;
  if (type === 'square') return p < 0.5 ? 1 : -1;
  return Math.sin(2 * Math.PI * p);
};

/* --- filters ------------------------------------------------------------ */

export const onePoleLp = (cutoff) => {
  const a = Math.exp((-2 * Math.PI * cutoff) / SR);
  let z = 0;
  return (x) => {
    z = x * (1 - a) + z * a;
    return z;
  };
};

export const onePoleHp = (cutoff) => {
  const lp = onePoleLp(cutoff);
  return (x) => x - lp(x);
};

export const svf = (cutoff, q = 0.8, mode = 'bp') => {
  let low = 0;
  let band = 0;
  return (x) => {
    const f = 2 * Math.sin((Math.PI * Math.min(cutoff, SR / 6)) / SR);
    const high = x - low - q * band;
    band += f * high;
    low += f * band;
    if (mode === 'lp') return low;
    if (mode === 'hp') return high;
    return band;
  };
};

/* --- envelopes ---------------------------------------------------------- */

export const adsr = (t, dur, { a = 0.01, d = 0.1, s = 0.7, r = 0.2 } = {}) => {
  if (t < 0 || t > dur) return 0;
  if (t < a) return t / a;
  if (t < a + d) return 1 - (1 - s) * ((t - a) / d);
  if (t < dur - r) return s;
  return Math.max(0, s * (1 - (t - (dur - r)) / r));
};

export const expDecay = (t, tau) => Math.exp(-t / tau);

/* --- reverb (Schroeder) -------------------------------------------------- */

export const reverb = (input, { mix = 0.22, room = 0.72, damp = 0.32 } = {}) => {
  const combs = [1687, 1601, 2053, 2251];
  const allpass = [347, 113, 37];
  const out = buf(input.seconds, input.channels);
  for (let c = 0; c < input.channels; c += 1) {
    const dry = input.data[c];
    const wet = new Float32Array(input.n);
    for (const d of combs) {
      const line = new Float32Array(d);
      let idx = 0;
      const filt = onePoleLp(5200 * damp + 1200);
      for (let i = 0; i < input.n; i += 1) {
        const y = line[idx];
        const v = dry[i] + y * room;
        line[idx] = filt(v);
        idx = (idx + 1) % d;
        wet[i] += y * 0.25;
      }
    }
    for (const d of allpass) {
      const line = new Float32Array(d);
      let idx = 0;
      for (let i = 0; i < input.n; i += 1) {
        const y = line[idx];
        const v = wet[i] + y * 0.5;
        line[idx] = v;
        idx = (idx + 1) % d;
        wet[i] = y - v * 0.5;
      }
    }
    const dst = out.data[c];
    for (let i = 0; i < input.n; i += 1) dst[i] = dry[i] * (1 - mix) + wet[i] * mix;
  }
  return out;
};

/* --- instruments -------------------------------------------------------- */

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export const tome = (name) => {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
  if (!m) throw new Error('bad note ' + name);
  let semi = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  const octave = parseInt(m[3], 10);
  const midi = (octave + 1) * 12 + semi;
  return 440 * Math.pow(2, (midi - 69) / 12);
};

/** Soft analogue pad: detuned saw pair through a slow filter. */
export const pad = (freqs, seconds, { attack = 1.2, release = 2.4, level = 0.2, cutoff = 900 } = {}) => {
  const b = buf(seconds);
  const r = rng(Math.round(freqs[0] * 13));
  for (let c = 0; c < 2; c += 1) {
    const d = b.data[c];
    const lp = onePoleLp(cutoff);
    const lp2 = onePoleLp(cutoff * 0.6);
    for (let i = 0; i < b.n; i += 1) {
      const t = i / SR;
      const env = Math.min(1, t / attack) * (t > seconds - release ? Math.max(0, (seconds - t) / release) : 1);
      let v = 0;
      freqs.forEach((f, k) => {
        const detune = 1 + (c === 0 ? -1 : 1) * (0.0018 + 0.0007 * k);
        const drift = 1 + Math.sin(t * 0.21 + k + c) * 0.0012;
        v += osc('saw', f * detune * drift * t) * (0.6 / freqs.length);
        v += osc('tri', f * 2 * detune * t) * (0.16 / freqs.length);
      });
      v += (r() - 0.5) * 0.004;
      d[i] += lp2(lp(v)) * env * level;
    }
  }
  return b;
};

/** Metallophone pluck — the "gambang" colour of the score. */
export const pluck = (freq, seconds = 1.6, { level = 0.3, bright = 1 } = {}) => {
  const b = buf(seconds);
  const partials = [
    { m: 1, a: 1, t: 0.9 },
    { m: 2.01, a: 0.34 * bright, t: 0.55 },
    { m: 3.02, a: 0.18 * bright, t: 0.34 },
    { m: 5.4, a: 0.07 * bright, t: 0.2 },
    { m: 8.1, a: 0.03 * bright, t: 0.12 },
  ];
  for (let c = 0; c < 2; c += 1) {
    const d = b.data[c];
    for (let i = 0; i < b.n; i += 1) {
      const t = i / SR;
      const attack = Math.min(1, t / 0.004);
      let v = 0;
      partials.forEach((p) => {
        v += Math.sin(2 * Math.PI * freq * p.m * t) * p.a * expDecay(t, p.t);
      });
      d[i] += Math.tanh(v * 1.1) * attack * level * (c === 0 ? 1 : 0.96);
    }
  }
  return b;
};

/** Sub pulse — the low heartbeat, no kick-drum punch. */
export const subPulse = (freq = 55, seconds = 0.9, level = 0.45) => {
  const b = buf(seconds);
  for (let i = 0; i < b.n; i += 1) {
    const t = i / SR;
    const env = expDecay(t, 0.22) * Math.min(1, t / 0.012);
    const v = Math.sin(2 * Math.PI * freq * t * (1 - 0.06 * t)) * env;
    b.data[0][i] += v * level;
    b.data[1][i] += v * level;
  }
  return b;
};

/** Breath-like noise bed. */
export const airBed = (seconds, { level = 0.02, cutoff = 2200 } = {}) => {
  const b = buf(seconds);
  const r = rng(991);
  for (let c = 0; c < 2; c += 1) {
    const lp = onePoleLp(cutoff);
    const hp = onePoleHp(180);
    for (let i = 0; i < b.n; i += 1) {
      const t = i / SR;
      const swell = 0.6 + 0.4 * Math.sin(t * 0.14 + c);
      b.data[c][i] += hp(lp((r() - 0.5) * 2)) * level * swell;
    }
  }
  return b;
};

export const bell = (freq = 528, seconds = 2.6, { level = 0.4 } = {}) => {
  const b = buf(seconds);
  const mod = freq * 1.41;
  for (let i = 0; i < b.n; i += 1) {
    const t = i / SR;
    const index = 3.2 * expDecay(t, 0.35);
    const v = Math.sin(2 * Math.PI * freq * t + Math.sin(2 * Math.PI * mod * t) * index);
    const env = expDecay(t, 0.85) * Math.min(1, t / 0.002);
    const tail = expDecay(t, 1.9) * 0.3 * Math.sin(2 * Math.PI * freq * 2.02 * t);
    b.data[0][i] += (v + tail) * env * level;
    b.data[1][i] += (v + tail) * env * level * 0.97;
  }
  return b;
};

import raw from './cues.json';

export type Cue = {
  file: string;
  atFrame: number;
  frames: number;
  gain: number;
  kind: 'vo' | 'music' | 'sfx';
  rate?: number;
  label?: string;
};

export const cues = raw as Cue[];
export const cueCount = cues.length;

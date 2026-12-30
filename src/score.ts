import voSeconds from './vo-durations.json';

export const W = 1080;
export const H = 1920;
export const FPS = 60;
export const fpsSafe = FPS;

/**
 * The narrator is generated (scripts/generate_vo.py) at a calm, documentary
 * pace, so the master plays the take at unity — no atempo, no pitch smear, and
 * the word timings in src/vo-timestamps.json line up exactly.
 */
export const VO_RATE = 1;

export type SceneId = 'y1' | 'y2' | 'y3' | 'y4' | 'y5' | 'y6' | 'y7' | 'y8' | 'y9';

type VoKey = keyof typeof voSeconds;

const VO = voSeconds as Record<VoKey, number>;

type Blueprint = {
  id: SceneId;
  vo: VoKey;
  chapter: string;
  label: string;
  lead: number;
  tail: number;
};

const BLUEPRINT: Blueprint[] = [
  { id: 'y1', vo: 'vo01', chapter: 'PEMBUKA', label: 'Satu Ayat', lead: 0.3, tail: 0.7 },
  { id: 'y2', vo: 'vo02', chapter: 'FAKTA 01', label: 'Ujung Jari', lead: 0.26, tail: 0.42 },
  { id: 'y3', vo: 'vo03', chapter: 'FAKTA 02', label: 'Besi yang Turun', lead: 0.26, tail: 0.42 },
  { id: 'y4', vo: 'vo04', chapter: 'FAKTA 03', label: 'Gunung sebagai Pasak', lead: 0.26, tail: 0.42 },
  { id: 'y5', vo: 'vo05', chapter: 'FAKTA 04', label: 'Dua Laut', lead: 0.26, tail: 0.42 },
  { id: 'y6', vo: 'vo06', chapter: 'FAKTA 05', label: 'Langit yang Meluas', lead: 0.26, tail: 0.42 },
  { id: 'y7', vo: 'vo07', chapter: 'FAKTA 06', label: 'Siklus Air', lead: 0.26, tail: 0.42 },
  { id: 'y8', vo: 'vo08', chapter: 'RANGKUMAN', label: 'Enam Tanda', lead: 0.34, tail: 0.6 },
  { id: 'y9', vo: 'vo09', chapter: 'PENUTUP', label: 'Yang Belum Dibaca', lead: 0.34, tail: 1.6 },
];

export type Scene = Blueprint & {
  index: number;
  from: number;
  durationInFrames: number;
  voFrames: number;
  leadFrames: number;
  tailFrames: number;
  voStart: number;
};

const built: Scene[] = [];
let cursor = 0;
BLUEPRINT.forEach((bp, index) => {
  const voFrames = Math.round((VO[bp.vo] * FPS) / VO_RATE);
  const leadFrames = Math.round(bp.lead * FPS);
  const tailFrames = Math.round(bp.tail * FPS);
  const durationInFrames = leadFrames + voFrames + tailFrames;
  built.push({
    ...bp,
    index,
    from: cursor,
    durationInFrames,
    voFrames,
    leadFrames,
    tailFrames,
    voStart: cursor + leadFrames,
  });
  cursor += durationInFrames;
});

export const scenes: Scene[] = built;
export const TOTAL_FRAMES = cursor;
export const TOTAL_SECONDS = TOTAL_FRAMES / FPS;
export const LAST_SCENE = scenes[scenes.length - 1];

export const getScene = (id: SceneId): Scene => {
  const found = scenes.find((s) => s.id === id);
  if (!found) throw new Error('Unknown scene: ' + id);
  return found;
};

/** Absolute frame for a time offset (seconds) inside a scene. */
export const at = (id: SceneId, seconds: number): number =>
  getScene(id).from + Math.round(seconds * FPS);

export const voFile = (id: SceneId): string => `vo/${getScene(id).vo}.mp3`;

if (TOTAL_SECONDS < 160 || TOTAL_SECONDS > 179) {
  // eslint-disable-next-line no-console
  console.warn(
    `[score] Duration ${TOTAL_SECONDS.toFixed(2)}s is outside the 2:40-2:59 production window.`,
  );
}

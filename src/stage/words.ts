import NARRATION_JSON from './narration.json';

/**
 * Narration, word for word. The spoken audio is generated from these exact
 * strings, so the captions, the callouts and the QA gate can all be trusted at
 * any timestamp. The text lives in narration.json so plain-node tools can read
 * the same source.
 */
export const NARRATION = NARRATION_JSON as Record<string, readonly string[]>;

export type NarrationKey = keyof typeof NARRATION_JSON;

/** Flattens the narration into the word list used for word-sync. */
export const wordsOf = (key: NarrationKey): string[] =>
  (NARRATION[key] as readonly string[]).join(' ').split(/\s+/).filter(Boolean);

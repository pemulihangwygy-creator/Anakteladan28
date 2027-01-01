export type SceneProps = {
  /** frames before the narration starts */
  lead: number;
  /** narration length in frames */
  vo: number;
  /** the scene's own length in frames (without the dissolve tail) */
  D: number;
};

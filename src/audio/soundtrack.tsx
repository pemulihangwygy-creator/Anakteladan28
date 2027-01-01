import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { cues } from './cues';

/**
 * Single audio layer for the whole film. The same cue sheet is consumed by
 * tools/mix.mjs (ffmpeg), so the Studio preview and the rendered master match.
 */
export const Soundtrack: React.FC = () => (
  <>
    {cues.map((cue, i) => (
      <Sequence key={`${cue.file}-${cue.atFrame}-${i}`} from={cue.atFrame} durationInFrames={Math.max(1, cue.frames)} layout="none" name={cue.label ?? cue.file}>
        <Audio src={staticFile(cue.file)} volume={cue.gain} playbackRate={cue.rate ?? 1} />
      </Sequence>
    ))}
  </>
);

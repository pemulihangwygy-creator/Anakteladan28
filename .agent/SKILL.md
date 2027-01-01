# Anakteladan28 — production skill (living document)

Vertical editorial motion-graphics for YouTube Shorts, 1080x1920 @ 60fps, 2:40-2:59.
Remotion + TypeScript only. Everything renders on GitHub Actions.

## Hard rules (do not regress)
- Deliverable: one MP4 (H.264, yuv420p, 60fps, 1080x1920) + a YouTube package file. Nothing else goes to Drive.
- No progress bars / duration indicators anywhere on screen.
- Channel watermark `@Anakteladan28` top-right, every frame, tone-aware (ink on paper, paper on ink).
- No generated images. All art is hand-authored SVG + CSS.
- Audio: VO/music/SFX as MP3 only, final master AAC inside MP4. Never deliver WAV.
- Duration must land in 160.0-179.0 s. `npm run score` warns outside the window; fix the VO, not the padding.
- Do not typeset Qur'anic Arabic from memory. Reference cartouche + verified Indonesian translation.
- Voice: single consistent Indonesian male narrator for the whole episode.

## Pipeline
1. `npm run vo` — measure `public/vo/vo0N.mp3` -> `src/vo-durations.json`.
2. `npm run score` — esbuild bundles `src/score.ts` -> `out/score.mjs` (single timeline source).
3. `npm run audio` — score + SFX synthesis from `tools/dsp.mjs`, writes `public/audio/*.mp3` and `src/audio/cues.json`.
4. `npm run mix` — ffmpeg mixes cues to `out/mix.m4a`, loudnorm -14 LUFS.
5. Render: `Episode render` workflow splits frames into chunks (matrix), renders muted video per chunk, assembles with `ffmpeg concat -c copy`, muxes the master audio.

## Visual language (current)
- Paper palette: `#F4ECE0` stock, `#141D26` ink, `#AC802A` gold, `#1C574F` teal, `#9F432B` rust.
- Serif display (Fraunces) + Plus Jakarta Sans for labels/body. Tabular numerals for stats.
- Beats: chapter tag -> oversized ordinal -> masked headline -> art plate -> verse plate.
- Texture: static feTurbulence grain at 0.042 + edge burn, identical in every scene.
- Motion: `EASE.out` masked-line reveals, 1.0-1.06 push-ins, stroke-dashoffset drawing, no neon, no glitch, no particle spam.

## File map
- `src/score.ts` timeline, `src/scenes/script.tsx` registry + texture, `src/scenes/y1..y9.tsx` scenes,
  `src/scenes/visuals.tsx` illustration system, `src/primitives.tsx` motion/typography kit,
  `tools/dsp.mjs` DSP kit, `tools/audio.mjs` score design, `tools/mix.mjs` master mix.

## Quality gates before delivery
- `npx tsc --noEmit` clean.
- Visual review workflow: render stills for every scene, check margins, overlap, safe areas.
- Watermark legible on both tones; nothing critical below y=1620 (Shorts UI).
- Audio: VO intelligible, music at -22-ish dB under VO, SFX sparse (one accent per 5-6 s).

## CI audio: the ffmpeg trap
`ubuntu-latest` runners ship without `ffmpeg`. Remotion's renderer uses a bundled binary, so video jobs pass
while `npm run mix` throws `spawnSync ffmpeg ENOENT`. Guard every audio/assembly step:

```yaml
- name: Install ffmpeg
  run: |
    if ! command -v ffmpeg >/dev/null; then
      sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg
    fi
```

Then mux with `-shortest -movflags +faststart`; a longer music bed otherwise extends the container past the picture.

## Rescuing a run whose audio job failed
Chunk artifacts survive for days. Do not re-render: dispatch the assembly lane with the failed run id,

```bash
gh workflow run preview.yml -f frames=assemble -f scale=<run-id>
```

and it will `gh run download <run-id>`, mix fresh audio, concat, mux and commit `delivery/`.

## Reading failures without logs
Step conclusions via `gh api repos/:o/:r/actions/runs/:id/jobs --jq '.jobs[].steps[]'` localise the fault;
for the message itself, dispatch a lane that pipes the command into `qc/debug.log` and commits it.

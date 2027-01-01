# Production memory

## Episode 001 — "Sains dalam Al-Qur'an yang terbukti"
- Topic selection: religious-science listicle, Indonesian language, 6 facts, hook = Prof. Tejatat Tejasen
  (Chiang Mai University) reciting the shahada at a Riyadh medical conference in the 1980s.
- Narration generated in 9 segments, one MP3 per scene, so scene length = lead + VO + tail.
- Facts used: fingerprint uniqueness (1880), iron from supernovae (1957 B2FH), mountain roots / isostasy (1855),
  Mediterranean-Atlantic halocline (1873), expanding universe (1929), water cycle (1674).
- Lesson: a 170 s VO plus pads overruns the 179 s ceiling. Keep narration around 158-162 s of raw speech.
- Lesson: speech must be generated in one batch per turn; the tool caps at 10 clips per turn.
- Remotion stills via `Visual review` workflow is the fastest QC loop (no local Chrome available here).

## Reusable numbers
- Scene layout: chapter tag y=286/448, art 606-1300, verse plate 1310-1580, footer bottom 176.
- Safe text band: 200-1620 on a 1920 canvas.
- Music: 66 BPM, D minor, 4-bar loop (Dm9 - Bbmaj7 - Fmaj7 - Csus2), metallophone motif + sub pulse.

## Pipeline lessons (hard-won)
- GitHub-hosted ubuntu runners have **no ffmpeg** and no system Chrome. Remotion ships its own ffmpeg for
  rendering, so chunks render fine while `npm run mix` dies with `spawnSync ffmpeg ENOENT`.
  Always add `Install ffmpeg` (`apt-get install -y ffmpeg`) to any job that concats, muxes or probes.
- Workflow logs live in `*.blob.core.windows.net`, which is unreachable from the agent sandbox, and
  `gh run download` fails there too. Two reliable escapes:
  1. commit the artifacts (`qc/`, `delivery/`) from inside the job, then `git fetch && git reset --hard`;
  2. add a `mixdebug` style lane that writes a full `debug.log` into `qc/` so the failure text is readable.
- Job/step conclusions from `gh api .../jobs` are readable even when logs are not — enough to localise a fault.
- Chunk matrix: `size = ceil(total / n)`; 8 chunks of ~1290 frames render in ~9 min wall time, 2 min per job.
- A finished chunk set can be assembled without re-rendering: dispatch the `assemble` lane of
  `Visual review` with `frames=assemble` and `scale=<run id>`; it pulls that run's artifacts with `gh run download`.
- Mux with `-shortest`, otherwise the music tail (bed is a few seconds longer than picture) leaves a frozen
  final frame and inflates the container duration.
- In-repo master target: CRF 20 at 1080x1920x60 for 173 s lands around 23 MB, comfortably inside the 96 MB guard.

## Layout rules that survived QC
- `PushIn` needs flex centring on its `AbsoluteFill`, or plates collapse to intrinsic size and pin to the top.
- SVG plates must receive explicit `width`/`height` in px; `width="100%"` yields zero height in a flex band.
- A plate whose `viewBox` is cropped must **not** set `overflow: visible`, or the art bleeds over stats and verse.
- Keep diagram annotations inside the SVG. Overlay `NoteLine`/`DiagramLabel` rows always collide with art.
- No on-screen page counters or "n / 9" footers anywhere: the brief forbids progress indicators.

## Episode 001 — SHIPPED
- Master: `delivery/Anakteladan28_1080p60.mp4`, 23.2 MB, 1080x1920, 60 fps, H.264 + AAC 48 kHz stereo,
  10320 frames = 172.02 s. Video and audio tracks now end together (`-shortest`).
- Drive: video `1eOySmixvdYSkXYW9DqI9lqnZzdxD9Wig`, YouTube package `1HTWUBYuZWXKgRiBbLKurTRtcZF2p7x1E`.
- Scene map and beat timings are in `src/scenes/score` + the y1..y9 files; timeline total lives in `out/score.mjs`.
- Episode 002 checklist: read this file first, reuse `preview.yml` for stills, `render.yml` for chunks,
  the `Visual review` assemble lane only as a rescue path.

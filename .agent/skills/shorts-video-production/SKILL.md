---
name: shorts-video-production
description: >
  End-to-end production skill for Anakteladan28 YouTube Shorts: 1080x1920 @ 60fps,
  2:40-2:59, 2D motion graphics rendered headlessly with @napi-rs/canvas + TypeScript,
  assembled by ffmpeg, with a fully synthesized procedural soundtrack. Use this skill
  for every new episode. It encodes all lessons learned from EP.01.
---

# Skill: YouTube Shorts Motion-Graphics Production (Anakteladan28)

## When to use
Producing any vertical short (9:16) for the channel @Anakteladan28: educational
facts/insight videos in Indonesian, professional flat 2D motion-graphics style.

## Pipeline (proven, works offline in sandbox)
1. `cd render && npm install` (needs `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt`
   — sandbox TLS interception breaks npm otherwise).
2. `npx tsc -p tsconfig.json`
3. Frame QA: `node dist/index.js --probe` → PNG samples in `render/build/`.
4. Full render: `FFMPEG_BIN=<imageio-ffmpeg path> node dist/index.js --pipe --out build/episode.mp4`
   Frames are piped as raw RGBA straight into ffmpeg (libx264 CRF18 + AAC 192k) —
   no intermediate frame files.
5. Verify: duration 160-179 s, 1080x1920, 60 fps, h264 + aac, faststart.

## Toolchain facts (this sandbox)
- ffmpeg: `pip3 install --user --break-system-packages imageio-ffmpeg` → binary at
  `~/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-*`
  (v9, has libx264 + aac). apt and github-releases downloads are BLOCKED.
- npm works only with the CA override above. PyPI works normally.
- Fonts: npm packages `@expo-google-fonts/{plus-jakarta-sans,inter,amiri}` ship TTFs;
  register via `GlobalFonts.registerFromPath`.
- `canvas.toBuffer('raw')` is invalid; use `ctx.getImageData().data` for RGBA.
- `canvas.toBuffer('image/png')` (not 'png').
- Headless pixel format: RGBA, premultiplied-safe; feed ffmpeg `-pix_fmt rgba`.

## Design language (locked for the channel — keep consistent, evolve slowly)
- BG deep navy #0B1220, ink #F4EFE4, single gold accent #E9B44C, steel-blue #7FB3D9.
  Matte flat fills, 1-3 px strokes, generous margins (120 px), vignette + light film grain.
- Fonts: Plus Jakarta Sans 800/700 for headings, Inter 400/500/600 for body, Amiri
  for Arabic verse cards (Arabic shaping works in @napi-rs/canvas).
- Voice: documentary, calm, premium. NO neon, NO glow spam, NO AI-slop gradients.
- Persistent drifting starfield + slow nebula washes bind scenes together;
  per-scene ken-burns camera push (1.00-1.05 scale over scene).
- Motion: expoOut for entrances, backOut for chips (overshoot ≤1.35), word-stagger
  kinetic text (0.06-0.09 s/word), draw-on underlines and checkmarks.
- Numbers animate with tabular counters (fixed digit advance, id-ID thousand dots).
- Watermark `@Anakteladan28` top-right at 34 px Inter SemiBold, 62% alpha, always.

## Story architecture (viral structure)
8 scenes / 174 s: hook question (8.5) → series title + roadmap (11.5) → 4 fact
scenes (27/29/29/28) → reflection + ayat card (20) → recap + CTA outro (21).
Rules: hook must be a question in first 2 s; every fact scene = chip label,
2-line headline, one hero illustration, one animated number, one discovery card
(year chip + name + 2 lines); ladder/checklist rows appear on 2.2 s beats;
no progress bars of any kind anywhere.

## Audio (fully procedural, ships as AAC — never WAV)
`src/audio.ts` synthesizes: Dm-Bb-F-C pad bed (8.5 s chords, detuned doubles,
sub root), sparse plucked arp with 0.375 s echo, noise sweeps on transitions,
booms on reveals, ticks on counters, chimes on chips, riser + bell at finale.
Master: tanh soft-clip, normalize -1.2 dBFS. If `render/audio/vo.mp3` exists it
is decoded via ffmpeg, mixed, and the bed ducks -8 dB with a 250 ms smoother.
VO script lives in the episode's YouTube package; record it there when available.

## Hard QA checklist (all must pass before upload)
- [ ] Duration 160-179 s (2:40-2:59) — 174.0 s default.
- [ ] 1080x1920, 60 fps, h264 high, yuv420p, aac 48 kHz, +faststart.
- [ ] No text overlap at any probe time (run probe at dense times incl. t+0.3 offsets).
- [ ] No element crosses 1080-120 px safe margins; watermark always visible.
- [ ] measureText width check for EVERY single-line headline and counter at its
      exact font+size (both slipped through probe QA in EP.01 — verify on the
      rendered MP4 too, extract frames with ffmpeg at 5-8 beat times).
- [ ] No progress bars / page-progress UI.
- [ ] Audio peak ≤ -1 dBFS, no clipping, bed ducks under VO if present.

## Episode production loop (next episodes)
1. Pick topic in the same niche family (langit/alam semesta/sains-islami/fakta menakjubkan).
2. Write 8-scene storyboard with exact beat times; derive audio cue times from it.
3. Copy scenes.ts structure, keep core.ts and audio.ts engines unchanged unless
   upgrading (then bump this skill + memory log).
4. Probe → fix layouts → render → verify → upload video + YouTube package to Drive.

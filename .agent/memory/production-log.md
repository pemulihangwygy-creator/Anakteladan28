# Production Memory — @Anakteladan28

Rolling log of what was produced and what changed in the toolkit. Newest first.
Skill reference: `.agent/skills/shorts-video-production/SKILL.md`

## EP.01 — "Alamat Kita di Alam Semesta" (2026-12-29)
- Topic: 4 kosmic facts tied to QS. Adz-Dzariyat 47 (CMB 380.000 yr, expanding
  sky / Hubble 1929, cosmic address ladder to Laniakea, supernova-made atoms).
- Output: `render/build/episode.mp4` — 1080x1920, 60 fps, 174.0 s (2:54),
  h264 high CRF18 + AAC 192k, procedural score, watermark top-right.
- Scenes: 8 (hook 8.5 / title 11.5 / cmb 27 / expand 29 / address 29 /
  supernova 28 / ayat 20 / outro 21).
- Layout lessons encoded into skill: split two-line headlines manually (never
  trust kline wrap on 800-weight 66-68 px), gate counters with alpha fade so
  `0 TAHUN` never shows, discovery card 840x240 with 2 detail lines max,
  galaxy spiral must be bounded (use normalized-angle power curve, not exp),
  ladder rows 840 wide with glyph zone at x+748.
- Audio cue times locked to scene beats: booms [10.6, 25.4, 53.6, 110.6, 118.0,
  140.5, 158.2], ladder ticks/chimes [80.6..91.6 @2.2s], counter ticks at
  29.8/61.6, ayat chime 140.6, riser 136.6, bells 158/166.
- Env fixes: npm needs `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt`;
  ffmpeg from imageio-ffmpeg wheel (apt/github-release blocked); render speed
  ~0.035 s/frame → ~6-7 min for 10,440 frames; pipe RGBA directly into ffmpeg.
- VO: no Indonesian TTS available offline (piper releases unreachable) — score
  only; full narration script included in the YouTube package for future
  VO-overlay versions.

## EP.01 final QA round (same day)
- Found in final MP4 QA (always QA on the rendered MP4, not only probes):
  1) 92 px 800-weight headline "DI MANA LETAK KITA?" wrapped to 2 lines and the
     underline (measured at 92 px) sliced through line two → measure with the
     ACTUAL font+size; 76 px fits one line (803 px < 840 usable).
  2) 13.8-miliar counter at 78 px overflowed safe margins mid-animation
     ("11.145.755.071 TAHUN") → dropped to 56 px (677 px final width).
- Rule added: before render, run `measureText` width checks for every
  counter target value and single-line headline at its exact size.
- Final verified output: render/build/episode.mp4 — 2:54.00, 1080x1920,
  60 fps h264 High CRF18 + AAC 192k, 44.8 MB, faststart. Uploaded to Drive
  together with deliverables/YouTube_Package.md.

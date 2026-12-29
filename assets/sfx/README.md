# Sound slots — real recordings only

The mix reads nothing but these files. Nothing is synthesised: if a file is
missing, that slot stays silent rather than being filled with a generated
whoosh, ping or noise burst.

## Naming

- `amb_<key>.wav` — ambience beds, one per scene (see `src/audio/sfx-plan.json`).
- `fx_<key>.wav` — foley hits, placed frame-exact by the plan.

Format: 48 kHz / 24-bit WAV, stereo, trimmed, no music, no narration.

Ambience keys: `hall`, `quiet-room`, `cosmos`, `altitude`, `hydrophone`,
`desert-night`, `rain`, `room-warm`, `dawn`.

Foley keys: `room-shift`, `paper-turn`, `badge-click`, `focus-motor`,
`ember-hiss`, `sub-thud`, `stone-rumble`, `water-muffle`, `bubble-run`,
`cloth-move`, `rain-surge`, `stream`, `card-slide`, `lantern`.

Beds should run at least 25 s so they can be J-cut 0.9 s early and crossfaded
under a whole scene. Hits should be under 2 s and dry — space is added in the
mix, not baked in.

## Mix behaviour

`tools/mix.mjs` builds five stems: narration (de-essed, high-passed, gently
compressed), ambience, foley, score, master. Music and ambience are carved with
a −2.5 dB pocket between 300 Hz and 3.5 kHz, and both are sidechained to the
narration (6:1, 120 ms attack, 450 ms release) so the voice never fights the bed.
Master: −14 LUFS integrated, −1.0 dBTP.

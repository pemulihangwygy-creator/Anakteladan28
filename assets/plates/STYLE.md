# Plate style bible — @Anakteladan28 episode 001

One look, every scene. Plates are painted illustrations, never vector primitives.

## Medium

Semi-realistic 2D painterly editorial illustration — the register of a high-end natural
history plate or a documentary matte painting. Visible brushwork, soft lost-and-found
edges, tactile surface shading, ambient occlusion in the crevices, rim light on the
near edge of every form. Volumetric light with dust in it. Aerial perspective:
distant planes lose contrast and gain the sky's hue. Paper/film grain 2–4% over
everything, never a clean digital gradient.

## Palette

- Master grade: deep navy shadows (`#0A1220`), warm amber light (`#E8A85C`), bone
  highlights (`#F3E4C9`).
- Each chapter leans one way inside that envelope:
  - y1 hall — amber lamplight, walnut, tobacco brown
  - y2 macro skin — warm rose-ochre, ivory highlights
  - y3 deep space / iron — indigo-black, molten orange, white-hot core
  - y4 mountain — cold alpine blue above, ember-amber mantle below
  - y5 strait — Atlantic teal-green vs Mediterranean indigo, turquoise caustics
  - y6 sky — dusk violet, brass, first stars
  - y7 water cycle — storm slate, wet green, sunbreak gold
  - y8 recap — the six plates, graded together, frosted glass between them
  - y9 dawn — dark teal to amber horizon, one warm point of lantern light

## Camera & light rules

- Light always comes from somewhere real: window, lantern, star, sunbreak.
- 2.5D parallax only: sky 0.10, far 0.30, mid 0.45, hero 1.00, foreground 1.35.
- No static holds longer than six seconds; every plate drifts or pushes.
- Transitions: dissolve through mist/flare, match cut on a shape, or rack focus.
  Never a wipe, never a slide.

## Plate contract

`assets/plates/<scene>/<layer>.webp`
- `bg` 2160×3840 (2× output), opaque, the whole environment including any crowd.
- `mg` 2160×3840, RGBA, isolated midground subject, keyed from chroma.
- `fg` 2160×3840, RGBA, isolated foreground subject or occlusion element, keyed.
- `fx` 2160×3840, RGBA, atmospheric overlay (light shafts, mist, particles) — optional.

Nothing is drawn in code that represents a human, animal, plant, mountain, star,
machine or scientific object. Code only moves, masks, grades and lights the plates.

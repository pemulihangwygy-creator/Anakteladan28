#!/usr/bin/env python3
"""Build visual-review contact sheets and measure still quality on GitHub Actions."""

import json
import pathlib
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

ROOT = pathlib.Path(__file__).resolve().parents[1]
REVIEW = ROOT / "out" / "review"
PREVIEW = ROOT / "preview"
PREVIEW.mkdir(parents=True, exist_ok=True)
manifest = json.loads((REVIEW / "manifest.json").read_text(encoding="utf-8"))


def stats(image: Image.Image) -> ImageStat.Stat:
    return ImageStat.Stat(image.convert("RGB"))


def mean_abs_diff(a: Image.Image, b: Image.Image) -> float:
    diff = ImageChops.difference(a.convert("RGB"), b.convert("RGB"))
    return round(sum(ImageStat.Stat(diff).mean) / 3.0, 3)


def bright_ratio(image: Image.Image, threshold: int = 175) -> float:
    gray = image.convert("L")
    histogram = gray.histogram()
    return round(sum(histogram[threshold:]) / max(1, gray.width * gray.height), 5)


by_scene: dict[int, dict[str, dict]] = {}
for item in manifest:
    by_scene.setdefault(item["scene"], {})[item["phase"]] = item

results = []
failures = []
main_sheet = Image.new("RGB", (1080, 1920), "#08152F")
motion_sheet = Image.new("RGB", (1080, 9 * 650), "#08152F")
draw_main = ImageDraw.Draw(main_sheet)
draw_motion = ImageDraw.Draw(motion_sheet)

for scene_index in range(1, 10):
    group = by_scene[scene_index]
    images = {
        phase: Image.open(ROOT / group[phase]["file"]).convert("RGB")
        for phase in ("early", "middle", "late")
    }
    for phase, image in images.items():
        if image.size != (1080, 1920):
            failures.append(f"Scene {scene_index} {phase} has wrong size {image.size}")

    mid = images["middle"]
    art_crop_box = (20, 210, 1060, 1470)
    art_stat = stats(mid.crop(art_crop_box))
    luminance_std = round(ImageStat.Stat(mid.crop(art_crop_box).convert("L")).stddev[0], 2)
    color_std = round(sum(art_stat.stddev) / 3.0, 2)
    watermark = mid.crop((745, 22, 1042, 84))
    watermark_std = round(sum(stats(watermark).stddev) / 3.0, 2)
    caption_crops = {
        phase: images[phase].crop((65, 1500, 960, 1765))
        for phase in images
    }
    caption_bright = {
        phase: bright_ratio(crop)
        for phase, crop in caption_crops.items()
    }
    diff_early_mid = mean_abs_diff(images["early"].crop(art_crop_box), mid.crop(art_crop_box))
    diff_mid_late = mean_abs_diff(mid.crop(art_crop_box), images["late"].crop(art_crop_box))
    motion_score = max(diff_early_mid, diff_mid_late)

    if luminance_std < 22:
        failures.append(f"Scene {scene_index} art contrast too low ({luminance_std})")
    if color_std < 24:
        failures.append(f"Scene {scene_index} color variation too low ({color_std})")
    if watermark_std < 8:
        failures.append(f"Scene {scene_index} top-right watermark contrast too low ({watermark_std})")
    if max(caption_bright.values()) < 0.008:
        failures.append(f"Scene {scene_index} caption pixels not detected {caption_bright}")
    if motion_score < 1.2:
        failures.append(f"Scene {scene_index} appears static across beats ({diff_early_mid}, {diff_mid_late})")

    thumb = mid.resize((348, 619), Image.Resampling.LANCZOS)
    col = (scene_index - 1) % 3
    row = (scene_index - 1) // 3
    x, y = 12 + col * 356, 12 + row * 636
    main_sheet.paste(thumb, (x, y))
    draw_main.rectangle((x + 8, y + 86, x + 48, y + 112), fill="#08152F")
    draw_main.text((x + 16, y + 90), f"S{scene_index}", fill="#FFD27A")

    row_y = (scene_index - 1) * 650
    draw_motion.text((18, row_y + 8), f"S{scene_index} · {group['middle']['heading']}", fill="#FFD27A")
    for col, phase in enumerate(("early", "middle", "late")):
        small = images[phase].resize((338, 601), Image.Resampling.LANCZOS)
        px = 16 + col * 354
        motion_sheet.paste(small, (px, row_y + 34))
        draw_motion.text((px + 8, row_y + 40), phase.upper(), fill="#39B8AE")

    results.append(
        {
            "scene": scene_index,
            "heading": group["middle"]["heading"],
            "artLuminanceStd": luminance_std,
            "artColorStd": color_std,
            "watermarkStd": watermark_std,
            "captionBrightRatio": caption_bright,
            "artDiffEarlyMiddle": diff_early_mid,
            "artDiffMiddleLate": diff_mid_late,
            "captions": {phase: group[phase]["caption"] for phase in group},
        }
    )

beats_sheet = Image.new("RGB", (1080, 650), "#08152F")
draw_beats = ImageDraw.Draw(beats_sheet)
for col, label in enumerate(("s3-asleep", "s7-wudu-macro", "s9-diptych")):
    beat_path = REVIEW / f"beat-{label}.jpg"
    if beat_path.exists():
        beat_img = Image.open(beat_path).convert("RGB").resize((338, 601), Image.Resampling.LANCZOS)
        px = 16 + col * 354
        beats_sheet.paste(beat_img, (px, 34))
        draw_beats.text((px + 8, 8), label.upper(), fill="#FFD27A")
beats_sheet.save(PREVIEW / "contact-beats.jpg", quality=90, subsampling=0)
main_sheet.save(PREVIEW / "contact-main.jpg", quality=90, subsampling=0)
motion_sheet.save(PREVIEW / "contact-motion.jpg", quality=88, subsampling=0)
thumbnail = Image.open(ROOT / "out" / "thumbnail.jpg").convert("RGB")
if thumbnail.size != (1280, 720):
    failures.append(f"Thumbnail wrong size {thumbnail.size}")
thumbnail.save(PREVIEW / "thumbnail.jpg", quality=93, subsampling=0)

report = {
    "status": "failed" if failures else "pass",
    "sceneCount": len(results),
    "stillCount": len(manifest),
    "failures": failures,
    "scenes": results,
    "thumbnail": {
        "size": list(thumbnail.size),
        "bytes": (PREVIEW / "thumbnail.jpg").stat().st_size,
        "luminanceStd": round(ImageStat.Stat(thumbnail.convert("L")).stddev[0], 2),
    },
}
(PREVIEW / "qc.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
for row in results:
    print(
        f"S{row['scene']} contrast={row['artLuminanceStd']:.1f} color={row['artColorStd']:.1f} "
        f"wm={row['watermarkStd']:.1f} motion=({row['artDiffEarlyMiddle']:.2f}, {row['artDiffMiddleLate']:.2f})",
        flush=True,
    )
if failures:
    print("VISUAL QC FAILED:\n- " + "\n- ".join(failures), file=sys.stderr)
    sys.exit(1)
print("Automated still QC passed; contact-main.jpg, contact-motion.jpg and thumbnail.jpg ready.", flush=True)

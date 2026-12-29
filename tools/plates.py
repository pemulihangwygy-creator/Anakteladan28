#!/usr/bin/env python3
"""
Plate processor.

Turns generated source art into the render-ready plate set:

  assets/plates/<scene>/*_src.png   (generated, magenta keyed plates)
      -> public/plates/<scene>/<name>.webp   (RGBA, despilled, trimmed)
      -> public/plates/<scene>/<name>.json   (size + anchor metadata)

Full-frame plates (bg, fx) are rescaled to a 2160x3840 canvas; subject plates
(fg, mg) are trimmed to their alpha bounding box and described by the pixel
where the subject touches the ground so the scene can plant them exactly.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "assets" / "plates"
OUT = ROOT / "public" / "plates"
CANVAS = (2160, 3840)

# Subjects are isolated cut-outs; everything else is a full-frame environment plate.
SUBJECT_PREFIXES = ("fg", "mg", "fish", "prop", "figure")
FULL_FRAME = {"bg", "fx", "plate"}


def is_subject(name: str) -> bool:
    return name.startswith(SUBJECT_PREFIXES) or name.endswith("_cut")


def load_rgb(path: Path) -> Image.Image:
    return Image.open(path).convert("RGB")


def chroma_alpha(rgb: Image.Image, key: str = "magenta") -> Image.Image:
    """Key a flat chroma background out, despill the fringe, feather the edge."""
    a = np.asarray(rgb).astype(np.float32) / 255.0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(axis=2)
    mn = a.min(axis=2)
    sat = np.where(mx > 1e-4, (mx - mn) / np.maximum(mx, 1e-4), 0.0)

    if key == "magenta":
        # magenta dominates: red and blue high, green far below both
        strength = np.clip((np.minimum(r, b) - g) * 3.2, 0.0, 1.0)
    else:  # green
        strength = np.clip((g - np.maximum(r, b)) * 3.2, 0.0, 1.0)

    keyed = strength * np.clip((sat - 0.18) / 0.35, 0.0, 1.0)
    alpha = np.clip(1.0 - keyed * 1.35, 0.0, 1.0)

    # despill: pull the key colour out of the surviving fringe pixels
    edge = np.clip(1.0 - alpha, 0.0, 1.0) * (alpha > 0.02)
    if key == "magenta":
        target = (r + b) * 0.5
        g = np.where(edge > 0, np.maximum(g, target * 0.82), g)
    else:
        target = (r + b) * 0.5
        g = np.where(edge > 0, np.minimum(g, target * 1.6), g)

    out = np.stack([r, g, b, alpha], axis=2)
    img = Image.fromarray((np.clip(out, 0.0, 1.0) * 255).astype(np.uint8), "RGBA")
    # soften the cut by a hair so it never reads as a scissor line
    alpha_ch = img.getchannel("A").filter(ImageFilter.GaussianBlur(1.1))
    img.putalpha(alpha_ch)
    return img


def trim(img: Image.Image) -> tuple[Image.Image, dict]:
    bbox = img.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    if bbox is None:
        raise SystemExit("empty alpha after keying")
    pad = 6
    left = max(0, bbox[0] - pad)
    top = max(0, bbox[1] - pad)
    right = min(img.width, bbox[2] + pad)
    bottom = min(img.height, bbox[3] + pad)
    return img.crop((left, top, right, bottom)), {
        "trim": [left, top, right, bottom],
        "source": [img.width, img.height],
    }


def upscale(img: Image.Image, target_w: int) -> Image.Image:
    if img.width >= target_w:
        return img
    h = round(img.height * target_w / img.width)
    big = img.resize((target_w, h), Image.LANCZOS)
    return big


def add_grain(img: Image.Image, amount: float = 2.4) -> Image.Image:
    arr = np.asarray(img).astype(np.float32)
    rng = np.random.default_rng(7)
    noise = rng.normal(0.0, amount, arr.shape[:2])[..., None]
    arr[..., :3] = np.clip(arr[..., :3] + noise, 0, 255)
    return Image.fromarray(arr.astype(np.uint8), img.mode)


def process(scene_dir: Path) -> list[dict]:
    meta: list[dict] = []
    for src in sorted(scene_dir.glob("*.png")):
        name = src.name[: -len(".png")].removesuffix("_src")
        raw = load_rgb(src)
        key = "green" if name.endswith("_g") else "magenta"
        is_full = not is_subject(name)

        if is_full:
            img = add_grain(upscale(raw.convert("RGBA"), CANVAS[0]), 2.2)
            if (img.width, img.height) != CANVAS:
                img = img.resize(CANVAS, Image.LANCZOS)
            info = {"kind": "full"}
        else:
            img = upscale(chroma_alpha(raw, key), 1300)
            img, info = trim(img)
            info["kind"] = "subject"

        dest = OUT / scene_dir.name
        dest.mkdir(parents=True, exist_ok=True)
        img.save(dest / f"{name}.webp", "WEBP", quality=90, method=6)
        rec = {
            "scene": scene_dir.name,
            "name": name,
            **info,
            "w": img.width,
            "h": img.height,
            "file": f"plates/{scene_dir.name}/{name}.webp",
        }
        (dest / f"{name}.json").write_text(json.dumps(rec, indent=2))
        meta.append(rec)
        print(f"  {name}: {img.width}x{img.height} ({rec['kind']})")
    return meta


def main() -> None:
    scenes = sys.argv[1:] or [d.name for d in sorted(SRC.iterdir()) if d.is_dir()]
    index_path = OUT / "index.json"
    index = json.loads(index_path.read_text()) if index_path.exists() else {}
    for scene in scenes:
        scene_dir = SRC / scene
        if not scene_dir.is_dir():
            continue
        print(f"[{scene}]")
        for rec in process(scene_dir):
            index[f"{scene}/{rec['name']}"] = rec
    OUT.mkdir(parents=True, exist_ok=True)
    index_path.write_text(json.dumps(index, indent=2, sort_keys=True))
    write_ts(index)
    print(f"index: {len(index)} plates")


def write_ts(index: dict) -> None:
    """Typed manifest so the renderer positions subjects without runtime reads."""
    lines = [
        "/* generated by tools/plates.py — do not edit by hand */",
        "export type PlateMeta = { w: number; h: number; kind: 'full' | 'subject' };",
        "export const PLATES: Record<string, PlateMeta> = {",
    ]
    for key in sorted(index):
        rec = index[key]
        lines.append(f"  '{key}': {{ w: {rec['w']}, h: {rec['h']}, kind: '{rec['kind']}' }},")
    lines.append("};")
    lines.append("")
    lines.append("export const plate = (key: string): PlateMeta => PLATES[key] ?? { w: 1080, h: 1920, kind: 'full' };")
    lines.append("")
    (ROOT / "src" / "stage" / "plate-meta.ts").write_text("\n".join(lines))


if __name__ == "__main__":
    main()

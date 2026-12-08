#!/usr/bin/env python3
"""Anakteladan28 - vertical dakwah short generator (720x1280, 9:16)."""
import math
import random
import os
import subprocess
import sys

import numpy as np

from PIL import Image, ImageDraw, ImageFont
import imageio
import imageio_ffmpeg

W, H = 720, 1280
FPS = 30
OUT_DIR = "video"
OUT_FILE = os.path.join(OUT_DIR, "Anakteladan28-Kisah-Pemuda-yang-Menangis-Karena-Adzan.mp4")
TMP_FILE = os.path.join(OUT_DIR, "_tmp_video_only.mp4")

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

NAVY_TOP = (11, 16, 38)
NAVY_BOT = (27, 35, 64)
YELLOW = (255, 210, 63)
GOLD = (232, 184, 75)
WHITE = (255, 255, 255)

random.seed(28)

# ---------- scenes: (duration_sec, visual, lines, highlight_words) ----------
# lines: list of strings (already split). highlight_words: set of words to color yellow.
SCENES = [
    (6, "night", ["Pernahkah kamu merasa", "hati kosong walau", "dunia terasa lengkap?"], {"kosong"}),
    (8, "night", ["Seorang pemuda selalu", "tertidur sampai siang,", "Subuh sering terlewat."], {"Subuh"}),
    (7, "sunrise", ["Sampai matahari sudah", "terbit, dan Subuh belum", "dikerjakan."], {"Subuh"}),
    (8, "mosque", ["Suatu hari, ia mendengar", "adzan dengan hati", "yang bergetar."], {"adzan"}),
    (8, "cry", ["Air matanya jatuh.", "Ia menangis karena", "jauh dari Allah."], {"menangis"}),
    (8, "change", ["Sejak hari itu, ia tidak", "pernah lagi menunda", "shalatnya."], {"shalatnya"}),
    (14, "quote", ["Siapa yang lupa atau", "tertidur dari shalat,", "hendaklah ia shalat", "ketika ingat."], set()),
    (8, "closing", ["Jangan tunda taubatmu.", "Allah Maha Pengampun.", "Mulai hari ini."], {"taubatmu"}),
]
TOTAL = sum(s[0] for s in SCENES)

# stars
STARS = []
for _ in range(140):
    STARS.append((random.randint(0, W), random.randint(0, int(H * 0.62)), random.randint(1, 3), random.random() * math.pi * 2))

def make_bg():
    img = Image.new("RGB", (W, H), NAVY_TOP)
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        r = int(NAVY_TOP[0] + (NAVY_BOT[0] - NAVY_TOP[0]) * t)
        g = int(NAVY_TOP[1] + (NAVY_BOT[1] - NAVY_TOP[1]) * t)
        b = int(NAVY_TOP[2] + (NAVY_BOT[2] - NAVY_TOP[2]) * t)
        d.line([(0, y), (W, y)], fill=(r, g, b))
    # soft glow bottom center (subtle sunrise glow behind hills)
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([W // 2 - 250, H - 470, W // 2 + 250, H - 140], fill=(255, 170, 80, 26))
    img = Image.alpha_composite(img.convert("RGBA"), glow)
    return img

BG = make_bg()

def draw_stars(base, t, fade=1.0):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    for (x, y, r, ph) in STARS:
        a = int(255 * fade * (0.55 + 0.45 * math.sin(t * 2.2 + ph)))
        a = max(30, min(255, a))
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, a))
    return Image.alpha_composite(base, overlay)

def draw_moon(base, x=560, y=150, r=62):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    # crescent: pale disc minus offset disc (cutout matches sky at top)
    d.ellipse([x - r, y - r, x + r, y + r], fill=(245, 230, 184, 255))
    d.ellipse([x - r + 26, y - r - 6, x + r + 2, y + r + 6], fill=(11, 16, 38, 255))
    return Image.alpha_composite(base, overlay)

def draw_sun(base, cx, cy, r=64, glow=True):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    if glow:
        d.ellipse([cx - r - 40, cy - r - 40, cx + r + 40, cy + r + 40], fill=(255, 190, 60, 28))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 214, 90, 255))
    for i in range(12):
        ang = i * math.pi / 6
        x1 = cx + int((r + 10) * math.cos(ang))
        y1 = cy + int((r + 10) * math.sin(ang))
        x2 = cx + int((r + 34) * math.cos(ang))
        y2 = cy + int((r + 34) * math.sin(ang))
        d.line([(x1, y1), (x2, y2)], fill=(255, 214, 90, 255), width=7)
    return Image.alpha_composite(base, overlay)

def draw_hills(base):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    d.ellipse([-220, H - 420, W + 220, H + 260], fill=(8, 11, 26, 255))
    return Image.alpha_composite(base, overlay)

def draw_zzz(base, t):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    f = ImageFont.truetype(FONT_BOLD, 44)
    f2 = ImageFont.truetype(FONT_BOLD, 32)
    for i, (bx, by) in enumerate([(70, 760), (330, 700), (540, 730)]):
        off = (t * 26 + i * 40) % 90
        alpha = int(220 * max(0, 1 - off / 90))
        y = by - off
        x = bx + int(10 * math.sin(t + i))
        d.text((x, y), "Z", font=f if i == 1 else f2, fill=(200, 210, 255, alpha), stroke_width=2, stroke_fill=(0, 0, 0, alpha))
    return Image.alpha_composite(base, overlay)

def draw_mosque(base):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    cx, base_y = W // 2, 820
    # dome
    d.ellipse([cx - 90, base_y - 210, cx + 90, base_y - 40], fill=(10, 14, 32, 255))
    d.polygon([(cx, base_y - 250), (cx - 14, base_y - 205), (cx + 14, base_y - 205)], fill=(10, 14, 32, 255))
    d.rectangle([cx - 130, base_y - 60, cx + 130, base_y + 10], fill=(10, 14, 32, 255))
    # minarets
    for mx in [cx - 190, cx + 190]:
        d.rectangle([mx - 16, base_y - 190, mx + 16, base_y + 10], fill=(10, 14, 32, 255))
        d.polygon([(mx, base_y - 240), (mx - 22, base_y - 185), (mx + 22, base_y - 185)], fill=(10, 14, 32, 255))
    # windows glow
    for wx in [cx - 60, cx, cx + 60]:
        d.ellipse([wx - 12, base_y - 70, wx + 12, base_y - 30], fill=(255, 214, 90, 255))
    return Image.alpha_composite(base, overlay)

def draw_face(base, mode="cry"):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    cx, cy, r = W // 2, 560, 120
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 205, 80, 255), outline=(0, 0, 0, 255), width=6)
    # eyes
    d.ellipse([cx - 58, cy - 30, cx - 26, cy + 2], fill=(0, 0, 0, 255))
    d.ellipse([cx + 26, cy - 30, cx + 58, cy + 2], fill=(0, 0, 0, 255))
    # brows sad
    d.line([(cx - 62, cy - 48), (cx - 22, cy - 36)], fill=(0, 0, 0, 255), width=7)
    d.line([(cx + 62, cy - 48), (cx + 22, cy - 36)], fill=(0, 0, 0, 255), width=7)
    # mouth frown
    d.arc([cx - 42, cy + 28, cx + 42, cy + 78], start=200, end=340, fill=(0, 0, 0, 255), width=7)
    if mode == "cry":
        # tears
        d.ellipse([cx - 52, cy + 8, cx - 36, cy + 44], fill=(120, 200, 255, 255))
        d.ellipse([cx + 36, cy + 8, cx + 52, cy + 44], fill=(120, 200, 255, 255))
    return Image.alpha_composite(base, overlay)

def draw_watermark(base):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    f = ImageFont.truetype(FONT_BOLD, 30)
    text = "Anakteladan28"
    # measure
    bbox = d.textbbox((0, 0), text, font=f)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    pad_x, pad_y = 18, 10
    x1 = W - tw - pad_x * 2 - 24
    y1 = 28
    x0 = x1
    y0 = y1
    x1 = x0 + tw + pad_x * 2
    y1 = y0 + th + pad_y * 2
    d.rounded_rectangle([x0, y0, x1, y1], radius=18, fill=(0, 0, 0, 150), outline=(255, 255, 255, 90), width=2)
    d.text((x0 + pad_x, y0 + pad_y - 2), text, font=f, fill=(255, 255, 255, 255))
    return Image.alpha_composite(base, overlay)

def draw_subtitle(base, lines, highlights, fade=1.0):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    f = ImageFont.truetype(FONT_BOLD, 46)
    # bottom area
    y = H - 300
    for line in lines:
        # center line, with per-word highlight
        words = line.split()
        # measure total width
        widths = []
        for w in words:
            bb = d.textbbox((0, 0), w, font=f)
            widths.append(bb[2] - bb[0])
        space = 14
        total = sum(widths) + space * (len(words) - 1)
        x = (W - total) // 2
        for w, ww in zip(words, widths):
            clean = w.strip(".,!?").lower()
            col = YELLOW if clean in highlights else WHITE
            a = int(255 * fade)
            d.text((x, y), w, font=f, fill=col + (a,), stroke_width=4, stroke_fill=(0, 0, 0, a))
            x += ww + space
        y += 62
    return Image.alpha_composite(base, overlay)

def draw_quote(base, lines, fade=1.0):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    # header
    f_h = ImageFont.truetype(FONT_BOLD, 44)
    t = "Rasulullah bersabda:"
    bb = d.textbbox((0, 0), t, font=f_h)
    tw = bb[2] - bb[0]
    d.text(((W - tw) // 2, 300), t, font=f_h, fill=GOLD + (int(255 * fade),), stroke_width=3, stroke_fill=(0, 0, 0, int(255 * fade)))
    # box
    x0, y0, x1, y1 = 56, 400, W - 56, 940
    d.rounded_rectangle([x0, y0, x1, y1], radius=28, fill=(10, 16, 40, 235), outline=GOLD + (int(255 * fade),), width=5)
    # quote mark
    f_q = ImageFont.truetype(FONT_BOLD, 90)
    d.text((x0 + 36, y0 + 18), "\u201C", font=f_q, fill=YELLOW + (int(255 * fade),))
    f = ImageFont.truetype(FONT_BOLD, 46)
    y = y0 + 150
    for line in lines:
        bb = d.textbbox((0, 0), line, font=f)
        tw = bb[2] - bb[0]
        d.text(((W - tw) // 2, y), line, font=f, fill=WHITE + (int(255 * fade),), stroke_width=3, stroke_fill=(0, 0, 0, int(255 * fade)))
        y += 66
    return Image.alpha_composite(base, overlay)

def draw_progress(base, frac):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    d.rectangle([0, H - 14, W, H], fill=(255, 255, 255, 40))
    d.rectangle([0, H - 14, int(W * frac), H], fill=(255, 193, 7, 255))
    return Image.alpha_composite(base, overlay)

def scene_frame(visual, lines, highlights, local_t, scene_dur, global_t):
    # fade in/out
    fade = min(1.0, local_t / 0.5, (scene_dur - local_t) / 0.5)
    fade = max(0.0, min(1.0, fade))
    img = BG.copy()
    if visual == "quote":
        # star pattern bg: just stars stronger
        img = draw_stars(img, global_t, fade=0.7)
        img = draw_quote(img, lines, fade=fade)
    elif visual == "night":
        img = draw_stars(img, global_t)
        img = draw_moon(img)
        img = draw_hills(img)
        img = draw_zzz(img, global_t)
        img = draw_subtitle(img, lines, highlights, fade=fade)
    elif visual == "sunrise":
        img = draw_stars(img, global_t, fade=0.45)
        img = draw_moon(img)
        # sun rises
        rise = min(1.0, local_t / scene_dur)
        cy = int(820 - 260 * rise)
        img = draw_sun(img, W // 2, cy)
        img = draw_hills(img)
        img = draw_zzz(img, global_t)
        img = draw_subtitle(img, lines, highlights, fade=fade)
    elif visual == "mosque":
        img = draw_stars(img, global_t)
        img = draw_moon(img, x=150, y=170, r=52)
        img = draw_mosque(img)
        img = draw_subtitle(img, lines, highlights, fade=fade)
    elif visual == "cry":
        img = draw_stars(img, global_t, fade=0.6)
        img = draw_face(img, mode="cry")
        img = draw_subtitle(img, lines, highlights, fade=fade)
    elif visual == "change":
        img = draw_stars(img, global_t, fade=0.35)
        img = draw_sun(img, W // 2, 520)
        img = draw_mosque(img)
        img = draw_subtitle(img, lines, highlights, fade=fade)
    elif visual == "closing":
        img = draw_stars(img, global_t)
        img = draw_moon(img)
        img = draw_hills(img)
        img = draw_subtitle(img, lines, highlights, fade=fade)
    img = draw_watermark(img)
    img = draw_progress(img, global_t / TOTAL)
    return img.convert("RGB")

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    total_frames = int(TOTAL * FPS)
    print(f"Rendering {TOTAL}s @ {FPS}fps = {total_frames} frames -> {OUT_FILE}")
    writer = imageio.get_writer(
        TMP_FILE, fps=FPS, codec="libx264", quality=8,
        macro_block_size=None, ffmpeg_params=["-pix_fmt", "yuv420p", "-crf", "21", "-preset", "medium"]
    )
    frame_idx = 0
    global_t = 0.0
    for (dur, visual, lines, hl) in SCENES:
        n = int(dur * FPS)
        for i in range(n):
            local_t = i / FPS
            img = scene_frame(visual, lines, hl, local_t, dur, global_t)
            writer.append_data(np.asarray(img))
            frame_idx += 1
            if frame_idx % 150 == 0:
                print(f"  {frame_idx}/{total_frames}")
            global_t += 1 / FPS
    writer.close()
    print("Video-only done, adding silent audio track...")
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    cmd = [ff, "-y", "-i", TMP_FILE, "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
           "-c:v", "copy", "-c:a", "aac", "-b:a", "64k", "-shortest", OUT_FILE]
    subprocess.run(cmd, check=True)
    os.remove(TMP_FILE)
    print(f"Done: {OUT_FILE}")

if __name__ == "__main__":
    main()

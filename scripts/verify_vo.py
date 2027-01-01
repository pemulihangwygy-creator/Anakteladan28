#!/usr/bin/env python3
"""
Prove the narration is actually there, the whole way through.

`tools/mix.mjs` writes the voice-over stem to `build/audio/vo_full.m4a` and to
`out/stems/vo.wav`. This script measures that stem in five-second windows across
the spoken timeline and fails the build if any spoken window is silent, if a
scene's narration never starts, or if the stem does not run to the last word.
A music-only master can no longer pass: this check only ever listens to the VO
stem, never to the mix.
"""

from __future__ import annotations

import array
import json
import math
import pathlib
import subprocess
import sys
import wave

ROOT = pathlib.Path(__file__).resolve().parents[1]
WINDOW = 5.0
MIN_SPEECH_DBFS = -42.0
MIN_SCENE_DBFS = -34.0
LOG: list[str] = []


def log(msg: str = "") -> None:
    print(msg, flush=True)
    LOG.append(str(msg))


def write_log() -> None:
    out = ROOT / "out"
    out.mkdir(parents=True, exist_ok=True)
    (out / "vo-check.log").write_text("\n".join(LOG) + "\n", encoding="utf-8")


def decode_stem() -> pathlib.Path:
    """The mix leaves an m4a next to the master; decode it for analysis."""
    m4a = ROOT / "build" / "audio" / "vo_full.m4a"
    wav = ROOT / "out" / "stems" / "vo_check.wav"
    if not m4a.exists():
        raise SystemExit(f"missing {m4a} — the mix never wrote the VO stem")
    wav.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", str(m4a), "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", str(wav),
        ],
        check=True,
    )
    return wav


def load_windows(wav_path: pathlib.Path):
    with wave.open(str(wav_path), "rb") as handle:
        rate = handle.getframerate()
        raw = handle.readframes(handle.getnframes())
    samples = array.array("h")
    samples.frombytes(raw)
    return rate, samples


def rms_db(samples: array.array, rate: int, start: float, end: float) -> float:
    a = max(0, int(start * rate))
    b = min(len(samples), int(end * rate))
    if b <= a:
        return -120.0
    total = 0
    for index in range(a, b):
        value = samples[index]
        total += value * value
    ms = total / (b - a)
    if ms <= 0:
        return -120.0
    return 20.0 * math.log10(math.sqrt(ms) / 32768.0)


def main() -> int:
    timestamps = json.loads((ROOT / "data" / "vo_timestamps.json").read_text(encoding="utf-8"))
    cues = json.loads((ROOT / "src" / "audio" / "cues.json").read_text(encoding="utf-8"))
    fps = 60

    vo_cues = [c for c in cues if c.get("kind") == "vo"]
    log(f"VO cues: {len(vo_cues)}")
    if len(vo_cues) != 9:
        log(f"FAIL: expected one VO cue per scene, found {len(vo_cues)}")
        return 1

    # absolute speech intervals on the master timeline
    intervals: list[tuple[str, float, float]] = []
    for cue in vo_cues:
        key = cue["label"].split()[0]
        scene = timestamps["scenes"].get(key)
        if not scene:
            log(f"FAIL: no timestamps for {key}")
            return 1
        expected = f"vo/vo0{key[1:]}.mp3"
        if cue["file"] != expected:
            log(f"FAIL: {key} points at {cue['file']}, expected {expected}")
            return 1
        # the timestamps are absolute in the narration edit; the master places
        # each scene at its own cue frame, so rebase onto the scene offset
        start = cue["atFrame"] / fps
        offset = float(scene.get("offset", 0.0))
        rate = cue.get("rate") or 1.0
        for word in scene["words"]:
            rel = word["t"] - offset
            intervals.append((key, start + rel / rate, start + (rel + word["d"]) / rate))

    total_speech = sum(end - start for _, start, end in intervals)
    last_word_end = max(end for _, _, end in intervals)
    log(f"speech intervals: {len(intervals)} · speech time {total_speech:.1f} s · last word at {last_word_end:.1f} s")

    wav_path = decode_stem()
    rate, samples = load_windows(wav_path)
    duration = len(samples) / rate
    log(f"stem: {wav_path.name} · {duration:.2f} s")

    failures = 0
    log("")
    log("window  speech?  rms dBFS  verdict")
    t = 0.0
    while t < last_word_end:
        a, b = t, min(t + WINDOW, last_word_end)
        spoken = [iv for iv in intervals if iv[2] > a and iv[1] < b]
        level = rms_db(samples, rate, a, b)
        if spoken:
            ok = level >= MIN_SPEECH_DBFS
            failures += 0 if ok else 1
            log(f"{a:6.1f}s   yes      {level:7.1f}   {'ok' if ok else 'SILENT — narration missing'}")
        t += WINDOW

    log("")
    for key in timestamps["scenes"]:
        scene_iv = [iv for iv in intervals if iv[0] == key]
        if not scene_iv:
            log(f"FAIL: {key} has no speech interval")
            failures += 1
            continue
        a, b = scene_iv[0][1], scene_iv[-1][2]
        level = rms_db(samples, rate, a, b)
        ok = level >= MIN_SCENE_DBFS
        failures += 0 if ok else 1
        log(f"{key}: {a:6.2f}–{b:6.2f}s  {level:6.1f} dBFS  {'ok' if ok else 'TOO QUIET'}")

    if duration < last_word_end - 1.0:
        log(f"FAIL: stem ends at {duration:.1f} s but the last word is at {last_word_end:.1f} s")
        failures += 1

    log("")
    if failures:
        log(f"VO CHECK FAILED — {failures} problem(s). Narration drops out; refusing to master.")
        return 1
    log("VO CHECK PASSED — narration is continuous from the first word to the last.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    finally:
        write_log()

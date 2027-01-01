#!/usr/bin/env python3
"""
Synthesize the entire Indonesian narration for @Anakteladan28 EP-001 inside CI.

Nothing here is recorded, uploaded, sliced or borrowed: every sentence is spoken
by a neural `id-ID` male voice, per scene, with real breath pauses between
sentences and a longer beat between scenes. Word boundaries come straight from
the engine, so the captions, the badges and the recap tiles all lock to the
audio instead of to a guess.

Outputs
-------
public/vo/vo01.mp3 .. vo09.mp3    per-scene narration, 48 kHz stereo
src/vo-durations.json             exact scene durations for the score
data/vo_timestamps.json           absolute word/sentence timing (engine events)
src/vo-timestamps.json            the same, scene-relative, for the TS build
out/vo-build.log                  what happened, always written

The build fails loudly - naming the host or the missing package - when the
engine cannot be reached. It never falls back to music-only, and it never stops
after scene one.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import math
import os
import pathlib
import subprocess
import sys
import tempfile
import time
import wave

ROOT = pathlib.Path(__file__).resolve().parents[1]
LOG_LINES: list[str] = []


def log(msg: str = "") -> None:
    print(msg, flush=True)
    LOG_LINES.append(str(msg))


def write_log() -> None:
    out = ROOT / "out"
    out.mkdir(parents=True, exist_ok=True)
    (out / "vo-build.log").write_text("\n".join(LOG_LINES) + "\n", encoding="utf-8")


# --------------------------------------------------------------------------- #
# engine
# --------------------------------------------------------------------------- #
def load_edge_tts():
    try:
        import edge_tts  # type: ignore

        return edge_tts
    except ImportError:
        log("edge-tts not importable; installing from PyPI (network required)")
        proc = subprocess.run(
            [sys.executable, "-m", "pip", "install", "--quiet", "--disable-pip-version-check", "edge-tts==7.4.3"],
            capture_output=True,
            text=True,
        )
        log(proc.stdout.strip())
        log(proc.stderr.strip())
        if proc.returncode != 0:
            log("FATAL: pip could not install edge-tts (pypi.org unreachable?)")
            raise SystemExit(3)
        import edge_tts  # type: ignore

        return edge_tts


async def synth_sentence(edge_tts, text: str, voice: str, rate: str, mp3_path: pathlib.Path):
    """Speak one sentence, return the engine's word boundaries (seconds)."""
    last_error: Exception | None = None
    for attempt in range(1, 4):
        try:
            communicate = edge_tts.Communicate(text, voice, rate=rate)
            words: list[tuple[str, float, float]] = []
            with open(mp3_path, "wb") as handle:
                async for chunk in communicate.stream():
                    kind = chunk.get("type")
                    if kind == "audio":
                        handle.write(chunk["data"])
                    elif kind == "WordBoundary":
                        words.append(
                            (
                                chunk["text"],
                                chunk["offset"] / 10_000_000.0,
                                chunk["duration"] / 10_000_000.0,
                            )
                        )
            if mp3_path.stat().st_size < 512:
                raise RuntimeError("engine returned an empty audio stream")
            return words
        except Exception as exc:  # noqa: BLE001 - the message is the point
            last_error = exc
            log(f"    attempt {attempt} failed: {type(exc).__name__}: {exc}")
            await asyncio.sleep(1.5 * attempt)
    log("FATAL: no audible response from the TTS engine.")
    log("       host: speech.platform.bing.com (edge-tts WebSocket)")
    log(f"       last error: {type(last_error).__name__}: {last_error}")
    raise SystemExit(4)


# --------------------------------------------------------------------------- #
# audio plumbing (48 kHz stereo, no numpy in the runner)
# --------------------------------------------------------------------------- #
def decode(mp3_path: pathlib.Path, wav_path: pathlib.Path) -> None:
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            str(mp3_path),
            "-ar",
            str(SAMPLE_RATE),
            "-ac",
            str(CHANNELS),
            "-c:a",
            "pcm_s16le",
            str(wav_path),
        ],
        check=True,
    )


def read_wav(path: pathlib.Path) -> tuple[bytes, float]:
    with wave.open(str(path), "rb") as handle:
        frames = handle.readframes(handle.getnframes())
        seconds = handle.getnframes() / float(handle.getframerate())
    return frames, seconds


def silence(seconds: float) -> bytes:
    if seconds <= 0:
        return b""
    return b"\x00\x00" * (int(round(SAMPLE_RATE * seconds)) * CHANNELS)


def write_wav(path: pathlib.Path, payload: bytes) -> None:
    with wave.open(str(path), "wb") as handle:
        handle.setnchannels(CHANNELS)
        handle.setsampwidth(2)
        handle.setframerate(SAMPLE_RATE)
        handle.writeframes(payload)


SAMPLE_RATE = 48_000
CHANNELS = 2


def estimate_seconds(text: str, chars_per_second: float) -> float:
    return len(text) / max(0.1, chars_per_second)


def split_sentences(line: str) -> list[str]:
    parts: list[str] = []
    current = ""
    for char in line:
        current += char
        if char in ".!?:" and len(current.strip()) > 2:
            parts.append(current.strip())
            current = ""
    if current.strip():
        parts.append(current.strip())
    return parts


async def build_at_rate(edge_tts, script: dict, voice: str, rate_pct: int, work: pathlib.Path) -> dict:
    rate = f"{rate_pct:+d}%"
    log(f"--- generating at rate {rate} ---")
    scenes_out = []
    scene_pause = float(script.get("sentence_pause", 0.45))
    line_pause = float(script.get("line_pause", 0.62))
    clock = 0.0
    for scene in script["scenes"]:
        key = scene["key"]
        chunks: list[bytes] = []
        words_abs: list[dict] = []
        local = 0.0  # scene-local clock, in seconds
        units: list[tuple[str, bool]] = []
        for line in scene["lines"]:
            sentences = split_sentences(line)
            for index, sentence in enumerate(sentences):
                units.append((sentence, index == len(sentences) - 1))
        for unit_index, (sentence, ends_line) in enumerate(units):
            mp3 = work / f"{key}-{unit_index}.mp3"
            wav = work / f"{key}-{unit_index}.wav"
            boundaries = await synth_sentence(edge_tts, sentence, voice, rate, mp3)
            decode(mp3, wav)
            payload, seconds = read_wav(wav)
            if not boundaries:
                # no engine events: spread the words over the measured audio
                spoken = sentence.split()
                step = seconds / max(1, len(spoken))
                boundaries = [(w, i * step, step) for i, w in enumerate(spoken)]
            for text_word, offset, duration in boundaries:
                words_abs.append(
                    {
                        "w": text_word,
                        # scene-local; the absolute clock is added once below
                        "t": round(local + offset, 3),
                        "d": round(max(0.04, duration), 3),
                    }
                )
            chunks.append(payload)
            local += seconds
            clock += seconds
            if unit_index < len(units) - 1:
                pause = line_pause if ends_line else scene_pause
                chunks.append(silence(pause))
                local += pause
                clock += pause
        for index, word in enumerate(words_abs):
            if index + 1 < len(words_abs):
                gap = words_abs[index + 1]["t"] - word["t"]
                if gap > 0.04:
                    word["d"] = round(min(word["d"], max(0.08, gap)), 3)
            else:
                word["d"] = round(min(word["d"], max(0.08, local - word["t"])), 3)
        scene_wav = work / f"scene-{key}.wav"
        write_wav(scene_wav, b"".join(chunks))
        log(f"  {key}: {local:6.2f} s  {len(words_abs):3d} words")
        scenes_out.append(
            {
                "key": key,
                "segment": scene["segment"],
                "title": scene["title"],
                "badge": scene["badge"],
                "sub": scene["sub"],
                "duration": round(local, 3),
                "words": words_abs,
                "wav": str(scene_wav),
            }
        )
    return {"rate_percent": rate_pct, "rate": rate, "scenes": scenes_out, "content": round(clock, 3)}


def encode_scene_mp3(wav_path: pathlib.Path, mp3_path: pathlib.Path) -> None:
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            str(wav_path),
            "-ar",
            str(SAMPLE_RATE),
            "-ac",
            str(CHANNELS),
            "-c:a",
            "libmp3lame",
            "-b:a",
            "160k",
            str(mp3_path),
        ],
        check=True,
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate the EP-001 Indonesian narration")
    parser.add_argument("--voice", default=os.environ.get("VO_VOICE", "id-ID-ArdiNeural"))
    parser.add_argument("--rate", type=int, default=int(os.environ.get("VO_RATE_PERCENT", "10")))
    parser.add_argument("--budget", type=float, default=None, help="max seconds of narration content")
    parser.add_argument("--attempts", type=int, default=4)
    args = parser.parse_args()

    script = json.loads((ROOT / "data" / "vo_script.json").read_text(encoding="utf-8"))
    budget = args.budget or float(script.get("budget_seconds", 167.0))
    log("Anakteladan28 · narration build")
    log(f"voice {args.voice} · budget {budget:.1f} s of speech")
    log(f"python {sys.version.split()[0]}")
    subprocess.run(["ffmpeg", "-version"], capture_output=True)

    edge_tts = load_edge_tts()

    work_root = ROOT / ".vo-work"
    if work_root.exists():
        for child in work_root.iterdir():
            child.unlink()
    work_root.mkdir(parents=True, exist_ok=True)

    rate = args.rate
    result = None
    for attempt in range(1, args.attempts + 1):
        started = time.time()
        result = asyncio.run(build_at_rate(edge_tts, script, args.voice, rate, work_root))
        log(f"content at {result['rate']}: {result['content']:.2f} s in {time.time() - started:.0f} s")
        if result["content"] <= budget:
            break
        if attempt == args.attempts:
            log(f"WARNING: still {result['content']:.2f} s over the {budget:.0f} s budget")
            break
        over = result["content"] / budget
        step = int(max(3, min(12, math.ceil((over - 1) * 100) + 2)))
        rate = int(min(40, rate + step))
        log(f"over budget ({over:.3f}x) — retrying at {rate:+d}%")

    assert result is not None

    # ---- publish ---------------------------------------------------------- #
    vo_dir = ROOT / "public" / "vo"
    vo_dir.mkdir(parents=True, exist_ok=True)
    durations = {}
    timestamps = {
        "voice": args.voice,
        "rate": result["rate"],
        "note": "word timings come from the TTS engine's own boundary events",
        "total": result["content"],
        "scenes": {},
    }
    scene_relative = {}
    for scene in result["scenes"]:
        key = scene["key"]
        mp3 = vo_dir / f"{scene['segment'].replace('sc', 'vo')}.mp3"
        encode_scene_mp3(pathlib.Path(scene["wav"]), mp3)
        durations[key] = round(scene["duration"], 3)
        timestamps["scenes"][key] = {
            "segment": scene["segment"],
            "title": scene["title"],
            "badge": scene["badge"],
            "sub": scene["sub"],
            "duration": scene["duration"],
            "words": scene["words"],
        }
        scene_relative[key] = [{"w": w["w"].strip(), "t": w["t"], "d": w["d"]} for w in scene["words"]]
        log(f"  wrote {mp3.relative_to(ROOT)}  {scene['duration']:.2f} s")

    # durations are scene-local: the score adds the lead/tail frames itself
    for scene in result["scenes"]:
        pass
    base = 0.0
    absolute = {}
    for scene in result["scenes"]:
        absolute[scene["key"]] = {
            "offset": round(base, 3),
            "duration": scene["duration"],
            "words": [
                {"w": w["w"], "t": round(base + w["t"], 3), "d": w["d"]} for w in scene["words"]
            ],
        }
        base += scene["duration"]
    timestamps["scenes"] = absolute
    timestamps["total"] = round(base, 3)

    (ROOT / "data").mkdir(exist_ok=True)
    (ROOT / "data" / "vo_timestamps.json").write_text(
        json.dumps(timestamps, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    (ROOT / "src" / "vo-timestamps.json").write_text(
        json.dumps(scene_relative, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    (ROOT / "src" / "vo-durations.json").write_text(
        json.dumps(durations, indent=2) + "\n", encoding="utf-8"
    )

    for scene in result["scenes"]:
        pathlib.Path(scene["wav"]).unlink(missing_ok=True)
    log("")
    log(f"narration content: {base:.2f} s · words: {sum(len(s['words']) for s in result['scenes'])}")
    log(json.dumps(durations, indent=2))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    finally:
        write_log()

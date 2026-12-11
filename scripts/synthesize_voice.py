#!/usr/bin/env python3
"""GitHub-native Indonesian male narration, MP3 mastering, and word-level sync."""

import argparse
import asyncio
import difflib
import hashlib
import json
import pathlib
import re
import subprocess
import sys
import unicodedata
from datetime import datetime, timezone

import aiohttp
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parents[1]
SCENE_COUNT = 9
TICKS = 10_000_000


def read_json(path: pathlib.Path, default=None):
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def write_if_changed(path: pathlib.Path, text: str) -> bool:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and path.read_text(encoding="utf-8") == text:
        return False
    path.write_text(text, encoding="utf-8")
    return True


def dump_json(path: pathlib.Path, value) -> bool:
    return write_if_changed(path, json.dumps(value, ensure_ascii=False, indent=2) + "\n")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: pathlib.Path) -> str:
    return sha256_bytes(path.read_bytes())


def canonical(value) -> str:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def normalize(word: str) -> str:
    decomposed = unicodedata.normalize("NFKD", word.lower())
    return "".join(ch for ch in decomposed if ch.isalnum())


def load_scene(index: int) -> dict:
    raw = (ROOT / "scenes" / f"y{index}.mjs").read_text(encoding="utf-8").strip()
    prefix = "export default "
    if not raw.startswith(prefix):
        raise ValueError(f"scenes/y{index}.mjs must start with '{prefix}'")
    payload = raw[len(prefix):].strip()
    if payload.endswith(";"):
        payload = payload[:-1]
    scene = json.loads(payload)
    if scene.get("index") != index:
        raise ValueError(f"y{index}.mjs has mismatched index {scene.get('index')}")
    if not scene.get("text") or not isinstance(scene.get("anchors"), dict):
        raise ValueError(f"y{index}.mjs requires narration text and visual anchors")
    return scene


def probe_duration(path: pathlib.Path) -> float:
    output = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    )
    return round(float(output.strip()), 6)


def clip_key(text: str, profile: dict) -> str:
    material = {
        "engine": profile["engine"],
        "engineVersion": profile["engineVersion"],
        "voice": profile["voice"],
        "rate": profile["rate"],
        "volume": profile["volume"],
        "pitch": profile["pitch"],
        "output": profile["output"],
        "text": re.sub(r"\s+", " ", text.strip()),
    }
    return sha256_bytes(canonical(material).encode("utf-8"))


async def synthesize_once(text: str, profile: dict, destination: pathlib.Path, connector) -> list[dict]:
    destination.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(
        text=text,
        voice=profile["voice"],
        rate=profile["rate"],
        volume=profile["volume"],
        pitch=profile["pitch"],
        boundary="WordBoundary",
        connector=connector,
        connect_timeout=20,
        receive_timeout=90,
        max_retries=3,
        retry_delay=1.5,
    )
    boundaries = []
    audio_bytes = 0
    with destination.open("wb") as handle:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                handle.write(chunk["data"])
                audio_bytes += len(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / TICKS
                duration = chunk["duration"] / TICKS
                boundaries.append(
                    {
                        "text": chunk["text"],
                        "start": round(max(0.0, start), 4),
                        "end": round(max(0.04, start + duration), 4),
                    }
                )
    if audio_bytes < 4000 or not boundaries:
        raise RuntimeError(f"TTS returned insufficient audio or boundaries for {destination.name}")
    return boundaries


async def synthesize_with_retry(text: str, profile: dict, destination: pathlib.Path, connector) -> list[dict]:
    last_error = None
    for attempt in range(1, 4):
        try:
            return await synthesize_once(text, profile, destination, connector)
        except Exception as exc:  # network/service retry must fail loudly after final attempt
            last_error = exc
            print(f"TTS attempt {attempt}/3 failed for {destination.name}: {exc}", flush=True)
            await asyncio.sleep(2.5 * attempt)
    raise RuntimeError(f"Unable to synthesize {destination.name}: {last_error}")


def mastering_filter(profile: dict, pad: bool = True) -> str:
    out = profile["output"]
    filters = [
        "highpass=f=65",
        "lowpass=f=13500",
        "acompressor=threshold=-20dB:ratio=2.2:attack=12:release=140:makeup=1.2",
        f"loudnorm=I={out['integratedLufs']}:TP={out['truePeakDb']}:LRA=7",
        f"aresample={out['sampleRate']}",
    ]
    if pad:
        filters.append(f"apad=pad_dur={out['tailPaddingSeconds']}")
    return ",".join(filters)


def master_mp3(source: pathlib.Path, target: pathlib.Path, profile: dict, pad: bool = True) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    out = profile["output"]
    subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            str(source),
            "-af",
            mastering_filter(profile, pad=pad),
            "-ar",
            str(out["sampleRate"]),
            "-ac",
            str(out["channels"]),
            "-c:a",
            out["codec"],
            "-b:a",
            out["bitrate"],
            "-write_xing",
            "1",
            str(target),
        ],
        check=True,
    )


def map_boundaries(expected_tokens: list[str], boundaries: list[dict], raw_duration: float):
    expected = [normalize(token) for token in expected_tokens]
    recognized = [normalize(item["text"]) for item in boundaries]
    if not all(expected):
        raise ValueError("Narration contains a token without alphanumeric characters")

    matcher = difflib.SequenceMatcher(None, expected, recognized, autojunk=False)
    assigned: list[tuple[float, float] | None] = [None] * len(expected)
    exact = 0
    for tag, a1, a2, b1, b2 in matcher.get_opcodes():
        if tag == "equal":
            for delta in range(a2 - a1):
                item = boundaries[b1 + delta]
                assigned[a1 + delta] = (item["start"], item["end"])
                exact += 1
        elif tag == "replace" and b2 > b1:
            start = boundaries[b1]["start"]
            end = boundaries[b2 - 1]["end"]
            weights = [max(2, len(expected[pos])) for pos in range(a1, a2)]
            total = sum(weights)
            cursor = start
            for pos, weight in zip(range(a1, a2), weights):
                next_cursor = cursor + (end - start) * weight / total
                assigned[pos] = (cursor, next_cursor)
                cursor = next_cursor

    score = exact / max(1, len(expected))
    if score < 0.88:
        spoken = " ".join(item["text"] for item in boundaries)
        raise RuntimeError(f"WordBoundary match {score:.1%} below 88%. Recognized: {spoken}")

    for pos, value in enumerate(assigned):
        if value is not None:
            continue
        previous = assigned[pos - 1][1] if pos and assigned[pos - 1] else 0.0
        following_entry = next((entry for entry in assigned[pos + 1:] if entry is not None), None)
        following = following_entry[0] if following_entry else raw_duration
        run_end = pos
        while run_end + 1 < len(assigned) and assigned[run_end + 1] is None:
            run_end += 1
        count = run_end - pos + 1
        for step in range(count):
            start = previous + (following - previous) * step / count
            end = previous + (following - previous) * (step + 1) / count
            assigned[pos + step] = (start, end)

    last_end = assigned[-1][1]
    drift = last_end - raw_duration
    scale = 1.0
    if drift > 0.18:
        scale = max(0.90, (raw_duration - 0.06) / last_end)

    words = []
    previous_end = 0.0
    for token, pair in zip(expected_tokens, assigned):
        start = max(previous_end - 0.015, pair[0] * scale)
        end = max(start + 0.05, pair[1] * scale)
        words.append({"text": token, "start": round(max(0.0, start), 3), "end": round(end, 3)})
        previous_end = end
    return words, round(score, 4), round(scale, 5)


def resolve_anchors(scene: dict) -> dict[str, float]:
    words = scene["words"]
    resolved = {}
    for key, spec in scene["anchors"].items():
        if isinstance(spec, str):
            needle, occurrence = spec, 1
        else:
            needle = spec["word"]
            occurrence = int(spec.get("occurrence", 1))
        target = normalize(needle)
        matches = [word for word in words if normalize(word["text"]) == target]
        if len(matches) < occurrence:
            raise ValueError(f"y{scene['index']} anchor '{key}' cannot find '{needle}' #{occurrence}")
        resolved[key] = matches[occurrence - 1]["start"]
    return resolved


async def main_async(force: bool = False) -> None:
    profile = read_json(ROOT / "voicebank" / "voice-profile.json")
    cache_path = ROOT / "memory" / "voice-cache.json"
    cache = read_json(cache_path, {"version": 1, "profileId": profile["profileId"], "clips": {}, "sample": {}})
    cache.setdefault("clips", {})
    raw_dir = ROOT / "out" / "voice_raw"
    changed = False
    aligned_scenes = []

    connector = aiohttp.TCPConnector(limit=3)
    try:
        sample_rel = profile["samplePath"]
        sample_path = ROOT / sample_rel
        sample_key = clip_key(profile["sampleText"], profile)
        sample_cache = cache.get("sample", {})
        sample_valid = (
            not force
            and sample_path.exists()
            and sample_cache.get("key") == sample_key
            and sample_cache.get("sha256") == sha256_file(sample_path)
        )
        if not sample_valid:
            raw_sample = raw_dir / "voicebank-sample.mp3"
            await synthesize_with_retry(profile["sampleText"], profile, raw_sample, connector)
            master_mp3(raw_sample, sample_path, profile, pad=True)
            cache["sample"] = {
                "key": sample_key,
                "path": sample_rel,
                "sha256": sha256_file(sample_path),
                "duration": probe_duration(sample_path),
            }
            changed = True
            print(f"Voicebank sample synthesized: {sample_rel} ({cache['sample']['duration']:.2f}s)", flush=True)

        total = 0.0
        for index in range(1, SCENE_COUNT + 1):
            scene_id = f"y{index}"
            scene = load_scene(index)
            key = clip_key(scene["text"], profile)
            audio_rel = f"public/audio/{scene_id}.mp3"
            audio_path = ROOT / audio_rel
            raw_path = raw_dir / f"{scene_id}.mp3"
            entry = cache["clips"].get(scene_id, {})
            valid = (
                not force
                and audio_path.exists()
                and entry.get("key") == key
                and entry.get("sha256") == sha256_file(audio_path)
                and isinstance(entry.get("boundaries"), list)
                and entry["boundaries"]
            )
            if valid:
                boundaries = entry["boundaries"]
                raw_duration = float(entry["rawDuration"])
                duration = probe_duration(audio_path)
            else:
                boundaries = await synthesize_with_retry(scene["text"], profile, raw_path, connector)
                raw_duration = probe_duration(raw_path)
                master_mp3(raw_path, audio_path, profile, pad=True)
                duration = probe_duration(audio_path)
                changed = True

            tokens = scene["text"].split()
            words, match_score, time_scale = map_boundaries(tokens, boundaries, raw_duration)
            aligned = dict(scene)
            aligned["duration"] = duration
            aligned["words"] = words
            aligned["alignmentMatch"] = match_score
            aligned["alignmentSource"] = "edge-tts WordBoundary + script token mapping"
            aligned["timeScale"] = time_scale
            aligned["audioSha256"] = sha256_file(audio_path)
            aligned["resolvedAnchors"] = resolve_anchors(aligned)
            aligned_scenes.append(aligned)

            new_entry = {
                "key": key,
                "path": audio_rel,
                "sha256": aligned["audioSha256"],
                "duration": duration,
                "rawDuration": raw_duration,
                "alignmentMatch": match_score,
                "timeScale": time_scale,
                "boundaries": boundaries,
            }
            if entry != new_entry:
                cache["clips"][scene_id] = new_entry
                changed = True
            total += duration
            print(
                f"{scene_id}: {duration:6.2f}s | {len(words):2d} words | match {match_score:6.1%} | {scene['heading']}",
                flush=True,
            )
    finally:
        connector.close()
        await connector.wait_closed()

    cache["version"] = 1
    cache["profileId"] = profile["profileId"]
    changed = dump_json(cache_path, cache) or changed
    changed = dump_json(ROOT / "memory" / "alignment.json", aligned_scenes) or changed

    registry_path = ROOT / "memory" / "voice-registry.json"
    previous_registry = read_json(registry_path, {})
    archived = previous_registry.get("archive", [
        {
            "selection": "voice-00",
            "note": "Session-bound Arena selection from earlier Khaibar production; retained as archive, not required for reproduction.",
            "driveSample": "1sg81m_4_GfdaQK1ITGXMoZ6V8NSiOgVi",
            "driveEpisodeMaster": "1QxYzmut3bKZ1avGdOfiYjwipw5bluPwi",
        }
    ])
    drive_info = previous_registry.get("primary", {}).get("drive", {})
    registry = {
        "channel": "Anakteladan28",
        "status": "active-reproducible",
        "primary": {
            "profileId": profile["profileId"],
            "engine": profile["engine"],
            "engineVersion": profile["engineVersion"],
            "voice": profile["voice"],
            "language": profile["language"],
            "gender": profile["gender"],
            "rate": profile["rate"],
            "pitch": profile["pitch"],
            "volume": profile["volume"],
            "format": "mp3",
            "sampleRate": profile["output"]["sampleRate"],
            "bitrate": profile["output"]["bitrate"],
            "profilePath": "voicebank/voice-profile.json",
            "samplePath": profile["samplePath"],
            "sampleSha256": cache["sample"]["sha256"],
            "sampleDuration": cache["sample"]["duration"],
            "cacheManifest": "memory/voice-cache.json",
            "drive": drive_info,
        },
        "currentEpisode": {
            "slug": "subuh-terlewat-khaibar-lapis",
            "clips": {f"y{i}": cache["clips"][f"y{i}"]["sha256"] for i in range(1, SCENE_COUNT + 1)},
            "totalNarrationSeconds": round(total, 3),
            "syncMethod": "Engine WordBoundary timestamps mapped to exact Indonesian script tokens",
        },
        "archive": archived,
        "updatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }
    changed = dump_json(registry_path, registry) or changed
    print(f"Narration total: {total:.2f}s | files {'updated' if changed else 'cache-valid'}", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    asyncio.run(main_async(force=args.force))


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"VOICE SYNC FAILED: {error}", file=sys.stderr, flush=True)
        raise

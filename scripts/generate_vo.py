#!/usr/bin/env python3
"""
Voice-over generator (Bahasa Indonesia) with zero-shot voice cloning.

Pipeline:
  1. Decode the reference video/audio and pick the cleanest ~15s speech window.
  2. Load an Indonesian fine-tune of F5-TTS (flow-matching DiT, 335M).
  3. Synthesize each narration paragraph in the cloned voice.
  4. Concatenate with short pauses and write a 24 kHz WAV.

Run on a machine with internet access (model weights come from HuggingFace).
"""

import argparse
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np
import soundfile as sf


def log(msg):
    print(f"[vo] {msg}", flush=True)


def sh(cmd):
    log("+ " + " ".join(str(c) for c in cmd))
    subprocess.run([str(c) for c in cmd], check=True)


def decode_mono(path, sr=24000):
    tmp = tempfile.mktemp(suffix=".wav")
    sh(["ffmpeg", "-y", "-i", path, "-vn", "-ac", "1", "-ar", str(sr), tmp])
    with wave.open(tmp, "rb") as w:
        rate = w.getframerate()
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    os.remove(tmp)
    return data, rate


def pick_clip(data, sr, target=15.0, min_run=4.0):
    """Choose the longest sustained speech run, then a `target` second window."""
    fl = max(1, int(0.1 * sr))
    n = len(data) // fl
    if n == 0:
        return data[: int(target * sr)]
    frames = data[: n * fl].reshape(n, fl)
    rms = np.sqrt((frames ** 2).mean(axis=1))
    peak = float(rms.max()) or 1.0
    thr = peak * 0.12
    active = rms > thr

    runs = []
    start = None
    for i, a in enumerate(active):
        if a and start is None:
            start = i
        elif not a and start is not None:
            runs.append((start, i))
            start = None
    if start is not None:
        runs.append((start, n))

    runs = [(a, b) for (a, b) in runs if (b - a) * 0.1 >= min_run]
    if not runs:
        # fallback: loudest target-sized window
        win = int(target * sr)
        best, best_score = 0, -1.0
        for s in range(0, max(1, len(data) - win), int(0.5 * sr)):
            seg = data[s : s + win]
            score = float(np.sqrt((seg ** 2).mean()))
            if score > best_score:
                best_score, best = score, s
        return data[best : best + win]

    # prefer the longest run, but not one that is mostly music-like noise
    runs.sort(key=lambda r: (r[1] - r[0]), reverse=True)
    a, b = runs[0]
    run = data[a * fl : b * fl]
    if len(run) > int(target * sr):
        win = int(target * sr)
        # centre the window on the loudest part of the run
        step = max(1, int(0.5 * sr))
        best, best_score = 0, -1.0
        for s in range(0, max(1, len(run) - win), step):
            seg = run[s : s + win]
            score = float(np.sqrt((seg ** 2).mean()))
            if score > best_score:
                best_score, best = score, s
        run = run[best : best + win]
    return run


def normalize(x, target_peak=0.72):
    peak = float(np.abs(x).max()) or 1.0
    return x / peak * target_peak


def trim_silence(x, sr, thresh=0.008, pad=0.12):
    fl = max(1, int(0.02 * sr))
    n = len(x) // fl
    if n == 0:
        return x
    frames = x[: n * fl].reshape(n, fl)
    rms = np.sqrt((frames ** 2).mean(axis=1))
    idx = np.where(rms > thresh)[0]
    if len(idx) == 0:
        return x
    lo = max(0, idx[0] * fl - int(pad * sr))
    hi = min(len(x), (idx[-1] + 1) * fl + int(pad * sr))
    return x[lo:hi]


def fetch_checkpoint():
    from huggingface_hub import hf_hub_download

    candidates = [
        ("VesperGrovemane/f5_indo", "f5_indo/f5_indo.pt", "f5_indo/vocab.txt"),
        ("Eempostor/F5-TTS-INDO-FINETUNE-V2", "f5_tts_indo_v2.pt", "vocab.txt"),
    ]
    last_err = None
    for repo, ckpt, vocab in candidates:
        try:
            log(f"trying checkpoint {repo} :: {ckpt}")
            ck = hf_hub_download(repo, ckpt)
            vb = hf_hub_download(repo, vocab)
            return ck, vb, repo
        except Exception as e:  # noqa: BLE001
            last_err = e
            log(f"  failed: {e}")
    raise SystemExit(f"could not download any Indonesian checkpoint: {last_err}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ref", required=True, help="reference video or audio")
    ap.add_argument("--script", required=True, help="narration text file (blank-line separated)")
    ap.add_argument("--out", required=True, help="output WAV path")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--nfe-step", type=int, default=32)
    ap.add_argument("--clip-seconds", type=float, default=15.0)
    args = ap.parse_args()

    with open(args.script, "r", encoding="utf-8") as f:
        raw = f.read().strip()
    paras = [p.strip().replace("\n", " ") for p in raw.split("\n\n") if p.strip()]
    if not paras:
        raise SystemExit("empty script")
    log(f"{len(paras)} paragraphs, {sum(len(p.split()) for p in paras)} words")

    log("decoding reference ...")
    data, sr = decode_mono(args.ref)
    clip = pick_clip(data, sr, target=args.clip_seconds)
    clip = normalize(clip)
    clip = trim_silence(clip, sr)
    ref_wav = tempfile.mktemp(suffix=".wav")
    sf.write(ref_wav, clip, sr)
    log(f"reference clip: {len(clip) / sr:.2f}s -> {ref_wav}")

    ckpt, vocab, repo = fetch_checkpoint()
    log(f"checkpoint: {ckpt}")
    log(f"vocab: {vocab}")

    import torch
    import torchaudio

    # F5-TTS only reads the reference WAV through torchaudio.load; route that through
    # soundfile so the CPU runner does not need torchcodec (CUDA-linked on PyPI).
    def _sf_load(path, *a, **k):
        x, rate = sf.read(str(path), dtype="float32", always_2d=True)
        return torch.from_numpy(x.T.copy()), rate

    torchaudio.load = _sf_load

    from f5_tts.api import F5TTS

    device = "cuda" if torch.cuda.is_available() else "cpu"
    log(f"device: {device}")
    model = F5TTS(model="F5TTS_v1_Base", ckpt_file=ckpt, vocab_file=vocab, device=device)

    pieces = []
    for i, para in enumerate(paras):
        log(f"synthesizing paragraph {i + 1}/{len(paras)} ({len(para.split())} words)")
        out_wav = tempfile.mktemp(suffix=".wav")
        wav, sr_out, _ = model.infer(
            ref_file=ref_wav,
            ref_text="",
            gen_text=para,
            file_wave=out_wav,
            speed=args.speed,
            nfe_step=args.nfe_step,
            show_info=log,
        )
        if wav is not None:
            sf.write(out_wav, np.asarray(wav).reshape(-1), sr_out)
        pieces.append(out_wav)

    log("concatenating ...")
    gap = np.zeros(int(0.35 * sr), dtype=np.float32)
    merged = []
    for p in pieces:
        x, s = sf.read(p, dtype="float32")
        if x.ndim > 1:
            x = x.mean(axis=1)
        merged.append(x.reshape(-1))
        merged.append(gap)
        os.remove(p)
    audio = np.concatenate(merged) if merged else np.zeros(1, dtype=np.float32)
    audio = normalize(audio, 0.9)
    sf.write(args.out, audio, sr)
    log(f"wrote {args.out}  ({len(audio) / sr:.2f}s)")


if __name__ == "__main__":
    main()

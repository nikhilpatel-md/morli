#!/usr/bin/env python3
"""Renders every Gujarati phrase in scripts/voice-phrases.json using Sarvam AI Bulbul TTS (gu-IN).

Usage:
  1. npm run voice:collect                  -> updates scripts/voice-phrases.json
  2. SARVAM_API_KEY=... python3 scripts/build-sarvam-clips.py

Optional environment variables / CLI flags:
  SARVAM_MODEL   (default: "bulbul:v3", or pass --model bulbul:v4-flash with a v4 persona)
  SARVAM_SPEAKER (default: "ratan" for bulbul:v3; for bulbul:v4-flash pass a v4 persona id)
  SARVAM_PACE    (default: "0.95", clear and natural for kids; slow 0.78x is done client-side)

What this script does:
  - Reads scripts/voice-phrases.json
  - Caches raw Sarvam audio in /workspace/tts-cache/morli-sarvam by hash(model, speaker, pace, text)
  - Trims silence and encodes crisp 24 kHz mono 48 kbps MP3s into public/voice/gu/<key>.mp3
  - Validates every clip: non-empty (> 1000 bytes), duration > 0.25s, peak dB check
  - Writes public/voice/gu/manifest.json and scripts/voice-quality.json
  - Updates public/sw.js cache version to morli-shell-v4-sarvam
"""
import argparse
import base64
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

ENDPOINT = "https://api.sarvam.ai/text-to-speech"
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
OUT = os.path.join(ROOT, "public", "voice", "gu")
SW_PATH = os.path.join(ROOT, "public", "sw.js")
CACHE = "/workspace/tts-cache/morli-sarvam"


def parse_args():
    p = argparse.ArgumentParser(description="Build Morli v4 Gujarati audio clips via Sarvam AI Bulbul TTS")
    p.add_argument("--model", default=os.environ.get("SARVAM_MODEL", "bulbul:v3"))
    p.add_argument("--speaker", default=os.environ.get("SARVAM_SPEAKER", "ratan"))
    p.add_argument("--pace", type=float, default=float(os.environ.get("SARVAM_PACE", "0.95")))
    p.add_argument("--dry-run", action="store_true", help="Print phrase/char counts and exit without calling API")
    return p.parse_args()


def synthesize_sarvam(api_key: str, text: str, model: str, speaker: str, pace: float) -> bytes:
    payload = {
        "text": text,
        "target_language_code": "gu-IN",
        "language_code": "gu-IN",
        "model": model,
        "speaker": speaker,
        "pace": pace,
        "speech_sample_rate": 24000,
        "output_audio_codec": "wav",
        "enable_preprocessing": False,
    }
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        ENDPOINT,
        data=body,
        headers={
            "Content-Type": "application/json",
            "api-subscription-key": api_key,
        },
        method="POST",
    )
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                audios = data.get("audios") or []
                if not audios:
                    raise RuntimeError(f"Empty audios array from Sarvam: {data}")
                return base64.b64decode(audios[0])
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="replace")
            if e.code in (400, 401, 403):
                raise RuntimeError(f"Sarvam API HTTP {e.code} for '{text}': {err_body}") from e
            print(f"retry {attempt + 1} (HTTP {e.code}) for '{text}': {err_body}", file=sys.stderr)
        except Exception as e:
            print(f"retry {attempt + 1} for '{text}': {e}", file=sys.stderr)
        time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Failed to synthesize after 5 attempts: {text}")


def update_service_worker():
    if not os.path.exists(SW_PATH):
        return
    src = open(SW_PATH, encoding="utf-8").read()
    updated = re.sub(
        r'const CACHE = "[^"]+";',
        'const CACHE = "morli-shell-v4-sarvam";',
        src,
    )
    if updated != src:
        open(SW_PATH, "w", encoding="utf-8").write(updated)


def main():
    args = parse_args()
    phrases_path = os.path.join(HERE, "voice-phrases.json")
    phrases = json.load(open(phrases_path, encoding="utf-8"))
    total_chars = sum(len(item["text"]) for item in phrases)
    print(f"Loaded {len(phrases)} phrases ({total_chars:,} characters) | model={args.model} speaker={args.speaker} pace={args.pace}")

    if args.dry_run:
        return

    api_key = os.environ.get("SARVAM_API_KEY", "").strip()
    if not api_key:
        print("ERROR: SARVAM_API_KEY environment variable is not set.", file=sys.stderr)
        sys.exit(1)

    os.makedirs(CACHE, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)

    rendered = []
    for i, item in enumerate(phrases, 1):
        cache_key = hashlib.sha1(
            f"{args.model}|{args.speaker}|{args.pace}|{item['text']}".encode("utf-8")
        ).hexdigest()
        raw_wav = os.path.join(CACHE, f"{cache_key}.wav")
        if not os.path.exists(raw_wav) or os.path.getsize(raw_wav) < 500:
            wav_bytes = synthesize_sarvam(api_key, item["text"], args.model, args.speaker, args.pace)
            with open(raw_wav + ".part", "wb") as f:
                f.write(wav_bytes)
            os.replace(raw_wav + ".part", raw_wav)
        rendered.append((item, raw_wav))
        if i % 50 == 0 or i == len(phrases):
            print(f"  synthesized/cached {i}/{len(phrases)}")

    # Clean old mp3s except silence.mp3 (kept for iOS audio unlock)
    for name in os.listdir(OUT):
        if name.endswith(".mp3") and name != "silence.mp3":
            os.remove(os.path.join(OUT, name))

    trim = (
        "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,"
        "areverse,"
        "silenceremove=start_periods=1:start_silence=0.14:start_threshold=-45dB,"
        "areverse"
    )

    quality = {}
    keys = []
    failures = []

    for item, raw_wav in rendered:
        dest = os.path.join(OUT, item["key"] + ".mp3")
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-i", raw_wav,
                "-af", trim, "-ar", "24000", "-ac", "1",
                "-c:a", "libmp3lame", "-b:a", "48k", dest,
            ],
            check=True,
        )
        size = os.path.getsize(dest)
        probe = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dest],
            capture_output=True, text=True, check=True,
        ).stdout.strip()
        vol = subprocess.run(
            ["ffmpeg", "-hide_banner", "-i", dest, "-af", "volumedetect", "-f", "null", "-"],
            capture_output=True, text=True,
        ).stderr
        peak = next(
            (float(line.split("max_volume:")[1].split("dB")[0]) for line in vol.splitlines() if "max_volume" in line),
            None,
        )
        dur = float(probe or 0)
        flags = []
        if size < 1000:
            flags.append("tiny")
            failures.append((item["key"], item["text"], f"size={size}"))
        if dur < 0.25:
            flags.append("short")
            failures.append((item["key"], item["text"], f"dur={dur:.3f}s"))
        if peak is not None and peak > -0.5:
            flags.append("hot")
        if peak is not None and peak < -22:
            flags.append("quiet")

        quality[item["key"]] = {
            "text": item["text"],
            "duration": round(dur, 3),
            "peak_db": peak,
            "bytes": size,
            "flags": flags,
        }
        keys.append(item["key"])

    version = f"sarvam-{args.speaker}-" + time.strftime("%Y%m%d%H%M")
    manifest = {
        "voice": f"Sarvam {args.model} ({args.speaker})",
        "engine": "sarvam",
        "model": args.model,
        "speaker": args.speaker,
        "pace": args.pace,
        "version": version,
        "clips": sorted(keys),
    }
    with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=1)
    with open(os.path.join(HERE, "voice-quality.json"), "w", encoding="utf-8") as f:
        json.dump(quality, f, ensure_ascii=False, indent=1)

    update_service_worker()

    total_bytes = sum(q["bytes"] for q in quality.values())
    flagged = {k: v for k, v in quality.items() if v["flags"]}
    print(f"Done: {len(keys)} clips, {total_bytes / 1e6:.2f} MB, version={version}, flagged={len(flagged)}")
    if failures:
        print(f"VALIDATION FAILURES ({len(failures)}):", file=sys.stderr)
        for k, t, reason in failures[:20]:
            print(f"  {k} ({t}): {reason}", file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Renders every line Morli says with ONE natural voice: Microsoft neural gu-IN-NiranjanNeural at -12%
(the natural Gujarati voice picked for Morli), through the free edge-tts package. No account, no cost.

  1. node_modules/.bin/vitest run scripts/collect-phrases.test.ts   -> scripts/voice-phrases.json
  2. /workspace/apps/voice-samples/.venv/bin/python scripts/build-voice-clips.py

Lone letters are never sent alone: content says "ર અક્ષર" (letter + carrier word), so nothing clicks.
Raw renders are cached in /workspace/tts-cache/morli-niranjan (by text hash). Output clips are trimmed
(0.05 s lead, 0.15 s tail), 24 kHz mono 48 kbps mp3, named <clipKey>.mp3, plus manifest.json and
scripts/voice-quality.json. Old clips in public/voice/gu are removed (silence.mp3 is kept for the iOS unlock).
"""
import asyncio, hashlib, json, os, subprocess, sys, time

VOICE, RATE = "gu-IN-NiranjanNeural", "-12%"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "public", "voice", "gu")
CACHE = "/workspace/tts-cache/morli-niranjan"
os.makedirs(CACHE, exist_ok=True)
os.makedirs(OUT, exist_ok=True)

import edge_tts  # noqa: E402

phrases = json.load(open(os.path.join(HERE, "voice-phrases.json"), encoding="utf-8"))

async def render(text: str, dest: str):
    for attempt in range(5):
        try:
            await edge_tts.Communicate(text, VOICE, rate=RATE).save(dest + ".part")
            if os.path.getsize(dest + ".part") > 1000:
                os.replace(dest + ".part", dest)
                return
        except Exception as error:  # network hiccup: retry
            print("retry", attempt, text, error, file=sys.stderr)
        await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError("could not render " + text)

async def main():
    sem = asyncio.Semaphore(4)
    async def one(item):
        raw = os.path.join(CACHE, hashlib.sha1((VOICE + RATE + item["text"]).encode()).hexdigest() + ".mp3")
        if not os.path.exists(raw):
            async with sem:
                await render(item["text"], raw)
        return item, raw
    return await asyncio.gather(*(one(item) for item in phrases))

done = asyncio.run(main())
for name in os.listdir(OUT):
    if name.endswith(".mp3") and name != "silence.mp3":
        os.remove(os.path.join(OUT, name))
trim = ("silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,"
        "silenceremove=start_periods=1:start_silence=0.15:start_threshold=-45dB,areverse")
quality, keys = {}, []
for item, raw in done:
    dest = os.path.join(OUT, item["key"] + ".mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", trim, "-ar", "24000", "-ac", "1",
                    "-c:a", "libmp3lame", "-b:a", "48k", dest], check=True)
    probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dest],
                           capture_output=True, text=True).stdout.strip()
    vol = subprocess.run(["ffmpeg", "-hide_banner", "-i", dest, "-af", "volumedetect", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    peak = next((float(l.split("max_volume:")[1].split("dB")[0]) for l in vol.splitlines() if "max_volume" in l), None)
    dur = float(probe or 0)
    flags = []
    if dur < 0.35: flags.append("short")
    if peak is not None and peak > -0.5: flags.append("hot")
    if peak is not None and peak < -20: flags.append("quiet")
    quality[item["key"]] = {"text": item["text"], "duration": round(dur, 3), "peak_db": peak, "bytes": os.path.getsize(dest), "flags": flags}
    keys.append(item["key"])
version = "niranjan-" + time.strftime("%Y%m%d%H%M")
json.dump({"voice": VOICE + " " + RATE, "engine": "edge-tts", "version": version, "clips": sorted(keys)},
          open(os.path.join(OUT, "manifest.json"), "w"), indent=0)
json.dump(quality, open(os.path.join(HERE, "voice-quality.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
total = sum(q["bytes"] for q in quality.values())
flagged = {k: v for k, v in quality.items() if v["flags"]}
print(f"{len(keys)} clips, {total/1e6:.2f} MB, version {version}, flagged {len(flagged)}")
for k, v in list(flagged.items())[:20]: print(" ", v["text"], v["flags"], v["duration"], v["peak_db"])

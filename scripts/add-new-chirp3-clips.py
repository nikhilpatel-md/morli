#!/usr/bin/env python3
"""v6.6: render only new clips (keys not yet in public/voice/gu) with Chirp 3 HD Sulafat 0.94, keeping existing clips."""
import hashlib, importlib.util, json, os, sys
spec = importlib.util.spec_from_file_location("b", "/workspace/apps/morli/scripts/build-google-chirp3-clips.py")
b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)
phrases = json.load(open(os.path.join(b.HERE, "voice-phrases.json"), encoding="utf-8"))
mpath = os.path.join(b.OUT, "manifest.json")
manifest = json.load(open(mpath, encoding="utf-8"))
have = set(manifest["clips"])
todo = [p for p in phrases if p["key"] not in have or not os.path.exists(os.path.join(b.OUT, p["key"] + ".mp3"))]
print("new clips:", [(p["key"], p["text"]) for p in todo])
if not todo: sys.exit(0)
key = None
quality = json.load(open(os.path.join(b.HERE, "voice-quality.json"), encoding="utf-8"))
for item in todo:
    ck = hashlib.sha1(f"{b.VOICE_NAME}|{b.SPEAKING_RATE}|{item['text']}".encode("utf-8")).hexdigest()
    raw = os.path.join(b.CACHE, ck + ".mp3")
    if not b.is_audible(raw):
        key = key or b.load_api_key()
        b.synthesize_audible(key, item["text"], raw)
        print("synthesized", item["key"])
    else:
        print("from cache", item["key"])
    _, k, q, fails = b.process_clip(item, raw)
    quality[k] = q
    print(k, q, "failures:", fails)
    have.add(k)
manifest["clips"] = sorted(have)
import time
manifest["version"] = "chirp3-sulafat-" + time.strftime("%Y%m%d%H%M")
json.dump(manifest, open(mpath, "w", encoding="utf-8"), indent=1)
json.dump(dict(sorted(quality.items())), open(os.path.join(b.HERE, "voice-quality.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("manifest clips:", len(manifest["clips"]), manifest["version"])

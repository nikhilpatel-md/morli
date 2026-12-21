#!/usr/bin/env python3
"""Builds src/content/taught-words.json: every Gujarati word that appears in the Gujarati tutor's daily
summaries (/workspace/gujarati-daily/<date>/<date>-summary.pdf, Lessons 21 to 62 and the earlier words
they mark as known). Morli may only show or say words from this list (see src/content/content.test.ts).
Forbidden food words (onion, garlic, meat, chicken, egg) are dropped even if a lesson mentioned them.

Usage: python3 scripts/extract-taught.py [/workspace/gujarati-daily]
"""
import glob, json, os, re, subprocess, sys, unicodedata

root = sys.argv[1] if len(sys.argv) > 1 else "/workspace/gujarati-daily"
here = os.path.dirname(os.path.abspath(__file__))
forbidden = json.load(open(os.path.join(here, "..", "src", "content", "forbidden.json"), encoding="utf-8"))["gu"]
words, lessons = set(), []
for pdf in sorted(glob.glob(os.path.join(root, "*", "*-summary.pdf"))):
    text = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True, check=True).stdout
    text = unicodedata.normalize("NFC", text)
    m = re.search(r"Lesson (\d+)", text)
    lessons.append({"date": os.path.basename(pdf)[:10], "lesson": int(m.group(1)) if m else None})
    for w in re.findall(r"[\u0A80-\u0AFF]+", text):
        words.add(w)
bad = {w for w in words if any(f in w for f in forbidden)}
out = {
    "source": root,
    "lessons": lessons,
    "removed": sorted(bad),
    "words": sorted(words - bad),
}
dest = os.path.join(here, "..", "src", "content", "taught-words.json")
json.dump(out, open(dest, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{len(out['words'])} taught words from {len(lessons)} summaries; removed {sorted(bad)}")

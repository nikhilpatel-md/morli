#!/usr/bin/env bash
# Capture App Store screenshots from one iOS simulator.
# Usage: capture-screenshots.sh <device-udid> <output-dir> <prefix>
set -euo pipefail

UDID="${1:?simulator udid required}"
OUT="${2:?output directory required}"
PREFIX="${3:?filename prefix required}"
APP_PATH="${MORLI_APP_PATH:?MORLI_APP_PATH must point to Morli.app}"
BUNDLE_ID="com.nikhilpatel.morli"

mkdir -p "$OUT"
xcrun simctl boot "$UDID" >/dev/null 2>&1 || true
xcrun simctl bootstatus "$UDID" -b
xcrun simctl uninstall "$UDID" "$BUNDLE_ID" >/dev/null 2>&1 || true
xcrun simctl privacy "$UDID" grant microphone "$BUNDLE_ID" >/dev/null 2>&1 || true
xcrun simctl install "$UDID" "$APP_PATH"
xcrun simctl launch "$UDID" "$BUNDLE_ID"
sleep 6
xcrun simctl io "$UDID" screenshot "$OUT/${PREFIX}-01-welcome.png"

# Relaunch with a process argument so iOS does not show the "Open in Morli?" URL prompt.
xcrun simctl terminate "$UDID" "$BUNDLE_ID" >/dev/null 2>&1 || true
xcrun simctl launch "$UDID" "$BUNDLE_ID" -MorliScreenshots

sleep 14
xcrun simctl io "$UDID" screenshot "$OUT/${PREFIX}-02-lesson.png"
sleep 12
xcrun simctl io "$UDID" screenshot "$OUT/${PREFIX}-03-tracing.png"
sleep 12
xcrun simctl io "$UDID" screenshot "$OUT/${PREFIX}-04-story.png"
sleep 12
xcrun simctl io "$UDID" screenshot "$OUT/${PREFIX}-05-game.png"
sleep 20
xcrun simctl io "$UDID" screenshot "$OUT/${PREFIX}-06-paywall.png"

for name in 01-welcome 02-lesson 03-tracing 04-story 05-game 06-paywall; do
  test -s "$OUT/${PREFIX}-${name}.png"
done

ls -la "$OUT"

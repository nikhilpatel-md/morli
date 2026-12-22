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
xcrun simctl launch "$UDID" "$BUNDLE_ID" -MorliScreenshots

shot_when_marked() {
  local step="$1"
  local file="$2"
  local waited=0
  while (( waited < 120 )); do
    local data
    data="$(xcrun simctl get_app_container "$UDID" "$BUNDLE_ID" data 2>/dev/null || true)"
    if [[ -n "$data" && -f "$data/Documents/morli-shot.txt" ]]; then
      local current
      current="$(tr -d '\r\n' < "$data/Documents/morli-shot.txt")"
      if [[ "$current" == failed-* ]]; then
        echo "Screenshot tour failed at ${current}" >&2
        return 1
      fi
      if [[ "$current" == "$step" ]]; then
        # The app stays on this screen until the ack file is written.
        sleep 1
        xcrun simctl io "$UDID" screenshot "$OUT/${file}"
        printf '%s\n' "$step" > "$data/Documents/morli-shot-ack.txt"
        echo "Captured ${file} for ${step}"
        return 0
      fi
    fi
    sleep 1
    waited=$((waited + 1))
  done
  echo "Timed out waiting for screenshot mark ${step}" >&2
  return 1
}

shot_when_marked welcome "${PREFIX}-01-welcome.png"
shot_when_marked lesson "${PREFIX}-02-lesson.png"
shot_when_marked tracing "${PREFIX}-03-tracing.png"
shot_when_marked story "${PREFIX}-04-story.png"
shot_when_marked game "${PREFIX}-05-game.png"
shot_when_marked paywall "${PREFIX}-06-paywall.png"

for name in 01-welcome 02-lesson 03-tracing 04-story 05-game 06-paywall; do
  test -s "$OUT/${PREFIX}-${name}.png"
done

ls -la "$OUT"

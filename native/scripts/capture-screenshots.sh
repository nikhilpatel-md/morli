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
timeout 180 xcrun simctl bootstatus "$UDID" -b
xcrun simctl uninstall "$UDID" "$BUNDLE_ID" >/dev/null 2>&1 || true
xcrun simctl privacy "$UDID" grant microphone "$BUNDLE_ID" >/dev/null 2>&1 || true
xcrun simctl install "$UDID" "$APP_PATH"
xcrun simctl launch "$UDID" "$BUNDLE_ID"
sleep 5
xcrun simctl io "$UDID" screenshot "$OUT/${PREFIX}-01-welcome.png"

LOG_FILE="$(mktemp)"
xcrun simctl spawn "$UDID" log stream --style compact --predicate 'eventMessage CONTAINS "MORLI_SHOT:"' >"$LOG_FILE" 2>/dev/null &
LOG_PID=$!
trap 'kill "$LOG_PID" >/dev/null 2>&1 || true' EXIT

xcrun simctl openurl "$UDID" "morli://screenshots"

wait_for_mark() {
  local step="$1"
  local timeout="${2:-25}"
  local start
  start=$(date +%s)
  while true; do
    if grep -q "MORLI_SHOT:${step}" "$LOG_FILE"; then
      return 0
    fi
    if (( $(date +%s) - start >= timeout )); then
      return 1
    fi
    sleep 0.4
  done
}

shot_after_mark_or_delay() {
  local step="$1"
  local delay="$2"
  local file="$3"
  if wait_for_mark "$step"; then
    sleep 0.6
  else
    echo "Log mark ${step} not seen; waiting ${delay}s before capturing ${file}" >&2
    sleep "$delay"
  fi
  xcrun simctl io "$UDID" screenshot "$OUT/${file}"
}

shot_after_mark_or_delay lesson 10 "${PREFIX}-02-lesson.png"
shot_after_mark_or_delay tracing 10 "${PREFIX}-03-tracing.png"
shot_after_mark_or_delay story 10 "${PREFIX}-04-story.png"
shot_after_mark_or_delay game 10 "${PREFIX}-05-game.png"
shot_after_mark_or_delay paywall 16 "${PREFIX}-06-paywall.png"

ls -la "$OUT"

# Morli

Gujarati learning app for kids ages 4 to 12, with letters, progressive stroke-order tracing, interactive read-along stories, and animated learning games.

- **Universal family profiles:** Start right away on one device ("Try it now, no account") or create a free parent account with cloud sync, recovery-code password reset, and one-click permanent account deletion.
- **Natural Gujarati audio:** Pre-rendered natural Gujarati voice clips cached offline for car and plane rides.
- **Development:**
  - `npm test` — run Vitest suite (curriculum, taught-only distractors, sound hints, accounts, tracing, voice coverage).
  - `npm run build` — static Next.js export to `out/` (Netlify).
  - `MORLI_BASE_PATH=/morli npm run build` — static export for GitHub Pages (`docs/`).
  - `MORLI_WEB_SAMPLE=1 npm run build` — optional website sample (Unit 1 only). Off by default, so the live sites stay fully free.
  - `MORLI_UNLOCK_ALL=1` — native TestFlight family build with every unit open and the paywall hidden. Off by default, so a later App Store build can show the paywall again.
- **iPhone / iPad:** native Capacitor shell lives in `native/`. See `native/README.md` and `APP_STORE.md`. The website build is unchanged.

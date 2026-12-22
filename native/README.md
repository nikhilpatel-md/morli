# Morli for iPhone and iPad

This folder holds the Capacitor iOS shell. The website in the repo root is unchanged: GitHub Pages and Netlify still serve the static Next.js export.

## Bundle ID

The App Store bundle identifier lives in one place: [`app-config.json`](./app-config.json).

```json
"appId": "com.nikhilpatel.morli"
```

## Local / CI build

From the repo root:

```bash
npm ci
npm run build
cd native
npm ci
npm run copy-web
npx cap sync ios
npm run icons
MORLI_BUILD_NUMBER=1 npm run apply-ios-config
```

`copy-web` copies the static `out/` build, including every Gujarati voice clip, into `native/www` so the app works offline.

A Mac with Xcode is required to compile. GitHub-hosted macOS runners do that in `.github/workflows/ios.yml`.

## App Store Connect secrets

The release job is manual (`workflow_dispatch`) and needs these repository secrets:

| Secret | What to put there |
| --- | --- |
| `ASC_KEY_ID` | App Store Connect API key ID |
| `ASC_ISSUER_ID` | App Store Connect issuer ID |
| `ASC_KEY_P8` | Contents of the `.p8` private key |
| `APPLE_TEAM_ID` | Apple Developer Team ID |

Create the API key in App Store Connect → Users and Access → Integrations → App Store Connect API, with App Manager access. Register the bundle ID `com.nikhilpatel.morli` in the Apple Developer portal before the first signed upload.

The workflow never prints secret values.

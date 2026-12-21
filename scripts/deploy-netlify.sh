#!/usr/bin/env bash
# Push Morli v3 (static) to https://morli.netlify.app on the Free team. Never pay or upgrade.
# If Netlify answers 403 "Account credit usage exceeded", wait for the next usage period (Dec 18, 2026).
set -euo pipefail
export PATH="$HOME/.local/bin:$PATH"
cd /workspace/apps/morli
npm run build                      # runs all tests first (taught words, food rules, voice clips)
rm -rf /tmp/morli-deploy && mkdir -p /tmp/morli-deploy
cp -r out /tmp/morli-deploy/site
sed 's/^  command = .*$//; s/publish = "out"/publish = "site"/' netlify.toml > /tmp/morli-deploy/netlify.toml
rm -f /workspace/.netlify/functions/manifest.json
cd /tmp/morli-deploy
netlify deploy --prod --no-build --dir /tmp/morli-deploy/site --site 4a7ec71b-1a4a-424a-ac44-38b8bce21856
python3 /workspace/morli-qa/v3_qa.py https://morli.netlify.app/

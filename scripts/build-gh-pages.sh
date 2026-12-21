#!/usr/bin/env bash
# Build Morli v3 for GitHub Pages.
# Writes the static site to /workspace/morli-ghpages/site (with .nojekyll) and leaves out/ as the Netlify (root) build.
set -euo pipefail
cd /workspace/apps/morli
rm -rf out .next
MORLI_BASE_PATH=/morli npm run build     # runs all tests first
rm -rf /workspace/morli-ghpages/site && mkdir -p /workspace/morli-ghpages/site
cp -r out/. /workspace/morli-ghpages/site/
touch /workspace/morli-ghpages/site/.nojekyll
rm -rf out .next
npm run build                            # restore the root build for Netlify
echo "GitHub Pages build ready in /workspace/morli-ghpages/site"

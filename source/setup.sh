#!/bin/bash
# Rebuild the working folder a Claude session uses (/home/claude/game) from this repo clone.
# Usage: bash source/setup.sh   (run from the repo root, which must be /home/claude/emberdeep)
set -e
R=$(cd "$(dirname "$0")/.." && pwd); G=${G:-/home/claude/game}
mkdir -p $G/src $G/test $G/art/out $G/art/raw $G/art/pilot $G/dist $G/shots $G/web/icons
cp $R/source/src/* $G/src/
cp $R/source/test/*.py $R/source/test/all.sh $G/test/
cp $R/source/art/*.webp $G/art/out/
cp $R/source/art/*.py $R/source/art/*.js $R/source/art/*.tpl.html $G/art/
cp $R/source/art/pilot/* $G/art/pilot/ 2>/dev/null || true
mkdir -p $G/art/anim && cp $R/source/art/anim/* $G/art/anim/ 2>/dev/null || true
mkdir -p $G/art/scene && cp $R/source/art/scene/* $G/art/scene/ 2>/dev/null || true
cp $R/source/workspace/build-game.py $G/build.py
cp $R/source/workspace/deploy.sh $G/deploy.sh && chmod +x $G/deploy.sh
cp $R/source/workspace/thumb.jpg $G/dist/thumb.jpg
cp $R/icons/* $G/web/icons/
# the build copies fonts from an npm folder; give it the repo's copies under the same names
F=/home/claude/fonts/node_modules/@fontsource
mkdir -p $F/pirata-one/files $F/pt-sans/files
cp $R/fonts/pirata-one.woff2 $F/pirata-one/files/pirata-one-latin-400-normal.woff2
for w in 400 700; do cp $R/fonts/pt-sans-$w.woff2 $F/pt-sans/files/pt-sans-latin-$w-normal.woff2; done
cd $G && python3 art/pilot_page.py > /dev/null 2>&1 || echo "note: pilot page not built (test/pilot.py will fail)"
cd $G && python3 build.py && cmp web/index.html $R/index.html && echo "workspace ready: $G matches the published build"

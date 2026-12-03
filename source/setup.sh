#!/bin/bash
# Rebuild the working folder a Claude session uses (/home/claude/game) from this repo clone.
# Usage: bash source/setup.sh   (run from the repo root, which must be /home/claude/emberdeep)
set -e
R=$(cd "$(dirname "$0")/.." && pwd); G=${G:-/home/claude/game}
mkdir -p $G/src $G/test $G/art/out $G/art/raw $G/dist $G/shots $G/web/icons
cp $R/source/src/* $G/src/
cp $R/source/test/*.py $G/test/
cp $R/source/art/*.webp $G/art/out/
cp $R/source/art/*.py $G/art/
cp $R/source/workspace/build-game.py $G/build.py
cp $R/source/workspace/deploy.sh $G/deploy.sh && chmod +x $G/deploy.sh
cp $R/source/workspace/thumb.jpg $G/dist/thumb.jpg
cp $R/icons/* $G/web/icons/
# the build copies fonts from an npm folder; give it the repo's copies under the same names
F=/home/claude/fonts/node_modules/@fontsource
mkdir -p $F/pirata-one/files $F/jersey-15/files
cp $R/fonts/pirata-one.woff2 $F/pirata-one/files/pirata-one-latin-400-normal.woff2
cp $R/fonts/jersey-15.woff2 $F/jersey-15/files/jersey-15-latin-400-normal.woff2
cd $G && python3 build.py && cmp web/index.html $R/index.html && echo "workspace ready: $G matches the published build"

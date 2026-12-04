#!/bin/bash
# Copy the current source into the GitHub repo, rebuild there, commit and publish. Usage: ./deploy.sh "commit subject"
set -e
G=/home/claude/game; R=/home/claude/emberdeep
cp $G/src/*.js $G/src/style.css $G/src/index.tpl.html $R/source/src/
cp $G/test/*.py $G/test/all.sh $R/source/test/
mkdir -p $R/source/art/pilot && cp $G/art/out/*.webp $G/art/*.py $G/art/*.js $G/art/*.tpl.html $R/source/art/ && cp $G/art/pilot/*.webp $G/art/pilot/*.json $R/source/art/pilot/
rm -rf $R/source/art/anim && mkdir -p $R/source/art/anim && cp $G/art/anim/* $R/source/art/anim/
rm -rf $R/source/art/scene && mkdir -p $R/source/art/scene && cp $G/art/scene/* $R/source/art/scene/
cp $G/build.py $R/source/workspace/build-game.py; cp $G/deploy.sh $R/source/workspace/deploy.sh
cd $R && python3 source/build.py && node --check sw.js
cmp index.html $G/web/index.html
git add -A
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -m "$1

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01YVQxfk26xKQeYsPKWfdwkp"
git -c push.negotiate=true push origin main 2>&1 | tail -1
git -c push.negotiate=true push origin main:gh-pages 2>&1 | tail -1

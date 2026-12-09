#!/bin/bash
# Run the whole headless suite, three at a time. Logs in shots/log/. Never rebuild while this runs.
# Usage: bash test/all.sh [name ...]   (no names = everything)
cd /home/claude/game; mkdir -p shots/log
ALL="run ui p1 p2 p3 p4 fuzz:3 balance tut:warrior inv autoeq story story2 flair flair5 log codex boons doll looks v28 frame cam pilot anim anim2 anim3 hero elite ally joelle joelle2 offhand loot36 powers36 place reward voices presence sight company meant camp13 walk13 unread13 spawn13 fix14 break14 strike15 fam15 cmp16 snd16 bond17"
[ $# -gt 0 ] && ALL="$*"
one() { n=${1%%:*}; a=""; [[ "$1" == *:* ]] && a=${1#*:}; [ -f test/$n.py ] || { echo "SKIP $n (no file)"; return; }
  timeout 600 python3 test/$n.py $a > shots/log/$n.txt 2>&1; rc=$?
  f=$(grep -c -w "False" shots/log/$n.txt); e=$(grep -c -i -E "pageerror|Traceback|TypeError|ReferenceError" shots/log/$n.txt)
  echo "$n rc=$rc False=$f err=$e"; }
export -f one
echo $ALL | tr ' ' '\n' | xargs -P 3 -I{} bash -c 'one {}'
echo DONE

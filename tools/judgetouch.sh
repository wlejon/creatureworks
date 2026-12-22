# Two of one act, skin to skin: when they touch and with what, where there is a gap, when one is in the other; of one that sits on the other, how far each foot is from what it stands on, and FAIL where one that is down in its own act is not on it (judge/judgetouch.js):  tools/judgetouch.sh <act of the first> <act of the other> [moments a second, 2] [from] [to] [y: every moment]
#   tools/judgetouch.sh all     every two that are seen together, three at a time (some minutes: in the background)     -> film/touch/<one>_<other>.txt
. "$(dirname "$0")/env.sh"; mkdir -p film/touch
one() { local a=$1 b=$2 O; O=$(cpu ${SECONDS_EACH:-280} judge/judgetouch.js $H $a $b ${3:-2} ${4:-0} ${5:-1e9} $6 | grep -E "COURSE|rror" | sed "s/.*COURSE //"); case "$O" in *"nearest"*|*rror*) ;; *) O="$O
FAIL $a $b: out of time: give it fewer moments, or part of it";; esac; echo "$O" | tee film/touch/${a}_$b.txt; }
if [ "$1" != all ]; then one "$@"; exit; fi
cat creatures/*/creature.jsonc | tr -d ' \n' | grep -oE '\["course",\["[a-z_]+"(,"[a-z_]+")+\]' | sed 's/\["course",\[//; s/[]",]/ /g' | while read a more; do for b in $more; do echo $a $b; done; done | sort -u > film/touch/pairs
while read a b; do one $a $b ${OFTEN:-1} > /dev/null & while [ $(jobs -r | wc -l) -ge 3 ]; do wait -n; done; done < film/touch/pairs; wait
while read a b; do echo "== $a $b"; tail -n +2 film/touch/${a}_$b.txt; done < film/touch/pairs

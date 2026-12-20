# Judges what is heard of acts:  tools/judgeheard.sh [names...]     (with none: of every act, four parts at once, and only what is wrong is said, and the count)
. "$(dirname "$0")/env.sh"
J() { cpu 580 judge/judgeheard.js $H "$@" | grep -E "COURSE|rror|^   " | sed 's/^\[INFO\] *//' | cut -c1-300; }   # (what is wrong with one is told in the lines under it)
if [ $# -gt 0 ]; then J "$@"; else for i in 0 1 2 3; do J $i 4 > film/heard$i.txt & done; wait; cat film/heard[0-3].txt | grep -A3 "FAIL" | grep -vE " ok |^--|ALL PASSED"; echo "ok: $(cat film/heard[0-3].txt | grep -c ' ok ')"; cat film/heard[0-3].txt | grep -E "ALL PASSED|[0-9]+ FAILED|rror"; fi

# Judges what is heard of acts:  judgeheard.sh [names...]     (with none: of every act, four parts at once, and only what is wrong is said, and the count)
. "$(dirname "$0")/env.sh"
J() { cpu 580 judgeheard.js $H "$@" | grep -E "COURSE|rror" | cut -c8-300; }
if [ $# -gt 0 ]; then J "$@"; else for i in 0 1 2 3; do J $i 4 > film/heard$i.txt & done; wait; cat film/heard[0-3].txt | grep "FAIL"; echo "ok: $(cat film/heard[0-3].txt | grep -c ' ok ')"; cat film/heard[0-3].txt | grep -E "ALL PASSED|[0-9]+ FAILED|rror"; fi

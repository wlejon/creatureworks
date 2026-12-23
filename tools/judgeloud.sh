# Is each thing heard as loud as it should be beside the others, and from where it is (judge/judgeloud.js)?  tools/judgeloud.sh [names...]     (with none: every act, four parts at once)
. "$(dirname "$0")/env.sh"
J() { cpu 580 judge/judgeloud.js $H "$@" | grep -E "COURSE|rror" | sed 's/^\[INFO\] *//' | cut -c1-300; }
if [ $# -gt 0 ]; then J "$@"; else for i in 0 1 2 3; do J $i 4 > film/loud$i.txt & done; wait; cat film/loud[0-3].txt; fi

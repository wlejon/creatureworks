# The bodies and gaits of those with six legs or more, made and judged:  tools/crawl_all.sh [<spec>...]
. "$(dirname "$0")/env.sh"
for s in ${@:-ant_run spider_walk centipede_run}; do { a=${s%%_*}; { cpu 70 bodies/dumpbug.js $H/maps/${a}_body.json $a; cpu 70 judge/go.js $H $s; } | grep -E "DUMP|rides|trunk rises|slide|sharpest|FAIL|PASS|rror" | cut -c1-260 | sed "s/^\[INFO\] */$s: /"; } & done; wait

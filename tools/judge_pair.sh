# Two courses worked out side by side, then judged together:  tools/judge_pair.sh <course> <course> [stick figures? y]
. "$(dirname "$0")/env.sh"
for c in $1 $2; do cpu 110 judge/judgecourse.js $H $c ${3:+$H/film/$c.png} | grep -E "COURSE|rror" | cut -c8-420 | sed "s/^/$c /" & done; wait
cpu 60 judge/judgepair.js $H $1 $2 | grep -E "PAIR|rror" | cut -c8-900

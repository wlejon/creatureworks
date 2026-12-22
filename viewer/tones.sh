# How every creature comes out in its picture (viewer/tones.js), and those that want looking at:  tones.sh [ids with commas, or -]     -> film/tones.txt
# Told after it: white with no colour left over 3% of it; under 12 of 255 over a quarter of it; all within 70 of 255; a third of its outline gone into what is behind it.
# (Of some only: film/toned.txt, so that what was told of all of them, which judge/worst.js reads, stays.)
. "$(dirname "$0")/../tools/env.sh"; OUT=film/tones.txt; N=${PARTS:-4}; [ "${1:--}" != - ] && { N=1; OUT=film/toned.txt; A=(); for c in ${1//,/ }; do A+=("$c" ""); done; asked acts "${A[@]}"; }; rm -f $OUT
for P in $(seq 0 $((N - 1))); do gpu 560 640 360 viewer/tones.js "${1:--}" $P $N | grep -E "TONE|rror" | grep -v permissions | sed 's/.*TONE //' >> $OUT; done
awk -F' [|] ' '/nothing of it|^done/ { next } { say = ""; if ($2 + 0 > 3) say = say " burnt " $2 "%;"; if ($3 + 0 > 25) say = say " dark " $3 "%;"; if ($4 + 0 < 70) say = say " one tone " $4 ";"; if ($5 + 0 > 33) say = say " lost " $5 "%;"; if (say) print $1 ":" say }' $OUT; echo "$(grep -vcE "nothing of it|^done" $OUT) acts judged, $(grep -c "^done" $OUT) of $N parts done"
! grep -q "nothing of it" $OUT || echo "NOT JUDGED (its shaders do not mark it as a creature's, or it is not in the picture: look at them): $(grep "nothing of it" $OUT | sed 's/ | .*//' | paste -sd ';' | cut -c1-1500)"

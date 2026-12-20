# How every act is framed as the viewer opens it (viewer/framing.js), and those that want looking at:  framing.sh [ids with commas, or -]     -> film/framing.txt
# Told after it: a head out of the picture; one so small that it fills under a third of it; a face that is turned away nearly all the time.
# (Of some only: film/framed.txt, so that what was told of all of them, which judge/worst.js reads, stays.)
. "$(dirname "$0")/../tools/env.sh"; OUT=film/framing.txt; N=${PARTS:-3}; [ "${1:--}" != - ] && { N=1; OUT=film/framed.txt; }; rm -f $OUT
for P in $(seq 0 $((N - 1))); do gpu 560 1280 720 viewer/framing.js "${1:--}" $P $N | grep -E "FRAME|rror" | grep -v permissions | sed 's/.*FRAME //' >> $OUT; done
awk -F' [|] ' '/no bones|done/ { next } { split($2, f, " "); say = ""; if ($3 ~ /[1-9][0-9]*%/) say = say " head out " $3 ";"; if (f[1] + 0 < 33) say = say " small " f[1] ";"; split($5, s, ", "); if (s[1] + 0 < 20) say = say " face seen " $5 ";"; split($6, h, ", "); if (h[1] + 0 > 25 || h[2] + 0 > 40) say = say " hidden " $6 ";"; if (say) print $1 ":" say }' $OUT; echo "$(grep -vcE "no bones|done" $OUT) acts, $(grep -c done $OUT) of $N parts done"

# One stretch of a course judged with several changes to its plan, four at a time: tools/tries.sh <course> '<json>' '<json>' ...
. "$(dirname "$0")/env.sh"; C=$1; shift; n=0
for v in "$@"; do
  ( R=$(cpu 100 judge/judgecourse.js $H $C "" part "$v" | grep -E "COURSE|rror" | grep -vE "thrown|turned" | cut -c15-230); echo "== $v"; echo "$R" ) &
  n=$((n+1)); [ $((n%4)) = 0 ] && wait
done; wait

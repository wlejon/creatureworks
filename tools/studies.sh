# A body's studies from start to end: our blocked-in body drawn, finished by the image model, then slack and clenched, and a sheet of them all.
#   tools/studies.sh <creature> [states: only the slack and clenched, its finished studies kept]     -> film/<creature>_studies.jpg
#   (TAUT=1: its finished studies are its slack, and its `taut` pictures, pictures/zoo.js, its clenched.)
. "$(dirname "$0")/env.sh"; a=$1
# (One picture a run: a run that is stopped for time leaves the last time's pictures where they were, so each must be newer than its run.)
each() { local n t; for n in "$@"; do free0 || { echo "FAIL $n: GPU 0 is in use, try later"; exit 1; }; t=$(date +%s); draw 300 $n | grep rror | cut -c1-200; [ "$(stat -c %Y draw/$n.png 2>/dev/null || echo 0)" -ge $t ] || { echo "FAIL $n: not drawn (stopped, or out of time)"; exit 1; }; done; }
if [ "$2" != states ]; then
  bash tools/study.sh maps $a
  each ${a}_n_side ${a}_n_front ${a}_n_rear
  for v in side front rear; do cp draw/${a}_n_$v.png maps/${a}_neutral_$v.png; done
fi
if [ -n "$TAUT" ]; then
  each ${a}_taut_side ${a}_taut_front ${a}_taut_rear
  bash tools/sheet.sh film/${a}_studies.jpg 3 640 maps/${a}_neutral_{side,front,rear}.png draw/${a}_taut_{side,front,rear}.png
else
  each ${a}_loose_side ${a}_loose_front ${a}_loose_rear ${a}_active_side ${a}_active_front ${a}_active_rear
  bash tools/sheet.sh film/${a}_studies.jpg 3 640 maps/${a}_neutral_{side,front,rear}.png draw/${a}_loose_{side,front,rear}.png draw/${a}_active_{side,front,rear}.png
fi

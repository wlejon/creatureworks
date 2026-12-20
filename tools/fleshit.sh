# A body's flesh from its studies:  tools/fleshit.sh <creature> [cell]     (TAUT=1: slack as its finished studies are, clenched as its `taut` pictures are. SLACK=1: no clenched pictures, always as its studies are. CROOKED=<view>: that view's outline is wrong, only its relief is used)
# (A stag's pictures are the hind's.)
. "$(dirname "$0")/env.sh"; o=$1; a=${1/stag/hind}; D=$H/draw; G=""
# (The hind's side pictures of its states put a seam down its shoulder: its states are from the other two.)
for v in side front rear; do N=$H/maps/${a}_neutral_$v.png; [ $a = hind ] && [ $v = side ] && { G="$G outline:side=$N"; continue; }; if [ -n "$SLACK" ]; then [ "$v" = "$CROOKED" ] || G="$G outline:$v=$N"; G="$G loose:$v=$N active:$v=$N"; elif [ -n "$TAUT" ]; then G="$G outline:$v=$N loose:$v=$N active:$v=$D/${a}_taut_$v.png"; else G="$G outline:$v=$N loose:$v=$D/${a}_loose_$v.png active:$v=$D/${a}_active_$v.png"; fi; done
O=$(BRO_VK_DEVICE=1 timeout 280 "$RUN" --grant files "$SHOP/demos/menagerie" "$H/bodies/flesh.js" -- $H/maps/${o}${AS}_flesh.bin $o ${2:-0.008} $G < /dev/null 2>&1 | grep -E "FLESH|rror" | cut -c1-260)
echo "$O"; case "$O" in *written*) ;; *) echo "FAIL $a: not written (stopped, or out of time: run it again, warm)";; esac

# The worst moments of a creature, over all its acts, found and pictured: what to mend next, each from the side it shows from, a ring where it is.
#   tools/worst.sh <creature> [how many: 12]
#     film/worst_<creature>.jpg          what goes through what, of itself and of who is with it (tools/through.sh over all its acts)
#     film/worst_<creature>_moves.jpg    what is strange in how it moves, a row each: a tenth of a second before, then, a tenth after, from one place (judge/strange.js, against all others' acts)
#   SEEN=1 tools/worst.sh all 24          of all creatures together, as last found: what goes through what
# SEEN=1: what goes through what as it was found last time, only pictured again. A find is where to look, not a verdict: a mother's muzzle in her young one's coat is as it should be.
. "$(dirname "$0")/env.sh"; a=$1; n=${2:-12}; D=film/worst_$a; mkdir -p $D ${D}_moves; older "$a"
[ "$a" = all ] && SEEN=1; [ -n "$SEEN" ] || { rm -f film/through/${a}_*.json; bash tools/through.sh "$a" | grep -E "FAIL|not judged|rror"; }
told() { grep -E "WORST|rror|    at" | grep -vE "permissions|setCamera|viewport3d" | sed 's/^.*WORST /WORST /' | cut -c1-260; }
cpu 60 judge/pickworst.js "$H" "$a" "$n" "$H/$D/list.json" | told
[ "$a" = all ] || cpu 100 judge/pickmoves.js "$H" "$a" $(( (n + 1) / 2 )) "$H/${D}_moves/list.json" | told
for l in $D ${D}_moves; do case "$(cat $l/list.json 2>/dev/null)" in ""|"[]") false;; esac || { rm -f $l.jpg; continue; }; [ $l = $D ] && c= || c=3; C=$c bash tools/moments.sh $l/list.json $(basename $l); done

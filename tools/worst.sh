# The worst moments of a creature, over all its acts, found and pictured: what to mend next, each from the side it shows from, a ring where it is.
#   tools/worst.sh <creature> [how many: 12]
#     film/worst_<creature>.jpg          what goes through what, of itself and of who is with it (tools/through.sh over all its acts)
#     film/worst_<creature>_moves.jpg    what is strange in how it moves, a row each: a tenth of a second before, then, a tenth after, from one place (judge/strange.js, against all others' acts)
#   SEEN=1 tools/worst.sh all 24          of all creatures together, as last found: what goes through what
# One that stages itself (creatures/<name>/show.js) is pictured on its own stage, a sheet of each kind for each of its acts, film/worst_<act>.jpg; in how it moves also where it topples or hangs (judge/borne.js) and where what trails from it writhes (judge/writhes.js); with the first sheet, where its skin is drawn out thin (judge/stretched.js); and a feathered one's bare skin is told (tools/bald.sh).
# SEEN=1: what goes through what as it was found last time, only pictured again. A find is where to look, not a verdict: a mother's muzzle in her young one's coat is as it should be.
. "$(dirname "$0")/env.sh"; a=$1; n=${2:-12}; D=film/worst_$a
[ "$a" = all ] || [ -n "$a" ] && [ -d "creatures/${a%%_*}" ] || { echo "FAIL: whose? tools/worst.sh <creature> [how many]; there is no creatures/${a:-?}"; exit 1; }
if [ -f "creatures/${a%%_*}/show.js" ] && [ -f "creatures/${a%%_*}/motion.js" ]; then
  for s in $(grep -oE '\["staged", *"[a-z_0-9]+"' creatures/${a%%_*}/creature.jsonc | grep -oE '[a-z_0-9]+"$' | tr -d '"' | sort -u | grep -E "^$a(_.*)?$"); do
    [ -n "$SEEN" ] || { bash tools/through.sh $s | grep -E "FAIL|not judged|rror" & bash tools/staged.sh $s judge | grep -E "FAIL|NOT JUDGED|rror" & cpu 110 judge/writhes.js $s | grep -E "FAIL +from|FAIL judge|rror|    at" | sed 's/^.*WRITHES/WRITHES/' & rm -f film/stretched/$s.json; cpu 110 judge/stretched.js $s | grep -E "FAIL judge|rror|    at" & wait; }
    cpu 60 judge/pickstaged.js "$H" $s "$n" "$H/film/worst_$s.txt" | grep -E "WORST|rror|    at" | sed 's/^.*WORST /WORST /' | cut -c1-200
    { read -r one; read -r two; } < film/worst_$s.txt; rm -f film/worst_$s.jpg film/worst_${s}_moves.jpg
    [ -z "$one" ] || W=960 S=640 bash tools/staged.sh $s look worst_$s "$one" & [ -z "$two" ] || W=960 S=640 bash tools/staged.sh $s look worst_${s}_moves "$two" & wait
  done
  grep -q "export function plumage" creatures/${a%%_*}/body.js && [ -z "$SEEN" ] && bash tools/bald.sh ${a%%_*} | sort -t: -k2 -rn | head -3
  exit
fi
mkdir -p $D ${D}_moves; older "$a"
[ "$a" = all ] && SEEN=1; [ -n "$SEEN" ] || { rm -f film/through/${a}_*.json; bash tools/through.sh "$a" | grep -E "FAIL|not judged|rror"; }
told() { grep -E "WORST|rror|    at" | grep -vE "permissions|setCamera|viewport3d" | sed 's/^.*WORST /WORST /' | cut -c1-260; }
cpu 60 judge/pickworst.js "$H" "$a" "$n" "$H/$D/list.json" | told
# (A bird of bodies/birds.js keeps no act for judge/strange.js to read: said, and not passed over as if nothing were found.)
if [ "$a" = all ]; then :; elif ! ls viewer/gone | grep -qE "^${a}_[^.]*\.json$"; then echo "NOT JUDGED: how $a moves: none of its acts is kept in viewer/gone (a bird's flights and perches have judges of their own: judge/judgetrip.js, judge/judgefly.js)"; echo "[]" > ${D}_moves/list.json; else cpu 100 judge/pickmoves.js "$H" "$a" $(( (n + 1) / 2 )) "$H/${D}_moves/list.json" | told; fi
for l in $D ${D}_moves; do case "$(cat $l/list.json 2>/dev/null)" in ""|"[]") false;; esac || { rm -f $l.jpg; continue; }; [ $l = $D ] && c= || c=3; C=$c bash tools/moments.sh $l/list.json $(basename $l); done

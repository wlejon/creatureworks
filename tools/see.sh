# Look at a creature: a sheet of pictures, and what the judges that fit it say.
#   tools/see.sh <creature>                 film/see_<creature>.jpg (it from all round, and close), film/see_<creature>_goes.jpg (what it does, in strips), and its judges
#   tools/see.sh <creature> <what>...       film/see_<creature>.jpg of just these, as viewer/see.js has them:  walk@2..3/6:all/side   rest:head   graze@1.5:head/side
#       (one that stages itself instead: <t[:camera[:part]]>..., as tools/staged.sh has them)
#       (one whose acts were worked out beforehand: <act's first word> <times, comma between> [turn] [nearer] [aim], as viewer/look.sh has them; told nothing, its first act, and four of its courses judged)
#   tools/see.sh <creature> judge           only its judges
# W, T: each picture's size; C: how many across; S: how wide each is on the sheet; TO: another name for the sheet
. "$(dirname "$0")/env.sh"; a=$1; shift; M=creatures/$a/creature.jsonc; [ -f "$M" ] || { echo "FAIL: there is no creatures/$a"; exit 1; }
say() { grep -E "SEE|JUDGE|VEILS|STAGE|FAIL|rror|    at|\.bk" | grep -v permissions | cut -c1-400 | head -30; }
sheet() { local O=film/$1 C=$2; shift 2; rm -f ${O}_[0-9][0-9].png $O.jpg; bare 115 ${W:-1200} ${T:-800} viewer/see.js $a "$H/$O" "$@" | say
  local N=$(ls ${O}_[0-9][0-9].png 2>/dev/null | wc -l); [ $N = 0 ] && return 1; ffmpeg -v error -y -framerate 1 -i ${O}_%02d.png -vf "scale=${S:-800}:-1,tile=${C}x$(( (N + C - 1) / C ))" -frames:v 1 -q:v 2 $O.jpg < /dev/null && rm -f ${O}_[0-9][0-9].png && echo $O.jpg; }
if grep -q '"game"' "$M"; then
  if [ $# = 0 ]; then
    sheet see_$a 3 rest:all/three rest:all/side rest:all/front rest:all/back rest:all/top rest:head/three rest:head/front rest:head/side/1.6 rest:leg1.2/three
    S=${S:-560} sheet see_${a}_goes 6 $(cpu 30 viewer/seen.js $a | grep -oE "WHAT .*" | cut -d' ' -f2-)
  elif [ "$1" != judge ]; then sheet ${TO:-see_$a} ${C:-3} "$@"; exit; fi
  bare 110 320 180 judge/world.js $a | say
elif grep -q '"staged"' "$M"; then
  if [ $# = 0 ]; then C=${C:-3} bash tools/staged.sh $a look see_$a "$(cpu 60 viewer/seen.js $a | grep -oE "WHAT .*" | cut -d' ' -f2-)"
  elif [ "$1" != judge ]; then C=${C:-3} bash tools/staged.sh $a look ${TO:-see_$a} "$(IFS=,; echo "$*")"; exit; fi
  if grep -q "export function bake" creatures/$a/motion.js 2>/dev/null; then for s in $(grep -oE '\["staged", *"[a-z_0-9]+"' "$M" | grep -oE '[a-z_0-9]+"$' | tr -d '"' | sort -u); do bash tools/staged.sh $s judge; done; else echo "JUDGE $a: how it goes is not in a motion.js with a bake(), so whether it is borne was NOT JUDGED"; fi
  if grep -q "motion/chains.js" creatures/$a/motion.js 2>/dev/null; then cpu 90 judge/veils.js $a | say; fi
else
  if [ "$1" != judge ]; then TO=${TO:-see_$a} bash viewer/look.sh $a "$@"; fi
  if [ $# = 0 ] || [ "$1" = judge ]; then A=$(grep -oE '\["course", *"[a-z_0-9]+"' "$M" | grep -oE '[a-z_0-9]+"$' | tr -d '"' | sort -u | head -4); if [ -n "$A" ]; then bash tools/judge_all.sh $A; else echo "JUDGE $a: no course of its own to judge (a gait is judged as it is made: tools/make.sh $a gait)"; fi; fi
fi

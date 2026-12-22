# Which acts have a leg that goes through the trunk: which leg, when, how deep.   tools/inside.sh [acts with spaces: every one kept in viewer/gone if none]
# (No GPU, and nothing worked out again: acts as judge_all.sh last kept them. judge/inside.js says how it is told; judge/judgecourse.js asks it of every act it judges.)
. "$(dirname "$0")/env.sh"
[ $# = 0 ] && set -- $(ls viewer/gone/*.json | xargs -n1 basename | sed 's/\.json$//' | grep -v '\.')
export -f cpu; kept=()
for a in "$@"; do if [ -f "viewer/gone/$a.json" ]; then kept+=("$a"); elif [ -f "creatures/${a%%_*}/show.js" ]; then echo "INSIDE $a: not judged: it stages itself (show.js), and its acts are not kept in viewer/gone, which is what is read here"; else echo "INSIDE $a: not judged: no act of that name is kept in viewer/gone"; fi; done
[ ${#kept[@]} = 0 ] && exit; printf '%s\n' "${kept[@]}" | xargs -n 40 -P 4 bash -c 'cpu 280 judge/judgeinside.js "$H" "$(echo "$*" | tr " " ",")" | grep -E "INSIDE|rror|    at" | grep -v permissions | sed "s/^\[INFO\]  //" | cut -c1-400' _

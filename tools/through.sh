# Which parts of a creature go through which, all through its acts: a horn in its back, a foot through a foot, a tail in a thigh. How deep, over how much skin, when; and where to look (near `@bone:x,y,z`, as viewer/look.sh takes it).
#   tools/through.sh [acts, or creatures (all their acts), with spaces: every act kept in viewer/gone if none]
# Those of an act that has several creatures are asked against each other too (told as `<its first act>+`): a tail in a sleeper's head, a mother's foot in her young one's.
# (No GPU, and nothing worked out again: acts as judge_all.sh last kept them, skins as they were last made. judge/through.js says how it is told. What it finds is kept in film/through/ for tools/worst.sh.)
. "$(dirname "$0")/env.sh"
[ $# = 0 ] && set -- $(ls viewer/gone/*.json | xargs -n1 basename | sed 's/\.json$//' | grep -v '\.')
export -f body; kept=()
for a in "$@"; do if [ -f "viewer/gone/$a.json" ]; then kept+=("$a"); else l=$(ls viewer/gone/${a}_*.json 2>/dev/null | xargs -r -n1 basename | sed 's/\.json$//' | grep -v '\.'); if [ -n "$l" ]; then kept+=($l); else echo "THROUGH $a: not judged: no act of that name, and none of such a creature, is kept in viewer/gone"; fi; fi; done
[ ${#kept[@]} = 0 ] && exit
# (Those of one creature in one run: its skin is made ready once.)
{ printf '%s\n' "${kept[@]}" | sort -u | awk -F_ '{ l[$1] = l[$1] (l[$1] ? "," : "") $0 } END { for (k in l) print "judge/judgethrough.js " l[k] }'; echo "judge/judgetogether.js $(IFS=,; echo "${kept[*]}")"; } | xargs -n 2 -P 4 bash -c 'body 280 "$0" "$H" "$1" | grep -E "THROUGH|FAIL|rror|    at" | grep -vE "permissions|setCamera|viewport3d|menagerie" | sed "s/^.*THROUGH /THROUGH /" | cut -c1-300'

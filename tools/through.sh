# Which parts of a creature go through which, all through its acts: a horn in its back, a foot through a foot, a tail in a thigh. How deep, over how much skin, when; and where to look (near `@bone:x,y,z`, as viewer/look.sh takes it).
#   tools/through.sh [acts, or creatures (all their acts), with spaces: every act kept in viewer/gone if none]
# Those of an act that has several creatures are asked against each other too (told as `<its first act>+`): a tail in a sleeper's head, a mother's foot in her young one's.
# (No GPU, and nothing worked out again: acts as judge_all.sh last kept them, skins as they were last made. judge/through.js says how it is told. What it finds is kept in film/through/ for tools/worst.sh.)
. "$(dirname "$0")/env.sh"
# (Those that stage themselves, creatures/<name>/show.js, are worked out by their own motion.js: judge/stagedthrough.js. What it says to see is taken by tools/staged.sh <act> look.)
staged=$(grep -ohE '\["staged", *"[a-z_0-9]+"' creatures/*/creature.jsonc | grep -oE '[a-z_0-9]+"$' | tr -d '"' | sort -u)
# (The birds of bodies/birds.js: their acts are worked out as they are judged, judge/birdthrough.js; the wings are left out.)
birds=$(grep -lE '"(trip|perch|soar)", *"' creatures/*/creature.jsonc | cut -d/ -f2)
[ $# = 0 ] && set -- $(ls viewer/gone/*.json | xargs -n1 basename | sed 's/\.json$//' | grep -v '\.') $staged $birds
export -f body cpu; kept=(); own=(); fly=()
for a in "$@"; do grep -qx "${a%%_*}" <<< "$birds" && { fly+=("${a%%_*}"); continue; }; l=$(grep -E "^$a(_.*)?$" <<< "$staged"); [ -n "$l" ] && { own+=($l); [ -f "viewer/gone/$a.json" ] || ls viewer/gone/${a}_*.json > /dev/null 2>&1 || continue; }; if [ -f "viewer/gone/$a.json" ]; then kept+=("$a"); else l=$(ls viewer/gone/${a}_*.json 2>/dev/null | xargs -r -n1 basename | sed 's/\.json$//' | grep -v '\.'); if [ -n "$l" ]; then kept+=($l); else echo "THROUGH $a: not judged: no act of that name, and none of such a creature, is kept in viewer/gone"; fi; fi; done
for a in "${own[@]}"; do keptalive $a | grep -E "FAIL|rror" | grep -v permissions; done
[ ${#own[@]} = 0 ] || printf '%s\n' "${own[@]}" | sort -u | xargs -n 1 -P 4 bash -c 'cpu 280 judge/stagedthrough.js "$H" "$0" | grep -E "THROUGH|FAIL|rror|    at" | sed "s/^.*THROUGH /THROUGH /" | cut -c1-420'
[ ${#fly[@]} = 0 ] || printf '%s\n' "${fly[@]}" | sort -u | xargs -n 1 -P 4 bash -c 'cpu 280 judge/birdthrough.js "$H" "$0" | grep -E "THROUGH|FAIL|rror|    at" | sed "s/^.*THROUGH /THROUGH /" | cut -c1-300'
[ ${#kept[@]} = 0 ] && exit
# (Those of one creature in one run: its skin is made ready once.)
{ printf '%s\n' "${kept[@]}" | sort -u | awk -F_ '{ l[$1] = l[$1] (l[$1] ? "," : "") $0 } END { for (k in l) print "judge/judgethrough.js " l[k] }'; echo "judge/judgetogether.js $(IFS=,; echo "${kept[*]}")"; } | xargs -n 2 -P 4 bash -c 'body 280 "$0" "$H" "$1" | grep -E "THROUGH|FAIL|rror|    at" | grep -vE "permissions|setCamera|viewport3d|menagerie" | sed "s/^.*THROUGH /THROUGH /" | cut -c1-300'

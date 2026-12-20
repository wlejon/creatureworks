# Works out creatures' skins for the viewer, at once:  wear_all.sh <creature>...     maps/<creature>_flesh.bin -> viewer/worn/<creature>.{json,bin}
. "$(dirname "$0")/../tools/env.sh"
for a in "$@"; do { L=$(body 500 viewer/wear.js $a $H/maps/${a}_flesh.bin $H/viewer/worn/$a | grep -E "WEAR|rror" | cut -c1-300); echo "$L"; echo "$L" | grep -q "s: done" || echo "$a: FAIL, not made"; } & done; wait

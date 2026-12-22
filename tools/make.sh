# A creature's stages, in order, each stopping the rest if it fails:  tools/make.sh <creature> <stage>...     (all: bones own skin gait)
#   bones    its bones and a coarse skin, for the motion tools         -> maps/<creature>_body.json
#   solid    only what its flesh is made of, for what keeps its ears and paws out of it (`bones` writes it too)  -> maps/<creature>_solid.json
#   own      its own skin as it is sculpted (tools/clay.sh), its muscles' swelling worked out  -> maps/<creature>_flesh.bin
#   skin     that skin with its coat, for the viewer                   -> viewer/worn/<creature>.{json,bin}
#   refit    a fitted skin kept, and what is laid on its body (ears, lids, hooves) as it is made now: its own and those for further off  (bodies/refit.js)
#   skins    as `skin`, and those for further off that it has (<creature>_mid ...), each evened as often as it was: they stay alike
#   gait     every gait of its own (acts/specs.js, or the SPECS of its acts.js) made and judged
. "$(dirname "$0")/env.sh"; a=$1; shift; [ "$1" = all ] && set -- bones own skin gait
fail() { echo "FAIL $a, $1"; exit 1; }
for s in "$@"; do
  echo "-- $a: $s"
  case $s in
    bones) C=$(tail -c 40 maps/${a}_body.json 2>/dev/null | grep -o '"cell":[0-9.]*' | cut -d: -f2)   # (as fine as it was)
      O=$(body 110 bodies/dump.js $H/maps/${a}_body.json $a ${CELL:-${C:-0.05}}| grep -E "DUMP|rror|    at" | cut -c1-300); echo "$O"; case "$O" in *DUMP*) ;; *) fail bones;; esac;;
    solid) O=$(body 110 bodies/dump.js $H/maps/${a}_solid.json $a 0.05 | grep -E "DUMP|rror|    at" | cut -c1-300); case "$O" in *DUMP*) ;; *) echo "$O"; fail solid;; esac;;
    own) O=$(body 400 bodies/own.js $H/maps/${a}_flesh.bin $a ${FINE:-$( [ -f maps/${a}_flesh.bin ] && od -An -tf4 -N4 maps/${a}_flesh.bin | tr -d ' ' || echo 0.008)}| grep -E "FLESH|rror|    at" | grep -vE "setCamera|viewport3d|menagerie" | cut -c1-300); echo "$O"; case "$O" in *written*) ;; *) fail own;; esac;;
    refit) for f in maps/${a}_flesh.bin maps/${a}_*_flesh.bin; do [ -f "$f" ] || continue; case "$f" in *_fitted_*|*_read_*) continue;; esac
      O=$(body 110 bodies/refit.js "$H/$f" $a | grep -E "FLESH|rror" | grep -v setCamera | cut -c1-300); echo "$(basename $f): $O"; case "$O" in *written*) ;; *) fail refit;; esac; done;;
    skins) for f in maps/${a}_flesh.bin maps/${a}_*_flesh.bin; do n=$(basename $f _flesh.bin); [ -f viewer/worn/$n.json ] || continue; E=$(grep -oE '"evens":[0-9]+' viewer/worn/$n.json | cut -d: -f2)
      O=$(body 280 viewer/wear.js $a "$H/$f" "$H/viewer/worn/$n" $E | grep -E "WEAR|rror" | grep -v setCamera | cut -c1-300); echo "$O"; case "$O" in *"s: done"*) ;; *) fail skins;; esac; done;;
    skin) O=$(bash viewer/wear_all.sh $a); echo "$O"; case "$O" in *FAIL*) fail skin;; esac;;
    gait) G=$({ grep -hoE "^    ${a}_[a-z_]+:" acts/specs.js; sed -n '/^export const SPECS/,/^};/p' creatures/$a/acts.js 2>/dev/null | grep -oE "^    ${a}_[a-z_]+:"; } | tr -d ' :'); [ -n "$G" ] || fail "gait: none named ${a}_... in acts/specs.js or the SPECS of creatures/$a/acts.js"
      O=$(cpu 110 judge/go.js $H $G | grep -vE "permissions|^ *$" | cut -c1-260); echo "$O"; case "$O" in *FAIL*|*rror*) fail gait;; esac;;
    *) fail "no stage called $s";;
  esac
done

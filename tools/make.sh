# A creature's stages, in order, each stopping the rest if it fails:  tools/make.sh <creature> <stage>...     stages: bones own skin gait, or bones studies flesh skin gait   (all: the second)
#   own      its own skin as it is sculpted (tools/clay.sh), its muscles' swelling worked out, no pictures  -> maps/<creature>_flesh.bin
#   bones    its bones and a coarse skin, for the motion tools         -> maps/<creature>_body.json
#   studies  its blocked-in body drawn and finished by the image model -> film/<creature>_studies.jpg     LOOK AT IT before going on
#   flesh    its own skin moved to those studies, slack and clenched   -> maps/<creature>_flesh.bin
#   skin     that skin with its coat, for the viewer                   -> viewer/worn/<creature>.{json,bin}
#   gait     every gait of its own in acts/specs.js made and judged
. "$(dirname "$0")/env.sh"; a=$1; shift; [ "$1" = all ] && set -- bones studies flesh skin gait
fail() { echo "FAIL $a, $1"; exit 1; }
for s in "$@"; do
  echo "-- $a: $s"
  case $s in
    bones) O=$(body 110 bodies/dump.js $H/maps/${a}_body.json $a ${CELL:-0.05} | grep -E "DUMP|rror|    at" | cut -c1-300); echo "$O"; case "$O" in *DUMP*) ;; *) fail bones;; esac;;
    studies) bash tools/studies.sh $a || fail studies; for v in side front rear; do for k in $([ -n "$TAUT" ] && echo taut || echo loose active); do [ -s draw/${a}_${k}_$v.png ] || fail "studies: no $k $v"; done; done; echo "film/${a}_studies.jpg";;
    own) O=$(body 110 bodies/own.js $H/maps/${a}_flesh.bin $a ${FINE:-0.008} | grep -E "FLESH|rror|    at" | grep -vE "setCamera|viewport3d|menagerie" | cut -c1-300); echo "$O"; case "$O" in *written*) ;; *) fail own;; esac;;
    flesh) O=$(bash tools/fleshit.sh $a ${FINE:-0.008}); echo "$O"; case "$O" in *FAIL*) fail flesh;; esac;;
    skin) O=$(bash viewer/wear_all.sh $a); echo "$O"; case "$O" in *FAIL*) fail skin;; esac;;
    gait) G=$(grep -oE "^    ${a}_[a-z_]+:" acts/specs.js | tr -d ' :'); [ -n "$G" ] || fail "gait: none in acts/specs.js named ${a}_..."
      O=$(cpu 110 judge/go.js $H $G | grep -vE "permissions|^ *$" | cut -c1-260); echo "$O"; case "$O" in *FAIL*|*rror*) fail gait;; esac;;
    *) fail "no stage called $s";;
  esac
done

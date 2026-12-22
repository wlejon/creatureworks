# A creature's stages, in order, each stopping the rest if it fails:  tools/make.sh <creature> <stage>...     (all: bones own skin gait)
#   bones    its bones and a coarse skin, for the motion tools         -> maps/<creature>_body.json
#   own      its own skin as it is sculpted (tools/clay.sh), its muscles' swelling worked out  -> maps/<creature>_flesh.bin
#   skin     that skin with its coat, for the viewer                   -> viewer/worn/<creature>.{json,bin}
#   gait     every gait of its own in acts/specs.js made and judged
. "$(dirname "$0")/env.sh"; a=$1; shift; [ "$1" = all ] && set -- bones own skin gait
fail() { echo "FAIL $a, $1"; exit 1; }
for s in "$@"; do
  echo "-- $a: $s"
  case $s in
    bones) O=$(body 110 bodies/dump.js $H/maps/${a}_body.json $a ${CELL:-0.05} | grep -E "DUMP|rror|    at" | cut -c1-300); echo "$O"; case "$O" in *DUMP*) ;; *) fail bones;; esac;;
    own) O=$(body 110 bodies/own.js $H/maps/${a}_flesh.bin $a ${FINE:-$( [ -f maps/${a}_flesh.bin ] && od -An -tf4 -N4 maps/${a}_flesh.bin | tr -d ' ' || echo 0.008)}| grep -E "FLESH|rror|    at" | grep -vE "setCamera|viewport3d|menagerie" | cut -c1-300); echo "$O"; case "$O" in *written*) ;; *) fail own;; esac;;
    skin) O=$(bash viewer/wear_all.sh $a); echo "$O"; case "$O" in *FAIL*) fail skin;; esac;;
    gait) G=$(grep -oE "^    ${a}_[a-z_]+:" acts/specs.js | tr -d ' :'); [ -n "$G" ] || fail "gait: none in acts/specs.js named ${a}_..."
      O=$(cpu 110 judge/go.js $H $G | grep -vE "permissions|^ *$" | cut -c1-260); echo "$O"; case "$O" in *FAIL*|*rror*) fail gait;; esac;;
    *) fail "no stage called $s";;
  esac
done

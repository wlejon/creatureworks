# A stretch of an act in one picture, from an eye that stands still (viewer/onion.js):  onion.sh <creature> <act's first word> <from> <to> [how many] [turn] [nearer] [apart]   -> film/onion.jpg
# (TO=<name>: film/<name>.jpg.)
. "$(dirname "$0")/../tools/env.sh"; asked acts "$1" "$2"; TO=${TO:-onion}; D=film/onion_$TO; mkdir -p $D; rm -f $D/onion.rgba film/$TO.jpg
O=$(gpu 110 1280 720 viewer/onion.js "$1" $D "${@:2}" | grep -E "ONION|rror|    at" | grep -v permissions | cut -c1-260); echo "$O"; S=$(echo "$O" | grep -oE "[0-9]+x[0-9]+$")
[ -n "$S" ] && ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s $S -i $D/onion.rgba -frames:v 1 -q:v 2 film/$TO.jpg && echo film/$TO.jpg

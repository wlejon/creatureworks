# Do the shaders still compile? No GPU, no waiting, a second: what every creature is drawn with (lib/look's .bk) and all of viewer/'s, and with names, those creatures' own: skin.bk, and what one drawn its own way gives its scene.   tools/shaders.sh [names with spaces]
# (Run it after any change to a .bk. One of lib/look's that does not compile stops everybody's pictures.)
. "$(dirname "$0")/env.sh"
cpu 60 judge/shaders.js "$H" "$BRO" - | grep -E "SHADER|^    " | sed 's/^\[INFO\]  //'
[ $# = 0 ] || cpu 60 judge/shaders.js "$H" "$BRO" "$(IFS=,; echo "$*")" | grep -E "SHADER|^    " | sed 's/^\[INFO\]  //'

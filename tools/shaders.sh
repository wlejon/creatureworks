# Do the shaders still compile? No GPU, no waiting, a second: what every creature is drawn with (lib/look's .bk) and all of viewer/'s, and with names, those creatures' own: skin.bk, and what one drawn its own way gives its scene.   tools/shaders.sh [names with spaces]
# (Run it after any change to a .bk. One of lib/look's that does not compile stops everybody's pictures.)
. "$(dirname "$0")/env.sh"
cpu 60 judge/shaders.js "$H" "$BRO" - | grep -E "SHADER|^    " | sed 's/^\[INFO\]  //'
# (all: every creature that has any, six at a time and with time enough for a hide that has to be made first; only what is wrong is told, and how many were looked at.)
some() { cpu $1 judge/shaders.js "$H" "$BRO" "$2" | grep -E "SHADER|FAIL|^    " | sed 's/^\[INFO\]  //'; }
if [ "$1" = all ]; then ls creatures/*/skin.bk creatures/*/look.js creatures/*/show.js | cut -d/ -f2 | sort -u > film/turns/shaded; n=0; while read -r six; do o=$(some 400 "$six"); echo "$o" | grep -A3 "FAIL"; n=$((n + $(echo "$six" | tr ',' '\n' | wc -l))); done < <(xargs -n6 < film/turns/shaded | tr ' ' ','); echo "SHADER all: $n creatures looked at"
elif [ $# != 0 ]; then some 120 "$(IFS=,; echo "$*")"; fi

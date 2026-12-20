# Checks every creature's folder (tools/creatures.js), or those named:  tools/creatures.sh [name...]
. "$(dirname "$0")/env.sh"
body 300 tools/creatures.js "$@" | grep -E "CREATURES|rror" | sed "s/.*CREATURES //"

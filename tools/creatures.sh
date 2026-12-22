# Checks every creature's folder (tools/creatures.js), or those named:  tools/creatures.sh [name...]
. "$(dirname "$0")/env.sh"
# (The workshop's app, which is only here for its library, aims a camera as it starts, and with no GPU has none: that one complaint is not of a creature.)
body 300 tools/creatures.js "$@" | grep -E "CREATURES|rror" | grep -v "null (reading 'setCamera')" | sed "s/.*CREATURES //"

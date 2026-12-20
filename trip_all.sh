# Judges the birds' flights from place to place, side by side:  trip_all.sh [<creature>...]
. "$(dirname "$0")/env.sh"
for s in ${@:-pigeon eagle}; do cpu 100 judgetrip.js $s | grep -E "FLY|rror" | cut -c8-420 & done; wait

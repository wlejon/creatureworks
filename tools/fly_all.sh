# Judges every flier:  tools/fly_all.sh [<creature>...]
. "$(dirname "$0")/env.sh"
for s in ${@:-bee dragonfly butterfly}; do cpu 60 judge/judgefly.js $s | grep -E "FLY|rror" | cut -c1-280 & done; wait

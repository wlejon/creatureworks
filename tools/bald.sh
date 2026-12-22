# Where a feathered creature shows its bare skin as it moves (judge/bald.js):  tools/bald.sh <creature, or bird:act> [from s] [to s] [every s]
. "$(dirname "$0")/env.sh"; cpu 115 judge/bald.js "$@" | grep -E "BALD|rror|    at" | cut -c1-260

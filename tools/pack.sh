# Skins made small, for other apps to fetch (bodies/pack.js):  tools/pack.sh <skins, comma between>...     -> film/assets/creatures/     (each argument is a process: six at most, the smallest first in each)
. "$(dirname "$0")/env.sh"
for n in "$@"; do cpu 280 bodies/pack.js $H $n | grep -E "PACK|rror" | cut -c8-420 & done; wait

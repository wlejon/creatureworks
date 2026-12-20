# Where skins go through themselves, and wings through bodies, in several acts (3 at most; each stops itself at 6 GB):  judgeskin.sh <act>...      (OFTEN=<moments a second>)
. "$(dirname "$0")/env.sh"
for c in "$@"; do { cpu 110 judgeskin.js $H $c ${OFTEN:-0.5} | grep -E "COURSE|rror" | cut -c8-200 | sed "s/^ *COURSE/$c:/"; } & while [ $(jobs -r | wc -l) -ge 3 ]; do wait -n; done; done; wait

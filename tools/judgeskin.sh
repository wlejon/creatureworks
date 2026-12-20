# Where skins go through themselves, and wings through bodies, in several acts (3 at most; each stops itself at 6 GB):  tools/judgeskin.sh <act>...      (OFTEN=<moments a second>)
. "$(dirname "$0")/env.sh"
for c in "$@"; do { O=$(cpu 300 judge/judgeskin.js $H $c ${OFTEN:-0.5} | grep -E "COURSE|rror" | cut -c8-200 | sed "s/^ *COURSE//"); echo "${O:-$c: FAIL, out of time: give it fewer moments (OFTEN=0.2)}"; } & while [ $(jobs -r | wc -l) -ge 3 ]; do wait -n; done; done; wait

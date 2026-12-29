# Whether a blow is any good: what is wrong with each one in a track, in words, and a sheet of the worst (action/README.md):  action.sh <track.json> <out.jpg> [which, from 1]
case "$1" in /*|?:*) T=$1;; *) T=$(pwd -W 2>/dev/null || pwd)/$1;; esac; case "$2" in /*|?:*) O=$2;; *) O=$(pwd -W 2>/dev/null || pwd)/$2;; esac
. "$(dirname "$0")/env.sh"; [ -s "$T" ] && [ -n "$2" ] || { echo "action.sh <track.json> <out.jpg> [which]"; exit 1; }; P=${O%.*}
cpu 60 action/read.js "$T" "$P" $3 | grep -E "ACTION|rror|    at" | grep -v permissions | sed 's/.*ACTION //' | cut -c1-260
[ -s "$P.png" ] || { echo "FAIL: no picture"; exit 1; }; ffmpeg -v error -y -i "$P.png" -q:v 2 "$O" < /dev/null && rm -f "$P.png" && echo "$O"

# Pictures drawn by the image model in one load of it, and a sheet of them, 3 across:  tools/pictures.sh <sheet's name> <job>...    -> draw/<job>.png, film/<sheet's name>.jpg
# (Jobs: pictures/zoo.js, pictures/wonders.js, pictures/blooms.js, pictures/blades.js, pictures/moves.js, pictures/jobs.js. Each picture must be newer than this run, or it fails.)
. "$(dirname "$0")/env.sh"; O=$1; shift; t=$(date +%s)
free0 || { echo "FAIL: GPU 0 is in use"; exit 1; }
draw 400 "$@" > film/draw.log; grep -E "rror" film/draw.log | head -3 | cut -c1-200
F=""; for n in "$@"; do [ "$(stat -c %Y draw/$n.png 2>/dev/null || echo 0)" -ge $t ] || { echo "FAIL $n: not drawn"; continue; }; F="$F draw/$n.png"; done
[ -n "$F" ] && bash tools/sheet.sh film/$O.jpg 3 640 $F && echo "film/$O.jpg"

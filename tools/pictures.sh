# Pictures drawn in one go, and a sheet of them, 3 across:  tools/pictures.sh <sheet's name> <job>...    -> draw/<job>.png, film/<sheet's name>.jpg
# (Jobs: pictures/all.js. Who draws them: PICTURES, tools/env.sh. Each picture must be newer than this run, or it fails.)
. "$(dirname "$0")/env.sh"; O=$1; shift; t=$(date +%s)
draw 400 "$@" > film/draw.log; grep -E "rror|FAIL" film/draw.log | head -3 | cut -c1-200
[ "$PICTURES" = brief ] && { echo "the brief: $(head -1 film/draw.log)"; exit 0; }
F=""; for n in "$@"; do [ "$(stat -c %Y draw/$n.png 2>/dev/null || echo 0)" -ge $t ] || { echo "FAIL $n: not drawn"; continue; }; F="$F draw/$n.png"; done
[ -n "$F" ] && bash tools/sheet.sh film/$O.jpg 3 640 $F && echo "film/$O.jpg"

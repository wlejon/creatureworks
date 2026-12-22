# Insects, spiders and birds as they stand made: the whole of each, its head from near by, that from its side, its back:  stood.sh <names with commas> [nearer]     -> film/stood.jpg     (TO=<name>: film/<name>.jpg)
. "$(dirname "$0")/../tools/env.sh"; TO=${TO:-stood}; D=film/stood_$TO; mkdir -p $D; rm -f $D/e_*.png film/$TO.jpg
bare 115 1440 1040 viewer/stood.js "$H" $D "$1" "${2:-1}" | grep -E "STOOD|rror|    at|\.bk" | grep -v permissions | cut -c1-200
N=$(ls $D/e_*.png 2>/dev/null | wc -l); [ "$N" -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }
ffmpeg -v error -y -i $D/e_%02d.png -vf "scale=720:-2:flags=area,tile=${ACROSS:-2}x$(( (N + ${ACROSS:-2} - 1) / ${ACROSS:-2} ))" -frames:v 1 -q:v 2 film/$TO.jpg && echo film/$TO.jpg

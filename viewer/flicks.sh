# What blinks in acts (viewer/flicks.js), the worst place of each shown over three pictures, a row for each act:  flicks.sh <ids with commas, or -> [act's first words, or -] [moments] [turn] [nearer] [only at s]    -> film/flicks.jpg     (TO=<name>: film/<name>.jpg)
. "$(dirname "$0")/../tools/env.sh"; TO=${TO:-flicks}; D=film/$TO; mkdir -p $D; rm -f $D/f_*.ppm film/$TO.jpg
gpu ${S:-115} 960 600 viewer/flicks.js "$1" $D "${2:--}" "${3:-8}" $4 $5 $6 | grep -E "FLICKS|rror" | grep -v permissions | cut -c1-260
N=$(ls $D/f_*.ppm 2>/dev/null | wc -l); [ "$N" -gt 0 ] && ffmpeg -v error -y -i $D/f_%02d.ppm -vf "scale=iw*2:-2:flags=neighbor,tile=$(( N < 3 ? N : 3 ))x$(( (N + 2) / 3 )):padding=6" -frames:v 1 -update 1 -q:v 2 film/$TO.jpg && echo film/$TO.jpg

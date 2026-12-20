# Every creature's face on one sheet (viewer/faces.js finds where it is):  faces.sh <ids with commas, or -> [turn] [nearer] [when: 0..1 through its act] [act's first words]     -> film/faces.jpg; prints which is where, from the top left
# (TO=<name>: film/<name>.jpg; ACROSS=4. Eight or so at a time take under a minute.)
. "$(dirname "$0")/../tools/env.sh"; TO=${TO:-faces}; D=film/faces_$TO; mkdir -p $D; rm -f $D/s_*.png film/$TO.jpg
gpu 115 900 640 viewer/faces.js "$H" $D "${1:--}" "${2:-0.7}" "${3:-1}" "${4:-0.3}" "$5" | grep -E "FACES|rror|    at" | grep -v permissions | cut -c1-200
N=$(ls $D/s_*.png 2>/dev/null | wc -l); A=${ACROSS:-4}; [ "$N" -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }
ffmpeg -v error -y -i $D/s_%02d.png -vf "scale=$(( 2200 / A )):-2,tile=${A}x$(( (N + A - 1) / A ))" -frames:v 1 -q:v 2 film/$TO.jpg && echo film/$TO.jpg

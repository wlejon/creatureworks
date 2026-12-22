# One act's moments side by side, 3 across:  look.sh <creature> <act's first word> <times, comma between> [turn] [nearer] [aim: x,y,z]   -> film/look.jpg
# (TO=<name>: film/<name>.jpg. SHADERS=1: the engine's shaders as they are in its tree now, not as built.)
. "$(dirname "$0")/../tools/env.sh"; asked acts "$1" "$2"; TO=${TO:-look}; O=film/look_$TO; mkdir -p $O; rm -f $O/look_*.png film/$TO.jpg
[ -z "$SHADERS" ] || export BRO_SCENE_SHADER_SOURCE=1
gpu 110 1280 800 viewer/look.js $1 $O "$2" $3 $4 $5 $6 | grep -E "LOOK|rror|    at|\.bk:" | grep -v permissions | cut -c1-300 | head
N=$(ls $O/look_*.png 2>/dev/null | wc -l); C=$(( N < 3 ? N : 3 )); [ $N -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }
cat $O/look_*.png | ffmpeg -v error -y -f image2pipe -c:v png -i - -vf "scale=$(( 2280 / C )):-2,tile=${C}x$(( (N+C-1)/C ))" -frames:v 1 -q:v 2 film/$TO.jpg && echo "film/$TO.jpg"

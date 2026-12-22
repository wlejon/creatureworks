# Several looks on one sheet, each as look.sh takes it, in quotes:  looks.sh "<creature> '<act>' <times> [turn] [nearer] [aim]" "..."      -> film/looks.jpg (TO=<name>: film/<name>.jpg; ACROSS=3)
# (All in one run, so that they wait for the GPU once. Each look's times lie side by side in its place. What could not be pictured is told, and leaves no old picture.)
. "$(dirname "$0")/../tools/env.sh"; TO=${TO:-looks}; O=film/look_$TO; ARGS=(); ACTS=(); n=0
for l in "$@"; do eval "set -- $l"; ACTS+=("$1" "$2"); if [ $n = 0 ]; then ARGS=("$1" "$O" "${@:2}"); else ARGS+=("+" "$@"); fi; n=$((n + 1)); done
[ $n -gt 0 ] || { echo "FAIL: no looks given"; exit 1; }; asked acts "${ACTS[@]}"; mkdir -p $O; rm -f $O/look_*.png film/$TO.jpg
gpu $(( 100 + 12 * n )) 1280 800 viewer/look.js "${ARGS[@]}" | grep -E "FAIL|rror|\.bk:" | grep -v permissions | cut -c1-240
A=${ACROSS:-$(( n < 3 ? n : 3 ))}; W=$(( 2400 / A )); T=$(( W * 5 / 8 )); IN=()
for (( i = 0; i < n; i++ )); do
  k=$(printf %02d $i); [ $n = 1 ] && k=""; F=($O/look_${k:+${k}_}*.png); [ -f "${F[0]}" ] || continue
  # (One size for all: a run of pictures of several sizes starts its sheet again at every change.)
  cat "${F[@]}" | ffmpeg -v error -y -f image2pipe -c:v png -i - -vf "tile=${#F[@]}x1,scale=$W:$T:force_original_aspect_ratio=decrease,pad=$W:$T:(ow-iw)/2:(oh-ih)/2,setsar=1" -frames:v 1 -q:v 2 $O/even_$k.jpg; IN+=($O/even_$k.jpg)
done
N=${#IN[@]}; [ $N -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }
cat "${IN[@]}" | ffmpeg -v error -y -f image2pipe -c:v mjpeg -i - -vf "tile=${A}x$(( (N + A - 1) / A ))" -frames:v 1 -q:v 2 film/$TO.jpg && echo "film/$TO.jpg"
rm -f "${IN[@]}"

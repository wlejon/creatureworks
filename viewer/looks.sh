# Several looks on one sheet, each as look.sh takes it, in quotes:  looks.sh "<creature> '<act>' <times> [turn] [nearer] [aim]" "..."      -> film/looks.jpg (TO=<name>: film/<name>.jpg; ACROSS=3)
# (What could not be pictured is told, and leaves no old picture in its place.)
cd "$(dirname "$0")/.."; TO=${TO:-looks}; rm -f film/$TO.jpg film/${TO}_part*.jpg; i=10; IN=()
for l in "$@"; do eval "set -- $l"; TO=${TO}_part$i timeout 100 bash viewer/look.sh "$@" 2>&1 | grep -E "FAIL|rror" | cut -c1-240; [ -f film/${TO}_part$i.jpg ] && IN+=(film/${TO}_part$i.jpg); i=$((i + 1)); done
N=${#IN[@]}; [ $N -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }
A=${ACROSS:-$(( N < 3 ? N : 3 ))}; W=$(( 2400 / A ))
# (Each brought to one size by itself first: a run of pictures of several sizes starts its sheet again at every change.)
for f in "${IN[@]}"; do ffmpeg -v error -y -i $f -vf "scale=$W:$(( W * 5 / 8 )):force_original_aspect_ratio=decrease,pad=$W:$(( W * 5 / 8 )):(ow-iw)/2:(oh-ih)/2,setsar=1" -q:v 2 ${f%.jpg}_even.jpg; mv ${f%.jpg}_even.jpg $f; done
cat "${IN[@]}" | ffmpeg -v error -y -f image2pipe -c:v mjpeg -i - -vf "tile=${A}x$(( (N + A - 1) / A ))" -frames:v 1 -q:v 2 film/$TO.jpg && echo "film/$TO.jpg"
rm -f "${IN[@]}"

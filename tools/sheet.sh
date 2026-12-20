# One sheet of pictures:  tools/sheet.sh <out.jpg> <columns> <width of each> <picture>...
O=$1; C=$2; W=$3; shift 3; N=$#; A=(); F=""; i=0
for p in "$@"; do A+=(-i "$p"); F+="[$i:v]scale=$W:$((W*3/4)):force_original_aspect_ratio=decrease,setsar=1,pad=$W:$((W*3/4)):0:(oh-ih)/2[a$i];"; i=$((i+1)); done
L=""; for ((k=0;k<N;k++)); do L+="[a$k]"; done
X=""; for ((k=0;k<N;k++)); do X+="$((k%C*W))_$((k/C*W*3/4))|"; done
if [ $N = 1 ]; then ffmpeg -v error -y "${A[@]}" -vf "scale=$W:-2" -q:v 2 "$O"; else ffmpeg -v error -y "${A[@]}" -filter_complex "$F${L}xstack=inputs=$N:layout=${X%|}:fill=gray" -frames:v 1 -q:v 2 "$O"; fi

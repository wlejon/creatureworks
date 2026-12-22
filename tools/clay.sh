# A body's shape in plain clay, six views on one sheet:  tools/clay.sh <creature> [cell] [wings: 1 or 0] [views]   -> film/clay_<creature>.jpg     (TO=<name>: film/<name>.jpg)
. "$(dirname "$0")/env.sh"; TO=${TO:-clay_$1}; O=film/$TO; mkdir -p $O; rm -f $O/clay_*.png film/$TO.jpg; V=${4:-side,quarter,front,rear,top,head}
BRO_VK_DEVICE=1 turn gpu $GPUS timeout 110 "$RUN" --width 1200 --height 800 --grant files "$SHOP/demos/menagerie" "$H/bodies/clay.js" -- "$H/$O" $1 "$2" ${3:-1} $V < /dev/null 2>&1 | grep -E "CLAY|rror|    at" | grep -v permissions | cut -c1-300 | head
I=(); for v in ${V//,/ }; do I+=($O/clay_$v.png); done; N=${#I[@]}; C=$(( N < 3 ? N : 3 ))
cat "${I[@]}" | ffmpeg -v error -y -f image2pipe -c:v png -i - -vf "scale=$(( 2400 / C )):-2,tile=${C}x$(( (N+C-1)/C ))" -frames:v 1 -q:v 2 film/$TO.jpg; echo film/$TO.jpg

# A creature that has a look.js of its own, at rest, from some sides on one sheet:  tools/still.sh <creature> <view[:shown[:part]]>...   -> film/still_<creature>.jpg     (viewer/still.js; W, T: each picture's size, C: how many across, TO: another name)
. "$(dirname "$0")/env.sh"; a=$1; shift; TO=${TO:-still_$a}; O=film/${TO}; rm -f ${O}_[0-9]*.png $O.jpg
bare 400 ${W:-1200} ${T:-800} viewer/still.js $a "$H/$O" "$@" | grep -E "STILL|rror|    at|\.bk" | grep -v permissions | cut -c1-400 | head -20
I=(); for ((i = 0; i < $#; i++)); do I+=(${O}_$i.png); done; N=$#; C=${C:-$(( N < 2 ? 1 : 2 ))}
for i in "${I[@]}"; do [ -f "$i" ] || { echo "FAIL: no picture was made: what is said above is why"; rm -f ${O}_[0-9]*.png; exit 1; }; done
cat "${I[@]}" | ffmpeg -v error -y -f image2pipe -c:v png -i - -vf "tile=${C}x$(( (N + C - 1) / C ))" -frames:v 1 -q:v 2 $O.jpg && rm -f ${O}_[0-9]*.png && echo $O.jpg

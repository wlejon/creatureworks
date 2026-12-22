# Any creature gone round from near by, as it stands made (no act worked out: seconds), and what any spot of those pictures is.
#   tools/near.sh <creature>                               film/near_<creature>.jpg: the whole of it, its head from four sides, its eye open, half shut and shut, its mouth open, its hide, each part of it
#   tools/near.sh <creature> <stop,stop...> [nearer]       just those, larger (their names are on the pictures; edges are marked in tenths)
#   tools/near.sh <creature> <stop> <across> <down> [nearer]     what is there (per cent of that stop's picture): what it is drawn by, each piece under it with where it was made,
#                                                          and film/near_<creature>.jpg taken apart: its colour, how it faces, how rough, how much sky it sees, whether it is lit as a leaf, how often it is drawn, it with no shadows, and without each thing that is drawn there
# TO=<name>: film/<name>.jpg; C: how many across; W, T: each picture's size
. "$(dirname "$0")/env.sh"; a=$1; asked stops "$a" "${2:--}"; TO=${TO:-near_$a}; D=film/$TO; mkdir -p $D; rm -f $D/n_*.png film/$TO.jpg; w=${W:-1200}; t=${T:-880}; older "$a"
if [ $# -ge 4 ]; then set -- spot "$a" "$2" "$3" "$4" "${5:-1}"; C=${C:-3}; else set -- tour "$a" "${2:--}" "${3:-1}"; if [ "$3" = - ]; then C=${C:-5}; else n=$(tr ',' '\n' <<< "$3" | wc -l); C=${C:-$(( n < 3 ? n : 3 ))}; fi; fi
bare 115 $w $t viewer/near.js "$H" $D "$@" | grep -E "NEAR|SPOT|rror|    at|\.bk" | grep -v permissions | cut -c1-600
N=$(ls $D/n_*.png 2>/dev/null | wc -l); [ "$N" -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }
ffmpeg -v error -y -framerate 1 -i $D/n_%02d.png -vf "scale=$(( C > 3 ? 560 : C > 1 ? 800 : 1200 )):-2:flags=area,tile=${C}x$(( (N + C - 1) / C ))" -frames:v 1 -q:v 2 film/$TO.jpg < /dev/null && echo film/$TO.jpg

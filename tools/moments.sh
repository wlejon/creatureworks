# Any moments of a creature's acts, in one run and in seconds: its coat grown once, no act worked out, no place made (acts as viewer/gone keeps them).
#   tools/moments.sh <act:t,t,t> [act:t,t,t]...  [@bone[:[x,y,z,]wide]]          film/moments.jpg     (all of one creature; the whole of it, or that place on it as it stands at rest, or that bone if no place is said, `wide` m of it high; a bird's acts too: eagle_trip)
#   tools/moments.sh <list.json> <name>                                      film/<name>.jpg      (viewer/moments.js says what is in a list)
# TO=<name>: film/<name>.jpg; C: how many across
. "$(dirname "$0")/env.sh"
if [[ $1 == *.json ]]; then L=$1; TO=$2; else
  TO=${TO:-moments}; mkdir -p film/$TO; L=film/$TO/list.json; node=; for m in "$@"; do [[ $m == @* ]] && node=$m; done
  cpu 60 judge/momentlist.js "$H" "$H/$L" "$@" | grep -E "FAIL|rror"; fi
D=film/$TO; mkdir -p $D; rm -f $D/m_*.png film/$TO.jpg
bare 115 960 720 viewer/moments.js "$H" "$H/$D" "$H/$L" | grep -E "MOMENTS|rror|    at|\.bk" | grep -v permissions | cut -c1-300
N=$(ls $D/m_*.png 2>/dev/null | wc -l); [ "$N" -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }; C=${C:-$(( N < 4 ? N : 4 ))}
cat $D/m_*.png | ffmpeg -v error -y -f image2pipe -c:v png -i - -vf "scale=$(( 2400 / C )):-2:flags=area,tile=${C}x$(( (N + C - 1) / C ))" -frames:v 1 -q:v 2 film/$TO.jpg && echo film/$TO.jpg

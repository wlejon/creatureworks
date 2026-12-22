# The same stop of many creatures beside each other, named, on one sheet: which of them is the weakest shows at once.
#   tools/beside.sh <stop> [creatures, with spaces: every worn skin if none]     film/beside_<stop>.jpg (a stop: whole, head, face, eye, nose, mouth, hide, leg0 ...: near.sh)
# C: how many across (6); W, T: each picture's size. One that has no such stop is told and left out.
. "$(dirname "$0")/env.sh"; stop=${1:?which stop: whole, head, face, eye, nose ...}; shift
[ $# = 0 ] && set -- $(ls viewer/worn/*.json | xargs -n1 basename | sed 's/\.json$//' | grep -vE '_|^(shoal|shear|tor|bloom)$')
export stop W=${W:-700} T=${T:-525}; D=film/beside_$stop; mkdir -p "$D"; rm -f "$D"/*.jpg
printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'o=$(C=1 TO=beside_$stop/{} bash tools/near.sh {} $stop 2>&1); [ -f film/beside_$stop/{}.jpg ] || echo "{}: $(grep -v INFO <<< "$o" | tail -1 | cut -c1-120)"'
C=${C:-6}; in=(); say=; n=0
for a in "$@"; do f=$D/$a.jpg; [ -f "$f" ] || continue; in+=(-i "$f"); say="$say[$n]scale=420:315:force_original_aspect_ratio=increase,crop=420:315,drawtext=fontfile='C\:/Windows/Fonts/arial.ttf':text='$a':x=8:y=h-28:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=4[p$n];"; n=$((n + 1)); done
[ $n -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }
[ $n = 1 ] && { cp "${in[1]}" "film/beside_$stop.jpg"; echo "film/beside_$stop.jpg"; exit; }
lay=; all=; for ((k = 0; k < n; k++)); do all="$all[p$k]"; lay="$lay${lay:+|}$((k % C * 420))_$((k / C * 315))"; done
ffmpeg -v error -y "${in[@]}" -filter_complex "$say${all}xstack=inputs=$n:layout=$lay:fill=black" -q:v 2 "film/beside_$stop.jpg" < /dev/null 2>&1 | grep -v Fontconfig; ls "film/beside_$stop.jpg"

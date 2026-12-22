# Checks creatures in the viewer and lays their pictures side by side:  check.sh <creatures, comma between> [shots each]   -> film/view.jpg     (TO=<name>: film/<name>.jpg)
. "$(dirname "$0")/../tools/env.sh"; [ -n "$1" ] || { echo "FAIL: which creatures? (check.sh <creatures, comma between> [shots each])"; exit 1; }; TO=${TO:-view}; D=film/$TO; mkdir -p "$D"; rm -f "$D"/view_*.png "film/$TO.jpg"
gpu 100 1280 720 viewer/check.js "${1%%,*}" "$D" "$1" "${2:-2}" | grep -E "CHECK|VIEW|rror|WARN|    at|hook.bk" | grep -v permissions | cut -c1-330 | head -30
N=$(ls $D/view_*.png 2>/dev/null | wc -l); [ $N -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }
cat $D/view_*.png | ffmpeg -v error -y -f image2pipe -c:v png -i - -vf "scale=960:-2,tile=2x$(( (N+1)/2 ))" -frames:v 1 -q:v 2 film/$TO.jpg && echo film/$TO.jpg

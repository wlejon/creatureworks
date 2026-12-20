# Checks creatures in the viewer and lays their pictures side by side:  check.sh <creatures, comma between> [shots each]   -> film/view.jpg
. "$(dirname "$0")/../tools/env.sh"; mkdir -p film/view; rm -f film/view/view_*.png film/view.jpg
gpu 100 1280 720 viewer/check.js ${1%%,*} film/view $1 ${2:-2} | grep -E "CHECK|VIEW|rror|WARN|    at|hook.bk" | grep -v permissions | cut -c1-330 | head -30
N=$(ls film/view/view_*.png 2>/dev/null | wc -l); [ $N -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }
cat film/view/view_*.png | ffmpeg -v error -y -f image2pipe -c:v png -i - -vf "scale=960:-2,tile=2x$(( (N+1)/2 ))" -frames:v 1 -q:v 2 film/view.jpg && echo film/view.jpg

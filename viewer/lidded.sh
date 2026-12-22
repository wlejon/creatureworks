# An eye of each creature, very near: from before it, from its side, half shut, shut:  lidded.sh <skins with commas> [how many eyes wide a picture is]     -> film/lidded.jpg     (TO=<name>: film/<name>.jpg)
. "$(dirname "$0")/../tools/env.sh"; TO=${TO:-lidded}; D=film/lidded_$TO; mkdir -p $D; rm -f $D/e_*.png film/$TO.jpg
bare 115 720 520 viewer/lidded.js "$H" $D "$1" "${2:-9}" | grep -E "LIDDED|rror|    at|\.bk" | grep -v permissions | cut -c1-200
N=$(ls $D/e_*.png 2>/dev/null | wc -l); [ "$N" -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }
ffmpeg -v error -y -i $D/e_%02d.png -vf "scale=550:-2,tile=4x$(( (N + 3) / 4 ))" -frames:v 1 -q:v 2 film/$TO.jpg && echo film/$TO.jpg

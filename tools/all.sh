# Every creature in the viewer, a picture each, named, twelve to a sheet:  tools/all.sh [creatures, comma between] [how far through its act, 0..1]      -> film/all_1.jpg, film/all_2.jpg ...
. "$(dirname "$0")/env.sh"; O=film/all; mkdir -p $O; rm -f $O/all_*.png $O/sheet_*.png film/all_[0-9]*.jpg; P=4; [ -n "$1" ] && P=1
for (( p = 0; p < P; p++ )); do gpu 115 960 600 viewer/all.js $O $p $P "$1" ${2:-0.4} | grep -E "ALL|rror" | grep -v permissions | cut -c8-200; done
k=0; for f in $O/all_*.png; do n=$(basename $f .png); n=${n#all_*_}; ffmpeg -v error -y -i $f -vf "scale=640:-1,drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':text='$n':x=10:y=8:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.5:boxborderw=5" $O/sheet_$(printf %03d $k).png < /dev/null; k=$((k+1)); done
[ $k -gt 0 ] || { echo "FAIL: no pictures"; exit 1; }
ffmpeg -v error -y -framerate 1 -i $O/sheet_%03d.png -vf "tile=4x3" -q:v 2 film/all_%d.jpg < /dev/null; ls film/all_[0-9]*.jpg

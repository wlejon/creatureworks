# A creature that stages itself (creatures/<name>/show.js); one with several acts is asked for by the act, <name>_<act>, which its stage(scene, { act }) is given:
#   tools/staged.sh <creature> look <sheet> <t[:camera[:part]],...>      stills on one sheet, film/<sheet>.jpg, each with its time and camera on it; 21..25/0.5 is every half second between     (W, T: each picture's size; C: how many across; S: how wide each is on the sheet)
#   tools/staged.sh <creature> film                                     film/<creature>_4k.webm, and film/<creature>.mp4 brought down to 1080 lines     (one at a time: the card is shared)
#   tools/staged.sh <creature> judge [from s] [to s]                      is it borne by what it touches: hangs, topples, glides, sinks, jumps (judge/borne.js)
#   tools/staged.sh <creature> keep                                      one that is alive in its act (motion.js: ALIVE): played once on the card and written down, for the judges to read; they ask for it themselves
. "$(dirname "$0")/env.sh"; a=$1; say() { grep -E "STAGE|FILM|rror|    at|\.bk" | grep -v permissions | cut -c1-400 | head -20; }
case $2 in
  look) O=film/$3; rm -f ${O}_[0-9][0-9].png $O.jpg; bare 115 ${W:-1280} ${T:-720} viewer/film.js $a stills "$H/$O" "$4" | say
    N=$(ls ${O}_[0-9][0-9].png 2>/dev/null | wc -l); [ $N = 0 ] && { echo "FAIL: no picture was made: what is said above is why"; exit 1; }; C=${C:-3}; ffmpeg -v error -y -framerate 1 -i ${O}_%02d.png -vf "scale=${S:-800}:-1,tile=${C}x$(( (N + C - 1) / C ))" -frames:v 1 -q:v 2 $O.jpg < /dev/null && rm -f ${O}_[0-9][0-9].png && echo $O.jpg ;;
  film) bare 580 3840 2160 viewer/film.js $a film "$H/film/${a}_4k.webm" | say
    ffmpeg -v error -y -i film/${a}_4k.webm -vf scale=1920:1080:flags=area -c:v libx264 -preset medium -crf 15 -pix_fmt yuv420p -movflags +faststart film/$a.mp4 < /dev/null && ls -la film/$a.mp4 ;;
  keep) keptalive $a | grep -E "KEPT|rror|    at" | grep -v permissions | cut -c1-300 ;;
  judge) keptalive $a | grep -E "FAIL|rror" | grep -v permissions; cpu 110 judge/borne.js $a ${@:3} | grep -E "BORNE|rror|    at" | cut -c1-300 ;;
  *) echo "FAIL: look, film, judge or keep" ;;
esac

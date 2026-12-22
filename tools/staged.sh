# A creature that stages itself (creatures/<name>/show.js); one with several acts is asked for by the act, <name>_<act>, which its stage(scene, { act }) is given:
#   tools/staged.sh <creature> clay <sheet> <t[:side],...> [bones]        its act in clay on its bare ground, film/<sheet>.jpg: no coat and no place to be made first, for while its motion is worked on. bones (a pattern of names, ^FL) are drawn over it     (viewer/clayact.js)
#   tools/staged.sh <creature> limb <bones> <from s> <to s> [rows]        what those bones do then, in numbers: where, how high, how fast, how bent, how long, how turned; to be read before a cause is guessed at     (judge/limb.js)
#   tools/staged.sh <creature> look <sheet> <t[:camera[:part]],...>      stills on one sheet, film/<sheet>.jpg, each with its time and camera on it; 21..25/0.5 is every half second between     (W, T: each picture's size; C: how many across; S: how wide each is on the sheet)
#                                                                       part: only those (body+web); or -web, all but that; ~light0, ~shadows, without that light or any shadow; =albedo, =normals, =roughness, that alone: one moment so, side by side, tells what a fault is of
#   tools/staged.sh <creature> draft [from s] [to s]                    a small quick film, 720 lines, no sound, film/<creature>_draft.webm: how it moves, before the great one is made
#   tools/staged.sh <creature> film                                  film/<creature>_4k.webm, and film/<creature>.mp4 brought down to 1080 lines, both with its sound     (one at a time: the card is shared)
#   tools/staged.sh <creature> sound                                    its sound made afresh and laid under the films it has
#   tools/staged.sh <creature> judge [from s] [to s]                      is it borne by what it touches: hangs, topples, glides, sinks, jumps (judge/borne.js)
#   tools/staged.sh <creature> keep                                      one that is alive in its act (motion.js: ALIVE): played once on the card and written down, for the judges to read; they ask for it themselves
. "$(dirname "$0")/env.sh"; a=$1; say() { grep -E "STAGE|FILM|CLAY|LIMB|rror|    at|\.bk" | grep -v permissions | cut -c1-400 | head -20; }
# (The pictures <O>_00.png ... laid on one sheet.)
sheet() { N=$(ls ${O}_[0-9][0-9].png 2>/dev/null | wc -l); [ $N = 0 ] && { echo "FAIL: no picture was made: what is said above is why"; exit 1; }; ffmpeg -v error -y -framerate 1 -i ${O}_%02d.png -vf "scale=$2:-1,tile=$1x$(( (N + $1 - 1) / $1 ))" -frames:v 1 -q:v 2 $O.jpg < /dev/null && rm -f ${O}_[0-9][0-9].png && echo $O.jpg; }
# (What it sounds like, made afresh and laid under both its films. One that has no sound says so.)
sounded() { rm -f film/$a.wav; cpu 300 judge/worksound.js $H $a | grep -E "FAIL|rror|quality|made in" | grep -v permissions | cut -c1-300; [ -s film/$a.wav ] || { echo "SILENT: no sound was made for $a"; return; }
  for f in film/$a.mp4 film/${a}_4k.webm; do [ -f $f ] || continue; t=film/turns/${f##*/}; [ ${f##*.} = mp4 ] && c="aac -b:a 256k -movflags +faststart" || c="libopus -b:a 192k"; ffmpeg -v error -y -i $f -i film/$a.wav -map 0:v -map 1:a -c:v copy -c:a $c -shortest $t < /dev/null && mv -f $t $f && echo "$f, with its sound"; done; }
case $2 in
  look) O=film/$3; rm -f ${O}_[0-9][0-9].png $O.jpg; bare 115 ${W:-1280} ${T:-720} viewer/film.js $a stills "$H/$O" "$4" | say; sheet ${C:-3} ${S:-800} ;;
  clay) O=film/$3; rm -f ${O}_[0-9][0-9].png $O.jpg; keptalive $a | grep -E "FAIL|rror" | grep -v permissions; bare 300 ${W:-640} ${T:-440} viewer/clayact.js $a "$H/$O" "$4" "$5" | say; sheet ${C:-5} ${S:-400} ;;
  limb) keptalive $a | grep -E "FAIL|rror" | grep -v permissions; cpu 300 judge/limb.js $a "${@:3}" | grep -E "LIMB|rror|    at" | grep -v permissions | sed 's/^\[INFO\]  LIMB //' ;;
  film) bare 580 3840 2160 viewer/film.js $a film "$H/film/${a}_4k.webm" | say
    ffmpeg -v error -y -i film/${a}_4k.webm -vf scale=1920:1080:flags=area -c:v libx264 -preset medium -crf 15 -pix_fmt yuv420p -movflags +faststart film/$a.mp4 < /dev/null && ls -la film/$a.mp4; sounded ;;
  draft) read f n <<< "$(awk -v a="${3:-0}" -v b="${4:-999}" 'BEGIN { printf "%d %d", a * 60 + 0.5, (b - a) * 60 + 0.5 }')"; bare 300 1280 720 viewer/film.js $a film "$H/film/${a}_draft.webm" $f $n | say; ls -la film/${a}_draft.webm ;;
  sound) sounded ;;
  keep) keptalive $a | grep -E "KEPT|rror|    at" | grep -v permissions | cut -c1-300 ;;
  judge) keptalive $a | grep -E "FAIL|rror" | grep -v permissions; cpu 110 judge/borne.js $a ${@:3} | grep -E "BORNE|rror|    at" | cut -c1-300 ;;
  *) echo "FAIL: clay, limb, look, film, sound, judge or keep" ;;
esac

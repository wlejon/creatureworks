# All that is asked of a creature that stages itself after it is changed, at one go, and what came of it in a few lines, the worst first:
#   tools/round.sh <creature, or one of its acts> [how many of its worst: 8]
#     says       do its shaders compile; is it borne, does it topple, hang, jump (staged.sh judge); what of it goes through what, where what trails from it writhes, where it is bare (worst.sh); where it moves strangely
#                (motion.sh); how loud it is over its place (howloud.sh)
#     film/round_<act>.jpg         sixteen moments of all of it, as it is filmed
#     film/worst_<act>.jpg, film/worst_<act>_moves.jpg, film/round_<act>_motion.jpg
# Each works by itself: what one of them could not do is said, and the rest is done. Of one with several acts, each act.
. "$(dirname "$0")/env.sh"; a=$1; n=${2:-8}; who=${a%%_*}; [ -f "creatures/$who/show.js" ] || { echo "FAIL: $who does not stage itself: tools/worst.sh $who, tools/motion.sh $who <act>"; exit 1; }
bash tools/shaders.sh $who | grep -E "SHADER |FAIL" | sed 's/^.*SHADER/SHADER/' | cut -c1-300 | head -6 > film/round_$a.shaders; [ -s film/round_$a.shaders ] && { cat film/round_$a.shaders; rm -f film/round_$a.shaders; echo "(nothing else was asked: it cannot be drawn)"; exit 1; }; rm -f film/round_$a.shaders
# (Its acts, and what each is called in the viewer: creature.jsonc's shows.)
grep -oE '"[^"]+": *\["staged", *"[a-z_0-9]+"' creatures/$who/creature.jsonc | sed -E 's/^"([^"]+)": *\["staged", *"([a-z_0-9]+)"$/\2|\1/' | sort -t'|' -k1,1 -u | grep -E "^$a(_[a-z0-9]*)?\|" | while IFS='|' read -r act title; do
  echo "── $act: $title"; rm -f film/round_$act.jpg film/round_${act}_motion.jpg
  C=4 S=640 bash tools/staged.sh $act look round_$act all/16 2>&1 | grep -E "FAIL|rror" | cut -c1-240 &
  TO=round_${act}_motion bash tools/motion.sh $who "$title" 2>&1 | grep -E "FAIL|rror|MOTION +[0-9.]+%" | sed -E 's/^.*MOTION +/MOVES  /' | awk '$1 != "MOVES" || $2 + 0 < 40' | head -5 | cut -c1-200 &
  bash tools/howloud.sh $act 2>&1 | grep -E "COURSE|rror" | sed 's/^.*COURSE/HEARD /' | cut -c1-200 &
  [ -f creatures/$who/sounds.js ] || echo "HEARD  it has no sounds of its own"
  bash tools/worst.sh $act $n 2>&1 | grep -E "FAIL|WORST|BALD.*bare at|not judged|NOT JUDGED|rror" | sed -E 's/^\[INFO\] +//' | cut -c1-220 &
  wait; ls film/round_$act.jpg film/round_${act}_motion.jpg film/worst_$act.jpg film/worst_${act}_moves.jpg 2>/dev/null | tr '\n' ' '; echo
done

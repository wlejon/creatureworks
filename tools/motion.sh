# How an act moves over time, on one sheet, and the moments and places where that is strangest (viewer/motion.js, judge/strange.js):  motion.sh <creature> <act's first word> [from s] [to s] [which of those in it: 0]   -> film/motion.jpg
# (Any act that is kept as bones, the gaits, and the acts of those that stage themselves: judge/stagedmotion.js. Five seconds are seen best. "STRANGE" is against what every other creature's kept acts do: film/motion_usual.json, made by judge/usual.js when it is not there.)
# (TO=<name>: film/<name>.jpg. WIDE, TALL: how big, 1920 each.)
. "$(dirname "$0")/env.sh"; asked acts "$1" "$2"; TO=${TO:-motion}; P=film/$TO.motion.png; rm -f $P film/$TO.jpg
[ -s film/motion_usual.json ] || cpu 400 judge/usual.js $H | grep -E "USUAL .*stretches|rror" | cut -c1-200
gpu 115 800 800 viewer/motion.js "$1" "$H/$P" "$2" "$3" "$4" "${5:-0}" ${WIDE:-1920} ${TALL:-1920} | grep -E "MOTION|rror|    at|\.bk:" | grep -v permissions | cut -c1-260 | head -14
[ -s $P ] || { echo "FAIL: no picture"; exit 1; }; ffmpeg -v error -y -i $P -q:v 2 film/$TO.jpg < /dev/null && rm -f $P && echo film/$TO.jpg

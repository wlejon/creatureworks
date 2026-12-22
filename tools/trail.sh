# What comes late behind what moves (viewer/trail.js):  tools/trail.sh <creature> <act's first word> <at (s)> [turn] [nearer] [aim]   -> film/trail_<creature>.jpg: in play, stood still, and how they differ (x4)
. "$(dirname "$0")/env.sh"; D=film/trail_$1; mkdir -p $D; rm -f $D/*.rgba
O=$(gpu 55 1280 800 viewer/trail.js "$1" $D "${@:2}" | grep -E "TRAIL|rror" | cut -c1-260); echo "$O"
S=$(echo "$O" | grep -oE "[0-9]+x[0-9]+$"); R="-f rawvideo -pix_fmt rgba -s $S"
ffmpeg -v error -y $R -i $D/moving.rgba $R -i $D/still.rgba -filter_complex "[0]format=gbrp,split[a][a2];[1]format=gbrp,split[b][b2];[a][b]blend=all_mode=difference,lutrgb=r='min(255,val*4)':g='min(255,val*4)':b='min(255,val*4)'[d];[a2][b2][d]hstack=3,scale=2400:-2" -frames:v 1 -update 1 -q:v 2 film/trail_$1.jpg < /dev/null

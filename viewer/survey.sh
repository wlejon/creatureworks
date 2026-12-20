# Every creature from the same side on one sheet (viewer/survey.js):  survey.sh <ids with commas, or -> [turn] [nearer] [across] [act's first word]     -> film/survey.jpg; prints which is where, from the top left
# (TO=<name>: film/<name>.jpg. Ten or so at a time take under a minute.)
. "$(dirname "$0")/../tools/env.sh"; TO=${TO:-survey}; D=film/survey_$TO; mkdir -p $D; rm -f $D/s_*.png film/$TO.jpg
gpu 115 800 520 viewer/survey.js $D "${2:-1.5}" "${3:-1.2}" "${1:--}" "${5:-Walk}" | grep -E "SURVEY|rror" | grep -v permissions | cut -c1-200
N=$(ls $D/s_*.png 2>/dev/null | wc -l); A=${4:-4}; [ "$N" -gt 0 ] && ffmpeg -v error -y -i $D/s_%02d.png -vf "scale=500:-2,tile=${A}x$(((N + A - 1) / A))" -frames:v 1 -q:v 2 film/$TO.jpg && echo film/$TO.jpg

# The glider's three stretches worked out, judged and joined for the viewer:  tools/cliff.sh [only these]
. "$(dirname "$0")/env.sh"; bash tools/judge_all.sh ${@:-glider_off glider_up glider_round} | sort -s -t: -k1,1 | grep -vE "hardest|comes to|clears|height"
cpu 60 motion/join.js $H glider_cliff glider_off:1 glider_up:0.5 glider_round:0.5 | grep -E "JOIN|rror|   at" | cut -c8-400

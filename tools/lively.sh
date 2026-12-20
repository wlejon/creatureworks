# Every kept act's motion in a line each (judge/lively.js says what each number is), four parts at once:  tools/lively.sh     -> film/lively.txt
. "$(dirname "$0")/env.sh"
for i in 0 1 2 3; do cpu 300 judge/lively.js $H all $i 4 | grep -E "COURSE|rror" | cut -c16- > film/lively$i.txt & done; wait
echo "act                time|  goes  up | spine neck head tail legs | snap still  late | flop fold tight | lifts gains |" > film/lively.txt
cat film/lively[0-3].txt | sort >> film/lively.txt; wc -l < film/lively.txt; echo film/lively.txt

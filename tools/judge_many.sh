# Judges any number of acts, four at a time, and says only what went wrong (all of it: film/judged.txt). For after a change to what they share.  tools/judge_many.sh <act>...     (run it in the background)
cd "$(dirname "$0")/.."; mkdir -p film; : > film/judged.txt
printf '%s\n' "$@" | xargs -P 4 -I{} sh -c 'bash tools/judge_all.sh {} > film/judged_{}.txt 2>&1; cat film/judged_{}.txt >> film/judged.txt; rm film/judged_{}.txt'
echo "passed: $(for a in "$@"; do grep -m1 "^$a:.*ALL PASSED" film/judged.txt; done | wc -l) of $#"; grep -E "FAIL|rror" film/judged.txt | cut -c1-240
for a in "$@"; do grep -q "^$a:.*ALL PASSED" film/judged.txt || echo "not passed: $a"; done

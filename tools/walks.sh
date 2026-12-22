# How level, how even and how well carried a creature goes, stride by stride, against the others: does its trunk rock, its pace surge, do its feet hang?   tools/walks.sh [creatures or acts, with commas]
# (No GPU, nothing worked out again; with nothing named: a line for each creature. LOOK is a question, not a fault. judge/walks.js says how it is told.)
. "$(dirname "$0")/env.sh"
cpu 280 judge/walks.js "$H" "${1:--}" | grep -E "WALKS|rror|    at" | grep -v permissions | sed 's/^.*WALKS //' | cut -c1-600

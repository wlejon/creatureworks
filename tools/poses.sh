# How a creature carries itself: how far each joint of its legs is bent while its foot bears it and as it pushes off, and how its trunk goes through a leap, each against what the others do.   tools/poses.sh [creature, or acts and gaits with commas]
# (No GPU, and nothing worked out again: acts as judge_all.sh last kept them, gaits as make.sh ... gait did. With nothing named: a line for each creature. ODD is a question, not a fault. judge/poses.js says how it is told.)
. "$(dirname "$0")/env.sh"
cpu 280 judge/poses.js "$H" "${1:--}" | grep -E "POSES|rror|    at" | grep -v permissions | sed 's/^.*POSES //' | cut -c1-600

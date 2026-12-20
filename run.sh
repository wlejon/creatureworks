# Runs one of the .js tools that has no .sh of its own, from any shell:  bash run.sh cpu|body <s> <script.js> [args...]     bash run.sh gpu <s> <wide> <high> <script.js> [args...]
#   bash run.sh cpu 100 pushed.js . giant_frights 7.4         (a tool's <home> is `.`)
# (env.sh says what each of them is.)
. "$(dirname "$0")/env.sh"
"$@" | grep -vE "permissions|^ *$" | cut -c1-600

# Runs one of the .js tools that has no .sh of its own, from any shell:  bash run.sh cpu|body <s> <script.js> [args...]     bash run.sh gpu <s> <wide> <high> <script.js> [args...]
#   bash run.sh cpu 100 pushed.js . giant_frights 7.4         (a tool's <home> is `.`)
# (env.sh says what each of them is. The `.` is given to it as this folder's full path: a program started elsewhere would write somewhere else.)
. "$(dirname "$0")/env.sh"
A=(); for a in "$@"; do [ "$a" = . ] && a=$H; A+=("$a"); done
"${A[@]}" | grep -vE "permissions|^ *$" | cut -c1-600

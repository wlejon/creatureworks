# What is wrong with how creatures are made that nothing else reports: pieces inside out, unlit or buried, skin ragged or thinner than its cells, balls taken for one eye.   tools/faults.sh [names with spaces: all of them if none]
# (No GPU; four at once. judge/faults.js says what each fault is.)
. "$(dirname "$0")/env.sh"
[ $# = 0 ] && set -- $( (ls viewer/worn/*.json | xargs -n1 basename | sed 's/\.json$//'; ls creatures/*/look.js | cut -d/ -f2) | sort -u) ant bee spider centipede dragonfly butterfly eagle robin pigeon hummingbird
one() { cpu 110 judge/faults.js "$H" "$1" | grep -E "FAULT|rror|    at" | grep -v permissions | sed 's/^\[INFO\]  //' | cut -c1-1200; }
export -f one cpu; export H BRO RUN SHOP
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one {} > film/faults_{}.txt'
for n in "$@"; do cat film/faults_$n.txt; grep -q "FAULTS $n:" film/faults_$n.txt || echo "FAIL $n: it was not judged"; rm -f film/faults_$n.txt; done

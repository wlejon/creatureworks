# What is wrong with how creatures are made that nothing else reports: pieces inside out, unlit or buried, skin ragged or thinner than its cells, balls taken for one eye, skin that goes with a bone of another part. tools/faults.sh [names with spaces: all of them if none]
# (No GPU; four at once. judge/faults.js says what each fault is.)
. "$(dirname "$0")/env.sh"
[ $# = 0 ] && set -- $( (ls viewer/worn/*.json | xargs -n1 basename | sed 's/\.json$//'; ls creatures/*/look.js | cut -d/ -f2) | sort -u) ant bee spider centipede dragonfly butterfly eagle robin pigeon hummingbird
# (With the workshop's library: what a creature's own parts are, its body.js says, and most of those are made with it.)
one() { body 240 judge/faults.js "$H" "$1" | grep -E "FAULT|rror|    at" | grep -vE "permissions|setCamera|viewport3d|menagerie" | sed 's/^\[INFO\]  //' | cut -c1-1200; }
export -f one body; export H BRO RUN SHOP
# (Each run's own files: two at once over the same creature took each other's away.)
export O=film/faults_$$
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one {} > ${O}_{}.txt'
for n in "$@"; do cat ${O}_$n.txt; grep -q "FAULTS $n:" ${O}_$n.txt || echo "FAIL $n: it was not judged"; rm -f ${O}_$n.txt; done

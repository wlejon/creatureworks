# How the hard parts of creatures are joined, as they stand made: which hang free of the body, which only graze what carries them, and which go through each other, however thin, by how much (judge/plates.js says what each fault is):  tools/plates.sh <creature>...
#   ALL=y tools/plates.sh <creature>     all that are joined, those too that are no fault
. "$(dirname "$0")/env.sh"; [ $# -gt 0 ] || { echo "FAIL: of which creatures?"; exit 1; }
export ALL; one() { local O; O=$(body 280 judge/plates.js "$H" "$1" $ALL | grep -E "PLATES|rror|    at" | grep -vE "permissions|setCamera|menagerie|viewport3d|sceneViewport|at push" | sed 's/.*PLATES //' | cut -c1-600); case "$O" in *"$1: "*) O=$(echo "$O" | grep -v "^\.\.\. ");; *) O="$O
FAIL $1: it was not judged";; esac; echo "== $1
$O"; }
export -f one body; printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'one {}'

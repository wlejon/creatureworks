# Do a creature's plates still cover it as it moves? Of one that stages itself, at moments all through its act: skin seen that they cover at rest (PARTS), their roots seen (ROOTS), plates that stand off their skin (ON END) or go through each other (THROUGH), bare skin while it is to be shut (OPEN).
#   tools/platesmove.sh <creature> [from s] [to s] [every s: 0.25]        TABLE=y: every moment, each part's  skin cm2/roots/on end/through
# (No GPU. judge/platesmove.js says how each is told; tools/plates.sh goes over the plates as they stand made.)
. "$(dirname "$0")/env.sh"; [ $# -gt 0 ] || { echo "FAIL: of which creature?"; exit 1; }
O=$(cpu 290 judge/platesmove.js "$H" "$1" "${2:-0}" "${3:-1e9}" "${4:-0.25}" $TABLE | grep -E "COAT|rror|FAIL|    at" | grep -vE "permissions|setCamera|menagerie|viewport3d|sceneViewport|at push" | sed 's/.*COAT //' | cut -c1-700)
echo "$O" | grep -v '^done$'; case "$O" in *done) ;; *) echo "FAIL $1: it was not judged to its end"; exit 1;; esac

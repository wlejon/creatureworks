# Before a change, and after it: what else did it change?
#   tools/before.sh <creature>                sets its kept acts, its skin and what was found of it aside (film/before/<creature>/); then change it, make it, work its acts out again
#   tools/before.sh <creature> after [6]      what is other now, act by act; what goes through what better or worse; and the moments that differ most, before and after side by side: film/before_<creature>.jpg
. "$(dirname "$0")/env.sh"; a=$1; B=film/before/$a
if [ "$2" != after ]; then
  ls viewer/gone/${a}_*.json >/dev/null 2>&1 || { echo "FAIL: no act of $a is kept in viewer/gone"; exit 1; }
  rm -rf "$B"; mkdir -p $B/viewer/gone $B/viewer/worn $B/film/through $B/maps; for f in viewer/gone/${a}_*.json viewer/gone/${a}_*.bin; do case "$(basename $f)" in *.*.*) ;; *) cp -p "$f" $B/viewer/gone/;; esac; done
  cp -p viewer/worn/$a.json viewer/worn/$a.bin $B/viewer/worn/; cp -p film/through/${a}_*.json $B/film/through/ 2>/dev/null; cp -p maps/${a}_*.json $B/maps/ 2>/dev/null; echo "$(ls $B/viewer/gone/*.json | wc -l) acts of $a, and its skin, are set aside in $B"; exit; fi
D=film/before_$a; mkdir -p $D; rm -f $D/list.json; cpu 100 judge/changed.js "$H" "$a" "${3:-6}" "$H/$D/list.json" | grep -E "CHANGED|rror|    at" | grep -v permissions | sed 's/^.*CHANGED //' | cut -c1-220
[ -f $D/list.json ] && [ "$(cat $D/list.json)" != "[]" ] && C=4 bash tools/moments.sh $D/list.json before_$a

# Opens every act of every creature in the viewer and says which do not open:  checkall.sh [parts, of 0 .. 7]     (some minutes; after a change to a file that many share; one part that is stopped does not hide the others: ask for it again)
. "$(dirname "$0")/../tools/env.sh"
N=8; for p in ${@:-0 1 2 3 4 5 6 7}; do gpu 560 640 360 viewer/checkall.js $p $N | grep -E "ALL|rror|VUID" | grep -v permissions | cut -c1-260; done

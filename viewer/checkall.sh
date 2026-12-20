# Opens every act of every creature in the viewer and says which do not open:  checkall.sh     (some minutes; after a change to a file that many share)
. "$(dirname "$0")/../tools/env.sh"
for p in 0 1 2; do gpu 560 640 360 viewer/checkall.js $p 3 | grep -E "ALL|rror|VUID" | grep -v permissions | cut -c1-260; done

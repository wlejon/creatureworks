# How long creatures take to be made before the first picture of them, and in what (ms), with a number for all they are made of, every hair: the same before and after a change to how they are made, if they are the same:  tools/making.sh <creature, or an act as it is kept>...   (stag twain_wades)
# (Named twice, one is made twice: the second time without what is only done once.)
. "$(dirname "$0")/env.sh"; [ $# -gt 0 ] || { echo "FAIL: which creature?"; exit 1; }
O=$(bare 170 96 64 judge/making.js "$H" "$@" | grep -E "MAKING|rror|    at|\.bk" | grep -v permissions | sed 's/^.*MAKING //' | cut -c1-500); echo "${O:-FAIL: nothing was made}"

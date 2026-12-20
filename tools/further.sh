# A creature made again with a coarser skin, to be drawn from further off, from the pictures its own was made from:
#   tools/further.sh <creature> <name after its own> <cell, m> <times it is evened: 36 x (its own cell / this one)^2>     -> viewer/worn/<creature>_<name>.{json,bin}
#   tools/further.sh horse mid 0.012 16        (TAUT, SLACK, CROOKED: as tools/fleshit.sh takes them, the same as for its own)
. "$(dirname "$0")/env.sh"
AS=_$2 bash tools/fleshit.sh $1 $3 | tee /dev/stderr | grep -q FAIL && exit 1
body 280 viewer/wear.js $1 $H/maps/$1_$2_flesh.bin $H/viewer/worn/$1_$2 $4 | grep -E "WEAR|rror" | cut -c1-300

# A creature made again with a coarser skin, to be drawn from further off:
#   tools/further.sh <creature> <name after its own> <cell, m> <times it is evened: 36 x (its own cell / this one)^2>     -> viewer/worn/<creature>_<name>.{json,bin}
#   tools/further.sh glider mid 0.012 16
. "$(dirname "$0")/env.sh"
O=$(body 110 bodies/own.js $H/maps/$1_$2_flesh.bin $1 $3 | grep -E "FLESH|rror" | grep -v setCamera | cut -c1-300); echo "$O"; case "$O" in *written*) ;; *) echo "FAIL $1: not written"; exit 1;; esac
body 280 viewer/wear.js $1 $H/maps/$1_$2_flesh.bin $H/viewer/worn/$1_$2 $4 | grep -E "WEAR|rror" | cut -c1-300

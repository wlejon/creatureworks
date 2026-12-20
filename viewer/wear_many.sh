# wear_all.sh for any number, three at once (each takes a gigabyte or two):  wear_many.sh <creature>...    (none named: all that have a worn skin)
cd "$(dirname "$0")/.."; L=("$@"); [ $# -gt 0 ] || for f in viewer/worn/*.json; do c=$(basename $f .json); [ -f maps/${c}_flesh.bin ] && L+=($c); done
for ((i = 0; i < ${#L[@]}; i += 3)); do bash viewer/wear_all.sh "${L[@]:i:3}" 2>&1 | grep -E "done|FAIL|rror: "; done

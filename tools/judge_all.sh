# Judges several acts at once (4 at most), each worked out, judged, and kept for the viewer:  tools/judge_all.sh <act>...     (a four-legged one's is drawn as well, film/<act>.png)
# An act is <creature>_<what it does>. One in its creature's own acts.js is judged as the table it is in says; an older one, as its creature says below.
# One not named either way goes on its legs: judge/judgecourse.js.
. "$(dirname "$0")/env.sh"
told() { grep -E "COURSE|rror|    at" | cut -c8-${2:-330} | sed "s/^ *\(COURSE\)\?/$1:/"; }
one() { cpu 240 judge/$1.js $H $2 $H/film/$2.png | told $2; }
# (Whether its skin goes through itself: a body's, and each of its heads', which are bodies of their own and kept by then.)
skins() { local a; for a in $1 scold_${1#*_}_a scold_${1#*_}_b; do [ -f viewer/gone/$a.json ] && bash tools/judgeskin.sh $a | grep -v " held " | cut -c1-200; done; }
other() { cpu ${3:-115} judge/$1.js $H $2 | told $2 900; }
# (The table of its creature's acts.js an act is in. Its creature: the longest _-prefix of its name that has a folder.)
table() { local n=$1; while [[ $n == *_* ]]; do n=${n%_*}; [ -f "$H/creatures/$n/creature.jsonc" ] && break; done
  [ -f "$H/creatures/$n/acts.js" ] && awk -v a="$1" '/^export const /{k=$3} index($0, "    " a ":") == 1 || index($0, "    " a "(") == 1 {print k; exit}' "$H/creatures/$n/acts.js"; }
judge() { local c=$1
  case $(table $c) in
    UPRIGHTS) one judgeupright $c; return;; SWUM) one judgeswim $c; return;; SWUNG) one judgehung $c; return;; REEFS) one judgereach $c; return;;
    DUETS) one judgecourse $c; one judgenecks $c; skins $c; return;;
  esac
  case $c in
    giant_*) one judgeupright $c;;                       # on two legs, with hands
    drifter_*|coil_*) one judgeswim $c;;                 # swims, or slides
    pendle_*) one judgehung $c;;                         # hand over hand, in trees
    reef_*|bloom_*) one judgereach $c;;                  # many-armed; a plant
    twain_*) one judgecourse $c; one judgenecks $c; skins $c;;     # two heads, after their body
    hummingbird_*) other worksips $c;; dragonfly_*) other workmirror $c;; spider_counts) other workbrood $c;; centipede_thinks) other workhundred $c;; hatch_*) other workhatch $c;; bees_*) other workhive $c;; ant_*) other worksail $c;; eagle_snowed) other workrime $c;;
    flock_*) other workflock $c 300;;                    # (a murmuration takes a minute)
    wraith_*) other workwraith $c 400;;                  # (its cloth, a minute or two)
    isle_*) other workisle $c;; smoke_*) other worksmoke $c;; strut_*) other workstrut $c;; wire_*) other workwire $c;; paper_*) other workpaper $c;; cairn_*) other workcairn $c;;
    pips_*) cpu 115 judge/workpips.js $c | told $c 500;;
    ooze_*) body 115 judge/workooze.js $H $c | grep -v setCamera | told $c;;
    scold_*) t=${c%_?}; t=twain_${t#scold_}; one judgecourse $t; one judgenecks $t; skins $t;;   # (its heads have no score of their own: they are judged with their body)
    *) one judgecourse $c;;
  esac
}
for c in "$@"; do judge $c & done; wait

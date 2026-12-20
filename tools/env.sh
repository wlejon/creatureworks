# Where everything is, and how its programs are run. Every .sh begins with it:  . "$(dirname "$0")/env.sh" (from viewer/: ../tools/env.sh)
#   cpu  <s> <script.js> [args...]     no GPU: judges, motion, sound. Four at once, at most.
#   body <s> <script.js> [args...]     no GPU, with the workshop's library mounted: bodies and skins
#   gpu  <s> <wide> <high> <script.js> [args...]       the viewer's own app, on GPU 1: pictures of acts. One at a time.
#   draw <s> <job>...                  pictures drawn from pictures/all.js's jobs into draw/<job>.png, by whoever PICTURES says (below)
# (The first run of a script after it, or anything it imports, is changed is many times slower than the next: it is being compiled. One that was stopped says nothing: run it again.)
# <s>: after how many seconds it is stopped. Run from anywhere; the working directory becomes creatureworks, the folder above this one.
cd "$(dirname "${BASH_SOURCE[0]}")/.." || exit 1
H=$(pwd -W 2>/dev/null || pwd)                                          # this folder, as Windows programs want it
BRO=${BRO:-$H/../bro}; SHOP=${SHOP:-$H/../broworkshop}                  # checked out beside it
RUN=${RUN:-$BRO/build/Release/bro-headless.exe}
[ -x "$RUN" ] || { echo "FAIL: no $RUN (build bro's bro-headless, or set RUN)"; exit 1; }
mkdir -p film draw maps/gait viewer/worn viewer/gone
cpu() { local s=$1 f=$2; shift 2; timeout "$s" "$RUN" --no-gpu --grant files "$BRO/tests/_smoke_app" "$H/$f" -- "$@" < /dev/null 2>&1; }
body() { local s=$1 f=$2; shift 2; timeout "$s" "$RUN" --no-gpu --grant files "$SHOP/demos/menagerie" "$H/$f" -- "$@" < /dev/null 2>&1; }
gpu() { local s=$1 w=$2 h=$3 f=$4; shift 4; BRO_VK_DEVICE=${DEV:-1} timeout "$s" "$RUN" --width "$w" --height "$h" --grant files "$H" "$f" -- "$@" < /dev/null 2>&1; }
free0() { [ "$(nvidia-smi -i 0 --query-gpu=memory.used --format=csv,noheader,nounits)" -lt 2000 ]; }
# Who draws (pictures/ask.js writes what is asked, for any of them):
#   agy    (the default) the agy agent, with its image model; 18 pictures in 5 hours, counted. Each job's <s> is at least 300.
#   brief  nobody here: the brief is written and its path said, for an agent to draw with whatever image model it has, into draw/<job>.png
#   qwen   Qwen-Image 2.1 on this machine (pictures/qwen.js): its weights, and GPU 0 free with 24 GB
PICTURES=${PICTURES:-agy}
draw() { local s=$1 b; shift; case $PICTURES in
  qwen) free0 || { echo "FAIL: GPU 0 is in use"; return 1; }; CUDA_VISIBLE_DEVICES=0 BRO_VK_DEVICE=1 timeout "$s" "$RUN" --grant files "$BRO/tests/_smoke_app" "$H/pictures/qwen.js" -- "$H" "$@" < /dev/null 2>&1 ;;
  agy|brief) b=$(cpu 60 pictures/ask.js "$H" "$PICTURES" "$@" | grep -o "ASK .*" | sed "s/^ASK //"); echo "$b"; case $b in FAIL*|"") return 1 ;; esac
    [ "$PICTURES" = brief ] && return 0
    command -v agy > /dev/null || { echo "FAIL: no agy (set PICTURES=brief, and draw the brief another way)"; return 1; }
    (( s < 300 * $# )) && s=$((300 * $#))
    timeout "$s" agy -p "Read the brief at $b and do all that it asks, then write its manifest." --dangerously-skip-permissions --add-dir "$H" < /dev/null 2>&1 ;;
  *) echo "FAIL: PICTURES=$PICTURES is not agy, brief or qwen"; return 1 ;;
esac; }

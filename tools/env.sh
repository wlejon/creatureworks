# Where everything is, and how its programs are run. Every .sh begins with it:  . "$(dirname "$0")/env.sh" (from viewer/: ../tools/env.sh)
#   cpu  <s> <script.js> [args...]     no GPU: judges, motion, sound. Four at once, at most.
#   body <s> <script.js> [args...]     no GPU, with the workshop's library mounted: bodies and skins
#   gpu  <s> <wide> <high> <script.js> [args...]       the viewer's own app, on GPU 1: pictures of acts. One at a time.
#   draw <s> <job>...                  the image model, on GPU 0 (free: drawing must not share it)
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
draw() { local s=$1; shift; CUDA_VISIBLE_DEVICES=0 BRO_VK_DEVICE=1 timeout "$s" "$RUN" --grant files "$BRO/tests/_smoke_app" "$H/pictures/draw.js" -- "$H" "$@" < /dev/null 2>&1; }

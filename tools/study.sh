# A body's studies, from our own standing body:  tools/study.sh maps <creature>...     -> maps/<creature>_stand_<side,front,rear>_{clay,depth,softer,...}.png
. "$(dirname "$0")/env.sh"; shift
for a in "$@"; do
  BRO_VK_DEVICE=1 timeout 100 "$RUN" --grant files "$SHOP/demos/menagerie" "$H/bodies/studio.js" -- $H/maps $a stand side,front,rear < /dev/null 2>&1 | grep -E 'rror' | cut -c1-300
  for v in side front rear; do ffmpeg -v error -y -i maps/${a}_stand_${v}_depth.png -vf gblur=sigma=9 maps/${a}_stand_${v}_softer.png < /dev/null; done
done

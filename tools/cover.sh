# A covered creature's skins made, near and far, into viewer/worn/:  tools/cover.sh <creature> [0|1]     (bodies/cover.js)
. "$(dirname "$0")/env.sh"
for l in ${2:-0 1}; do cpu 110 bodies/cover.js "$1" "$l" | grep -E "COVER|rror|    at" | grep -v permissions | cut -c1-400; done

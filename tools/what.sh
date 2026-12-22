# Which tool does what: every program here that is run by itself, by its own first lines.   tools/what.sh [words to look for: eye, sound, skin ...]     (all of them, if none)
. "$(dirname "$0")/env.sh"
awk -v w="$(IFS='|'; echo "$*")" -v wide=${WIDE:-230} '
  function told() { if (t != "" && tolower(t) ~ tolower(w)) printf "%s", t; t = "" }
  FNR == 1 { told(); n = 0 }
  FNR > 12 { nextfile }
  /^(#|\/\/)/ { l = $0; sub(/^(#|\/\/) ?/, "", l); if (!n++) t = substr(FILENAME "\t" l, 1, wide) "\n"; else if (n < 9 && l ~ /\.sh |bro-headless/ && !u[FILENAME]++) t = t substr("\t  " l, 1, wide) "\n" }
  END { told() }' $(ls tools/*.sh viewer/*.sh | grep -v tools/env.sh) $(grep -lE "scriptArgs|bro\.app\.argv" judge/*.js motion/*.js sound/*.js bodies/*.js viewer/*.js)

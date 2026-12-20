# Runs one command and says what memory it held, second by second; stops it (that process alone) past MOST GB (12) or LONG seconds (50):
#   tools/heldby.sh <log> <program> <args...>
log=$1; shift; "$@" < /dev/null > "$log" 2>&1 & p=$!; w=$(cat /proc/$p/winpid); t=0; top=0
while kill -0 $p 2>/dev/null && [ $t -lt ${LONG:-50} ]; do
  k=$(tasklist //FI "PID eq $w" //FO CSV //NH 2>/dev/null | grep -oE '"[0-9,.]+ K"' | tr -dc 0-9); [ -n "$k" ] && { echo "$t s: $((k / 1024)) MB"; [ $k -gt $top ] && top=$k; }
  [ ${k:-0} -gt $((${MOST:-12} * 1048576)) ] && { echo "past its limit: stopped"; kill -9 $p; taskkill //F //PID $w > /dev/null 2>&1; break; }
  sleep 1; t=$((t + 1))
done
kill -0 $p 2>/dev/null && { echo "out of time: stopped"; kill -9 $p; taskkill //F //PID $w > /dev/null 2>&1; }
echo "at most $((top / 1024)) MB"

# Where everything is, and how its programs are run. Every .sh begins with it:  . "$(dirname "$0")/env.sh" (from viewer/: ../tools/env.sh)
#   cpu  <s> <script.js> [args...]     no GPU: judges, motion, sound
#   body <s> <script.js> [args...]     no GPU, with the workshop's library mounted: bodies and skins
#   gpu  <s> <wide> <high> <script.js> [args...]       the viewer's own app, on GPU 1: pictures of acts
#   bare <s> <wide> <high> <script.js> [args...]       an empty picture (viewer/bare), on GPU 1: a creature that has a look.js of its own
# They wait their turn, whoever else is at work here: GPUS runs with the GPU (4: the card has room for more, but each keeps some four cores busy, and six fill the processor), and CPUS of the others (4, which give way to whatever else the machine is used for). One that measures what a frame costs (viewer/*cost*.js), or whose picture is over 2000 across (some 5 GB each: six at once have made the driver reset), has the GPU to itself; a great film (viewer/film.js) takes one place, and there is never more than one. Anything else that takes the GPU is begun with
#   turn gpu $GPUS <command...>
# (The first run of a script after it, or anything it imports, is changed is many times slower than the next: it is being compiled. One that was stopped says nothing: run it again.)
# (While nobody else needs the machine: a number in film/turns/cpus is how many without a GPU go at once instead of 4.)
# <s>: after how many seconds it is stopped, its waiting not counted. Run from anywhere; the working directory becomes creatureworks, the folder above this one.
cd "$(dirname "${BASH_SOURCE[0]}")/.." || exit 1
H=$(pwd -W 2>/dev/null || pwd)                                          # this folder, as Windows programs want it
BRO=${BRO:-$H/../bro}; SHOP=${SHOP:-$H/../broworkshop}                  # checked out beside it
RUN=${RUN:-$BRO/build/Release/bro-headless.exe}
[ -x "$RUN" ] || { echo "FAIL: no $RUN (build bro's bro-headless, or set RUN)"; exit 1; }
mkdir -p film/turns/line maps/gait viewer/worn viewer/gone
# turn <what> <how many at once> <command...>: runs it when one of that many places is free, who came first going first; `4!`: when all four are, and it has them all, and nobody goes past it. (A place is a lock on a file, which goes when what holds it ends, however it ends. So is each one's
# ticket in the line, film/turns/line/: one that nobody holds is of a run that was given up. film/turns/log: what ran when, and how long it waited: who fills the machine.)
turn() { perl -MFcntl=:flock -MTime::HiRes=time -e '$^F = 255; my ($what, $n) = splice @ARGV, 0, 2; my $alone = $n =~ s/!$//; my @f; my %h; for my $i (1 .. $n) { open $f[$i], ">>", "film/turns/$what$i" or die "turn: $!"; }
    my $mine = sprintf "film/turns/line/%s.%.4f.%d%s", $what, time, $$, $alone ? "!" : ""; open my $ticket, ">", $mine or die "turn: $!"; flock $ticket, LOCK_EX;
    sub before { my $k = 0; for my $t (sort glob "film/turns/line/$what.*") { last if $t ge $mine; open my $o, "<", $t or next; if (flock $o, LOCK_EX | LOCK_NB) { close $o; unlink $t; } else { $k += $t =~ m/!$/ ? 1000 : 1; } } return $k; }
    my $told = 0; TRY: while (1) { if (!$told && time - ($mine =~ /\.(\d+\.\d+)\.\d+!?$/)[0] > 20) { $told = 1; my $k = before(); printf STDERR "(waiting for a place, %s: %d before it%s)\n", $what, $k % 1000 + int($k / 1000), $k < 1000 ? "" : ", of which " . int($k / 1000) . " to run alone"; } if ($alone) { if (before() < 1) { for my $i (1 .. $n) { $h{$i} ||= flock $f[$i], LOCK_EX | LOCK_NB; } last TRY if $n == grep { $_ } values %h; } } elsif (before() < $n) { for my $i (1 .. $n) { if (flock $f[$i], LOCK_EX | LOCK_NB) { for my $j (1 .. $n) { close $f[$j] if $j != $i; } last TRY; } } } select undef, undef, undef, 0.15 + rand 0.1; }
    close $ticket; unlink $mine; my ($came) = $mine =~ /\.(\d+\.\d+)\.\d+!?$/; if (open my $l, ">>", "film/turns/log") { my @t = localtime; printf $l "%02d:%02d:%02d %s waited %d s: %s\n", @t[2, 1, 0], $what, time - $came, substr(join(" ", @ARGV) =~ s/^.*?--grant files (\S+ )?//sr =~ s/\s+/ /gr, 0, 300); } exec @ARGV or die "turn: $!";' "$@"; }
export GPUS=${GPUS:-4} CPUS=${CPUS:-$(cat film/turns/cpus 2>/dev/null || echo 4)}; places() { case $1 in *cost*) echo "$GPUS!";; *) [ "$2" -gt 2000 ] && echo "$GPUS!" || echo "$GPUS";; esac; }
export -f turn places; export H BRO SHOP RUN
# (A run that did not come to its end says so, past whatever its tool picks out of what it said: ended <how it ended> <after how long it is stopped> <what>.)
ended() { case $1 in 0|1) ;; 124) echo "FAIL $3: stopped, it had not finished in $2 s" >&2;; 126|127) echo "FAIL $3: the engine could not be started ($RUN): is it being built?" >&2;; *) echo "FAIL $3: it broke off ($1)" >&2;; esac; return $1; }
export -f ended
# (What a picture is asked of, looked up before its turn is waited for and before the last picture is thrown away: asked acts <creature> <act> [<creature> <act>]..., asked stops <creature> <stops>. What is not there is told, and that ends the tool.)
asked() { local o; o=$("$RUN" --no-gpu --grant files "$BRO/tests/_smoke_app" "$H/judge/asked.js" -- "$H" "$@" < /dev/null 2>&1 | grep -E "ASKED|rror" | grep -v permissions | sed 's/.*ASKED //' | cut -c1-600); [ -z "$o" ] || { echo "$o"; exit 1; }; }
# (A worn skin is kept as it was made: what has been changed since then is told, or an old one is looked at for the new. One that draws itself, look.js, wears none.  older <creature>)
older() { local w=viewer/worn/$1.json f n=; [ -f "$w" ] && [ ! -f creatures/$1/look.js ] || return 0; for f in creatures/$1/body.js creatures/$1/coat.js; do [ -f "$f" ] && [ "$f" -nt "$w" ] && n="$n $f"; done
  [ -z "$n" ] || echo "OLD: $1's skin was made $(date -r "$w" '+%d %b %H:%M'), before$n was changed: this is how it was then (tools/make.sh $1 own skin, or refit skin where it was fitted; tools/cover.sh for a covered one)"; }
cpu() { local s=$1 f=$2; shift 2; turn cpu "$CPUS" nice -n 10 timeout "$s" "$RUN" --no-gpu --grant files "$BRO/tests/_smoke_app" "$H/$f" -- "$@" < /dev/null 2>&1; ended $? $s "$f"; }
body() { local s=$1 f=$2; shift 2; turn cpu "$CPUS" nice -n 10 timeout "$s" "$RUN" --no-gpu --grant files "$SHOP/demos/menagerie" "$H/$f" -- "$@" < /dev/null 2>&1; ended $? $s "$f"; }
gpu() { local s=$1 w=$2 h=$3 f=$4; shift 4; BRO_VK_DEVICE=${DEV:-1} turn gpu "$(places "$f" "$w")" timeout "$s" "$RUN" --width "$w" --height "$h" --grant files "$H" "$f" -- "$@" < /dev/null 2>&1; ended $? $s "$f"; }
# (One that is alive in its act, its motion.js says so, is played once on the card and written down before any judge asks for it:  keptalive <act>)
keptalive() { grep -q "export const ALIVE" "creatures/${1%%_*}/motion.js" 2>/dev/null || return 0; bare 110 320 180 judge/keepact.js "$1"; }
# (A great film takes one place, not all: the most of its time its encoder works, which is no work of the card's, and one of them beside three small pictures is half of what the card holds. Never two of them; and with others beside it it may take twice as long.)
bare() { local s=$1 w=$2 h=$3 f=$4; shift 4; if [ "$f" = viewer/film.js ] && [ "$2" = film ] && [ "$w" -gt 2000 ]; then s=$((2 * s)); BRO_VK_DEVICE=${DEV:-1} turn film 1 bash -c 'turn gpu "$@"' _ "$GPUS" timeout "$s" "$RUN" --width "$w" --height "$h" --grant files "$H/viewer/bare" "$H/$f" -- "$@" < /dev/null 2>&1; ended $? $s "$f"; return; fi
    BRO_VK_DEVICE=${DEV:-1} turn gpu "$(places "$f" "$w")" timeout "$s" "$RUN" --width "$w" --height "$h" --grant files "$H/viewer/bare" "$H/$f" -- "$@" < /dev/null 2>&1; ended $? $s "$f"; }

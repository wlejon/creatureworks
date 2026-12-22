# Where everything is, and how its programs are run. Every .sh begins with it:  . "$(dirname "$0")/env.sh" (from viewer/: ../tools/env.sh)
#   cpu  <s> <script.js> [args...]     no GPU: judges, motion, sound
#   body <s> <script.js> [args...]     no GPU, with the workshop's library mounted: bodies and skins
#   gpu  <s> <wide> <high> <script.js> [args...]       the viewer's own app, on GPU 1: pictures of acts
#   bare <s> <wide> <high> <script.js> [args...]       an empty picture (viewer/bare), on GPU 1: a creature that has a look.js of its own
# They wait their turn, whoever else is at work here: one GPU run at a time on this machine (several at once have made its driver reset), and CPUS of the others (4; each keeps one to three cores busy, and gives way to whatever else the machine is used for). Anything else that takes the GPU is begun with
#   turn gpu 1 <command...>
# (The first run of a script after it, or anything it imports, is changed is many times slower than the next: it is being compiled. One that was stopped says nothing: run it again.)
# <s>: after how many seconds it is stopped, its waiting not counted. Run from anywhere; the working directory becomes creatureworks, the folder above this one.
cd "$(dirname "${BASH_SOURCE[0]}")/.." || exit 1
H=$(pwd -W 2>/dev/null || pwd)                                          # this folder, as Windows programs want it
BRO=${BRO:-$H/../bro}; SHOP=${SHOP:-$H/../broworkshop}                  # checked out beside it
RUN=${RUN:-$BRO/build/Release/bro-headless.exe}
[ -x "$RUN" ] || { echo "FAIL: no $RUN (build bro's bro-headless, or set RUN)"; exit 1; }
mkdir -p film/turns/line maps/gait viewer/worn viewer/gone
# turn <what> <how many at once> <command...>: runs it when one of that many places is free, who came first going first. (A place is a lock on a file, which goes when what holds it ends, however it ends. So is each one's
# ticket in the line, film/turns/line/: one that nobody holds is of a run that was given up. film/turns/log: what ran when, and how long it waited: who fills the machine.)
turn() { perl -MFcntl=:flock -MTime::HiRes=time -e '$^F = 255; my ($what, $n) = splice @ARGV, 0, 2; my @f; for my $i (1 .. $n) { open $f[$i], ">>", "film/turns/$what$i" or die "turn: $!"; }
    my $mine = sprintf "film/turns/line/%s.%.4f.%d", $what, time, $$; open my $ticket, ">", $mine or die "turn: $!"; flock $ticket, LOCK_EX;
    sub before { my $k = 0; for my $t (sort glob "film/turns/line/$what.*") { last if $t ge $mine; open my $o, "<", $t or next; if (flock $o, LOCK_EX | LOCK_NB) { close $o; unlink $t; } else { $k++; } } return $k; }
    TRY: while (1) { if (before() < $n) { for my $i (1 .. $n) { if (flock $f[$i], LOCK_EX | LOCK_NB) { for my $j (1 .. $n) { close $f[$j] if $j != $i; } last TRY; } } } select undef, undef, undef, 0.15 + rand 0.1; }
    close $ticket; unlink $mine; my ($came) = $mine =~ /\.(\d+\.\d+)\.\d+$/; if (open my $l, ">>", "film/turns/log") { my @t = localtime; printf $l "%02d:%02d:%02d %s waited %d s: %s\n", @t[2, 1, 0], $what, time - $came, substr(join(" ", @ARGV) =~ s/^.*?--grant files (\S+ )?//sr =~ s/\s+/ /gr, 0, 300); } exec @ARGV or die "turn: $!";' "$@"; }
export -f turn; export H BRO SHOP RUN
# (A run that did not come to its end says so, past whatever its tool picks out of what it said: ended <how it ended> <after how long it is stopped> <what>.)
ended() { case $1 in 0|1) ;; 124) echo "FAIL $3: stopped, it had not finished in $2 s" >&2;; 126|127) echo "FAIL $3: the engine could not be started ($RUN): is it being built?" >&2;; *) echo "FAIL $3: it broke off ($1)" >&2;; esac; return $1; }
export -f ended
cpu() { local s=$1 f=$2; shift 2; turn cpu "${CPUS:-4}" nice -n 10 timeout "$s" "$RUN" --no-gpu --grant files "$BRO/tests/_smoke_app" "$H/$f" -- "$@" < /dev/null 2>&1; ended $? $s "$f"; }
body() { local s=$1 f=$2; shift 2; turn cpu "${CPUS:-4}" nice -n 10 timeout "$s" "$RUN" --no-gpu --grant files "$SHOP/demos/menagerie" "$H/$f" -- "$@" < /dev/null 2>&1; ended $? $s "$f"; }
gpu() { local s=$1 w=$2 h=$3 f=$4; shift 4; BRO_VK_DEVICE=${DEV:-1} turn gpu 1 timeout "$s" "$RUN" --width "$w" --height "$h" --grant files "$H" "$f" -- "$@" < /dev/null 2>&1; ended $? $s "$f"; }
bare() { local s=$1 w=$2 h=$3 f=$4; shift 4; BRO_VK_DEVICE=${DEV:-1} turn gpu 1 timeout "$s" "$RUN" --width "$w" --height "$h" --grant files "$H/viewer/bare" "$H/$f" -- "$@" < /dev/null 2>&1; ended $? $s "$f"; }

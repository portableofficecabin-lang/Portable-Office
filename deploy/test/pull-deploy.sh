#!/usr/bin/env bash
# Tests deploy/pull/portable-office-pull-deploy.sh against a throwaway git repository. The deploy command
# is a stand-in that writes down how it was called. No network, no server, no root.
set -Eeuo pipefail
here=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
export REMOTE_URL=$work/origin.git STATE_DIR=$work/state LOCK_FILE=$work/lock DEPLOY_COMMAND=$work/deploy CALLS=$work/calls PAUSE_FILE=$work/paused RUNS_API=file://$work/runs
# A Windows checkout has no flock; there the one-at-a-time check is left to CI.
if ! command -v flock >/dev/null; then mkdir "$work/bin"; printf '#!/usr/bin/env bash\n' > "$work/bin/flock"; chmod +x "$work/bin/flock"; PATH=$work/bin:$PATH; no_flock=1; fi
if command -v cygpath >/dev/null; then RUNS_API=file:///$(cygpath -m "$work")/runs; fi
mkdir "$work/runs"
printf '#!/usr/bin/env bash\necho "call:$*" >> "$CALLS"\nexit "${DEPLOY_RC:-0}"\n' > "$work/deploy"; chmod +x "$work/deploy"; : > "$CALLS"
failures=0
check() { if [ "$2" = "$3" ]; then echo "ok    $1"; else echo "FAIL  $1: expected [$2], got [$3]"; failures=$((failures + 1)); fi; }
run() { bash "$here/pull/portable-office-pull-deploy.sh" >> "$work/log" 2>&1 || true; }
calls() { tr '\n' ' ' < "$CALLS"; }
g() { git -C "$work/clone" -c user.name=test -c user.email=test@example.invalid "$@"; }
commit() { g commit -q --allow-empty -m "$1"; g push -q origin HEAD:main; }
# record <run id> <attempt> <event> <commit> [status] [workflow path]: what GitHub says about the run
record() { printf '{"id":%s,"run_attempt":%s,"path":"%s","head_branch":"main","status":"%s","event":"%s","head_sha":"%s"}' "$1" "$2" "${6:-.github/workflows/deploy-hostinger.yml}" "${5:-in_progress}" "$3" "$4" > "$work/runs/$1"; }
tag() { g push -q origin "${2:-HEAD}:refs/tags/deploy/$1"; }
# An approval as the workflow makes it: the run's record plus its tag.
approve() { local run=${1%%-*} rest=${1#*-}; local event=push; case "$1" in *-rollback) event=workflow_dispatch ;; esac
  record "$run" "${rest%%-*}" "$event" "$(g rev-parse "${2:-HEAD}")"; tag "$@"; }

git init -q --bare "$REMOTE_URL"; git clone -q "$REMOTE_URL" "$work/clone" 2>/dev/null
commit one; approve 100-1
run;                              check "first run acts on no old approval" "" "$(calls)"
run;                              check "nothing new, nothing done" "" "$(calls)"
commit two; run;                  check "a merge alone deploys nothing" "" "$(calls)"
approve 101-1; run;               check "a new approval deploys once" "call: " "$(calls)"
run; run;                         check "and is not repeated" "call: " "$(calls)"
approve 101-2; run;               check "a second attempt of the same run deploys again" "call: call: " "$(calls)"
approve 99-1; run;                check "an older run id is ignored" "call: call: " "$(calls)"
: > "$CALLS"; commit three; approve 1000-1; DEPLOY_RC=1 run; run
                                  check "a failed deploy is not looped; ids sort as numbers" "call: " "$(calls)"
: > "$CALLS"; approve 1001-1; commit four; run
                                  check "an approval main has moved past is skipped" "" "$(calls)"
approve 1002-1; run;              check "the newer commit's approval deploys" "call: " "$(calls)"
: > "$CALLS"; approve 1003-1-rollback HEAD~1; run; run
                                  check "a rollback approval rolls back once" "call:rollback " "$(calls)"
: > "$CALLS"; tag 1005-x; tag other; run
                                  check "malformed tag names are ignored" "" "$(calls)"
approve 1006-1; REMOTE_URL=$work/none run
                                  check "GitHub unreachable: nothing done" "" "$(calls)"
run;                              check "and the approval still counts afterwards" "call: " "$(calls)"
: > "$CALLS"; approve 1007-1; exec 8>"$LOCK_FILE"
if [ -z "${no_flock:-}" ]; then flock -n 8; run; check "a second copy does not run beside the first" "" "$(calls)"; flock -u 8; run; fi
exec 8>&-
: > "$CALLS"; sha=$(g rev-parse HEAD)
tag 1010-1; run;                  check "a tag without GitHub's record waits" "" "$(calls)"
record 1010 1 push "$sha"; run;   check "and deploys once the record can be read" "call: " "$(calls)"
: > "$CALLS"
record 1011 1 push "$sha" waiting; tag 1011-1; run;    check "refused: the production approval is still pending" "" "$(calls)"
record 1012 1 push "$sha" completed; tag 1012-1; run;  check "refused: the run is over" "" "$(calls)"
record 1013 1 push "$sha" in_progress .github/workflows/other.yml; tag 1013-1; run
                                  check "refused: another workflow's run" "" "$(calls)"
record 1014 1 push "$(g rev-parse HEAD~1)"; tag 1014-1; run
                                  check "refused: the run is for another commit" "" "$(calls)"
record 1015 1 push "$sha"; tag 1015-1-rollback; run;   check "refused: a rollback nobody dispatched" "" "$(calls)"
touch "$PAUSE_FILE"; approve 1016-1; run;              check "paused: nothing done" "" "$(calls)"
rm "$PAUSE_FILE"; run;            check "resumed: the approval still in progress deploys" "call: " "$(calls)"
[ "$failures" = 0 ] || { cat "$work/log"; exit 1; }
echo "all pull-deploy tests passed"

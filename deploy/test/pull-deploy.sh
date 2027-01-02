#!/usr/bin/env bash
# Tests deploy/pull/portable-office-pull-deploy.sh. Stand-ins replace GitHub (curl, git) and the deploy
# command, which writes down how it was called. No network, no server, no root.
set -Eeuo pipefail
here=$(cd "$(dirname "$0")/.." && pwd)
WORK=$(mktemp -d); export WORK; trap 'rm -rf "$WORK"' EXIT
export STATE_DIR=$WORK/state DEPLOY_COMMAND=$WORK/deploy PAUSE_FILE=$WORK/paused API=api TOKEN_FILE=$WORK/token CALLS=$WORK/calls
echo secret_token > "$WORK/token"
mkdir "$WORK/bin"; PATH=$WORK/bin:$PATH
stub() { cat > "$1"; chmod +x "$1"; }
stub "$WORK/deploy" <<'S'
#!/usr/bin/env bash
echo "call:$*$(cat)" >> "$CALLS"; exit "${DEPLOY_RC:-0}"   # $(cat): its input must be empty
S
stub "$WORK/bin/curl" <<'S'
#!/usr/bin/env bash
cat > /dev/null   # like curl, read the header, so the sender never meets a closed pipe
echo x >> "$WORK/asked"
[ -z "${DOWN:-}" ] || exit 6
[ -z "${HTTP:-}" ] || { printf '{"message":"%s"}\n%s' "${SAYS:-Nope}" "$HTTP"; exit 0; }
case "$*" in *secret_token*) echo TOKEN-ON-COMMAND-LINE >> "$CALLS" ;; esac
case " $* " in *" -d "*|*" -X "*|*" --data"*) echo WRITE-ATTEMPT >> "$CALLS" ;; esac
case "${!#}" in */jobs) cat "$WORK/jobs" ;; */environments/*) cat "$WORK/env" ;; */check-runs*) cat "$WORK/checks" ;; */commits/main) echo '{"sha":"x"}' ;; *) cat "$WORK/runs" ;; esac
printf '\n200'
S
# A Windows checkout has no flock; there the one-at-a-time check is left to CI.
if ! command -v flock >/dev/null; then no_flock=1; stub "$WORK/bin/flock" <<<'#!/usr/bin/env bash'; fi

failures=0
script() { bash "$here/pull/portable-office-pull-deploy.sh" >> "$WORK/log" 2>&1 || true; }
expect() { local got; got=$(tr '\n' ' ' < "$CALLS"); : > "$CALLS"
  got=${got//$A/A}; got=${got//$B/B}
  if [ "$2" = "$got" ]; then echo "ok    $1"; else echo "FAIL  $1: expected [$2], got [$got]"; failures=$((failures + 1)); fi; }
A=$(printf 'a%.0s' {1..40}); B=$(printf 'b%.0s' {1..40}); : > "$CALLS"
none() { echo '{"workflow_runs":[]}' > "$WORK/runs"; }
# github <run> <attempt> <commit> [event] [title] [status] [branch] [path]: the run in progress, its job started
github() {
  printf '{"workflow_runs":[{"id":%s,"run_attempt":%s,"head_sha":"%s","event":"%s","display_title":"%s","status":"%s","head_branch":"%s","path":"%s"}]}' \
    "$1" "$2" "$3" "${4:-push}" "${5:-Merge}" "${6:-in_progress}" "${7:-main}" "${8:-.github/workflows/deploy-hostinger.yml}" > "$WORK/runs"
  job in_progress 7 "$2"; }
job() { printf '{"jobs":[{"name":"%s","status":"%s","runner_id":%s,"run_attempt":%s,"started_at":"%s"}]}' "${4:-Deploy to Hostinger VPS}" "$1" "$2" "$3" "$(date -u -d "-${5:-1} minutes" +%Y-%m-%dT%H:%M:%SZ)" > "$WORK/jobs"; }

# gate <reviewers json> <admins can bypass> <branch policy json>
gate() { printf '{"protection_rules":[%s],"can_admins_bypass":%s,"deployment_branch_policy":%s}' "$1" "$2" "$3" > "$WORK/env"; }
reviewer='{"type":"required_reviewers","reviewers":[{"type":"User"}]}'; policy='{"custom_branch_policies":true}'
# checks <name:status:conclusion>...
checks() { local c out=; for c; do IFS=: read -r n st co <<<"$c"; out+="${out:+,}{\"name\":\"$n\",\"status\":\"$st\",\"conclusion\":\"$co\",\"app\":{\"slug\":\"github-actions\"}}"; done; echo "{\"check_runs\":[$out]}" > "$WORK/checks"; }
ok3="lint:completed:success typecheck:completed:success build:completed:success"
gate "$reviewer" false "$policy"; checks $ok3 test:completed:success other:completed:failure

github 100 1 "$A"; script; script;       expect "first run: a run already in progress is not acted on" ""
none; script;                            expect "no run, nothing done" ""
github 101 1 "$A"; script; script;       expect "an approved run deploys once" "call:deploy --commit A "
github 101 2 "$A"; script;               expect "a second attempt of the same run deploys" "call:deploy --commit A "
github 99 2 "$A"; script;                expect "so does a re-run of an older run" "call:deploy --commit A "
github 102 1 "$A"; DEPLOY_RC=1 script; script; expect "a failed deploy is not looped" "call:deploy --commit A "
github 103 1 "$B"; script;               expect "the approved commit is passed on, whatever main is" "call:deploy --commit B "
github 104 1 "$B"; job queued null 1; script;  expect "the job has no runner yet (approval pending): waits" ""
job in_progress 7 2; script;             expect "a job of another attempt does not count" ""
job in_progress 7 1 "Other job"; script; expect "another job does not count" ""
job in_progress 7 1; script;             expect "deploys once the job has started" "call:deploy --commit B "
github 105 1 "$B" push Merge waiting; script;   expect "a run waiting for approval: nothing done" ""
github 105 1 "$B" push Merge completed; script; expect "a finished run: nothing done" ""
github 105 1 "$B" push Merge in_progress other; script; expect "another branch: nothing done" ""
github 105 1 "$B" push Merge in_progress main .github/workflows/x.yml; script; expect "another workflow: nothing done" ""
github 105 1 "$B" pull_request; script;  expect "another event: nothing done" ""
github 106 1 "$A" workflow_dispatch "Rollback production"; script; script; expect "a manual rollback rolls back once" "call:rollback "
github 107 1 "$B" push "Rollback production"; script; expect "a commit with that title only deploys" "call:deploy --commit B "
github 108 1 "$B" workflow_dispatch "Deploy Portable Office"; script; expect "a manual deploy deploys" "call:deploy --commit B "
gate "" false "$policy"; github 120 1 "$B"; script; expect "refused: production has no reviewer" ""
gate "$reviewer" false "$policy"; script; expect "and turning the rule on later does not approve that run" ""
gate "$reviewer" true "$policy"; github 121 1 "$B"; script; expect "refused: administrators can bypass the approval" ""
gate "$reviewer" false null; github 122 1 "$B"; script; expect "refused: any branch may deploy" ""
gate "" false "$policy"; github 123 1 "$B" workflow_dispatch "Rollback production"; script; expect "refused: a rollback without a reviewer rule" ""
gate "$reviewer" false "$policy"
checks $ok3 test:in_progress:; github 124 1 "$B"; script; expect "tests still running: waits" ""
checks $ok3; script;                     expect "a missing check: waits" ""
checks $ok3 test:completed:success; script; expect "deploys once all four passed" "call:deploy --commit B "
checks $ok3 test:completed:failure; github 125 1 "$B"; script; checks $ok3 test:completed:success; script; expect "refused: a failed check, also when it is green later" ""
checks $ok3 test:completed:skipped; github 126 1 "$B"; script; expect "refused: a skipped check is no success" ""
github 127 1 "$B" workflow_dispatch "Rollback production"; script; expect "a rollback needs no checks" "call:rollback "
checks $ok3 test:completed:success; github 131 1 "$B"; mv "$WORK/token" "$WORK/t"; script; mv "$WORK/t" "$WORK/token"; expect "no credential: nothing done" ""
github 132 1 "$B"; job in_progress 7 1 "" 14; script; expect "14 minutes after the job's start: still deploys" "call:deploy --commit B "
github 133 1 "$B"; job in_progress 7 1 "" 17; script; expect "refused: too late, the workflow may stop waiting" ""
github 134 1 "$B"; HTTP=401 script;      expect "expired or revoked credential: nothing done" ""
says() { if tail -n 3 "$WORK/log" | grep -q "$2"; then echo "ok    $1"; else echo "FAIL  $1"; failures=$((failures + 1)); fi; }
says "and the log says so" "expired or revoked"
HTTP=500 script;                         expect "GitHub failing: nothing done" ""
HTTP=429 script; : > "$WORK/asked"; script; expect "rate limited: nothing done, and it stops asking" ""
if [ -s "$WORK/asked" ]; then echo "FAIL  it still asked GitHub"; failures=$((failures + 1)); fi
echo 1 > "$STATE_DIR/retry-at"; script;  expect "after the pause the same run deploys" "call:deploy --commit B "
mkdir "$WORK/cache"; echo old > "$WORK/cache/token.json"
github 137 1 "$B"; HTTP=401 GH_APP_CACHE_DIR=$WORK/cache script; expect "revoked token: nothing done" ""
if [ -e "$WORK/cache/token.json" ]; then echo "FAIL  the revoked token stays cached"; failures=$((failures + 1)); else echo "ok    and the cached token is dropped"; fi
HTTP=403 SAYS="This installation has been suspended ghs_abc.def-1" script; expect "suspended App: nothing done" ""
says "and the log gives GitHub's reason" "This installation has been suspended \[hidden\]"
echo 1 > "$STATE_DIR/retry-at"
github 135 1 "$B"
refused() { : > "$WORK/log"; script; expect "$1" ""; says "and the log says so" "$2"; }
printf '#!/bin/sh\necho secret_token\n' > "$WORK/cmd"; chmod 755 "$WORK/cmd"
TOKEN_COMMAND="echo secret_token" refused "a token command without a full path: nothing done" "not root's"
TOKEN_COMMAND="$WORK/cmd" ROOT_UID=$(id -u) refused "a token command this user can change: nothing done" "not root's"
chmod 555 "$WORK/cmd"
TOKEN_COMMAND="$WORK/cmd" ROOT_UID=$(id -u) refused "a folder above it this user can change: nothing done" "not root's"
TOKEN_COMMAND="/bin/echo $WORK/cmd" refused "the same for a file given to the command: nothing done" "not root's"
printf 'secret_token\r\n' > "$WORK/crlf"; printf 'secret\r_token' > "$WORK/cr"; printf 'secret_token\nX-Extra: 1\n' > "$WORK/two"; : > "$WORK/empty"
# Git Bash on Windows drops a CR before the line end by itself, so that case needs a real Linux bash.
files="cr two empty"; cr=$(printf 'x\r\n'); [ "${#cr}" = 1 ] || files="crlf $files"
for f in $files; do TOKEN_FILE=$WORK/$f refused "a token file that is not one plain token ($f): nothing done" "not in a token's format"; done
printf 'ghs_12_ab.c-d_e\n' > "$WORK/dotted"; TOKEN_FILE=$WORK/dotted bash "$here/pull/portable-office-pull-deploy.sh" check >> "$WORK/log" 2>&1 \
  && echo "ok    a token with dots and dashes is accepted" || { echo "FAIL  a token with dots and dashes"; failures=$((failures + 1)); }
# These need a system command that this user cannot change. Not so in a Windows checkout; there CI covers them.
if [ ! -w /bin/echo ] && [ "$(stat -c %u /bin/echo)" = 0 ]; then
  TOKEN_COMMAND="/bin/echo two words" refused "a command that prints no plain token: nothing done" "not in a token's format"
  ln -s /bin/echo "$WORK/link"
  TOKEN_COMMAND="$WORK/link secret_token" refused "a link in a folder this user can change: nothing done" "not root's"
  mkdir "$WORK/cred"; echo k > "$WORK/cred/github-app-key"
  CREDENTIALS_DIRECTORY=$WORK/cred TOKEN_COMMAND="/usr/bin/printenv GH_APP_KEY_FILE" refused "the App key's path reaches the command" "not in a token's format"
  TOKEN_COMMAND="/usr/bin/printenv GH_APP_KEY_FILE" refused "and is not set without the key" "the token command failed"
  TOKEN_COMMAND=/bin/false refused "a failing token command: nothing done" "the token command failed"
  TOKEN_COMMAND="/bin/ls no-such-file" refused "its reason reaches the log" "the token command failed: .*no-such-file"
  TOKEN_COMMAND="/bin/ls /etc/no-such-file" refused "a path that does not exist: refused before the command runs" "not root's"
  TOKEN_COMMAND="/bin/echo secret_token" TOKEN_FILE=/none script; expect "a token from root's command works" "call:deploy --commit B "
else echo "skip  token commands that work (no root-owned commands here)"; script; expect "the same run deploys once the credential is fine" "call:deploy --commit B "; fi
if bash "$here/pull/portable-office-pull-deploy.sh" check >> "$WORK/log" 2>&1; then echo "ok    check: passes"; else echo "FAIL  check"; failures=$((failures + 1)); fi
expect "check deploys nothing" ""
if HTTP=403 bash "$here/pull/portable-office-pull-deploy.sh" check >> "$WORK/log" 2>&1; then echo "FAIL  check passed without permission"; failures=$((failures + 1)); else echo "ok    check: fails without permission"; fi
# The journal filter, on its own: printable, one line, nothing that looks like a secret.
eval "$(sed -n '/^clean() {/,/^}/p' "$here/pull/portable-office-pull-deploy.sh")"
got=$(printf '\n\033[31mrefused ghs_AAA.b-c eyJhbG.x.y github_pat_1 %s end\nsecond line\n' "$(printf 'k%.0s' {1..80})" | clean)
if [ "$got" = " [31mrefused [hidden] [hidden] [hidden] [hidden] end" ]; then echo "ok    messages are cleaned before logging"; else echo "FAIL  clean: [$got]"; failures=$((failures + 1)); fi
if grep -q secret_token "$WORK/log"; then echo "FAIL  the token is in the log"; failures=$((failures + 1)); else echo "ok    the token is never logged"; fi
github 109 1 "$B"; DOWN=1 script; expect "GitHub unreachable: nothing done" ""
echo '<html>' > "$WORK/runs"; script;    expect "an unreadable answer: nothing done" ""
github 109 1 "$B"; touch "$PAUSE_FILE"; script; expect "paused: nothing done" ""
rm "$PAUSE_FILE"; script;                expect "resumed: the run still in progress deploys" "call:deploy --commit B "
if [ -z "${no_flock:-}" ]; then
  github 110 1 "$B"; exec 8>"$STATE_DIR/lock"; flock -n 8; script; expect "a second copy does not run beside the first" ""
  exec 8>&-; script; expect "and the run is not lost" "call:deploy --commit B "
else echo "skip  one at a time (no flock here)"; fi
[ "$failures" = 0 ] || { cat "$WORK/log"; exit 1; }
echo "all pull-deploy tests passed"

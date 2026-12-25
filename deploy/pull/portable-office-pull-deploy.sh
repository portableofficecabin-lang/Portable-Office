#!/usr/bin/env bash
# portable-office-pull-deploy: runs the installed deploy command when GitHub holds a NEW approval.
#
# WHY: the "Deploy Portable Office" workflow used to reach this server over SSH. Since 2026-12-15 most
# GitHub runners hosted on AWS get no answer on port 22, so deploys failed at random. Here the server asks
# GitHub instead, over outbound HTTPS and without a credential. Nothing inbound is needed, and the firewall
# stays as it is.
#
# AN APPROVAL is a tag the workflow creates after the `production` environment gate:
#     deploy/<run id>-<attempt>            deploy the commit the tag points at
#     deploy/<run id>-<attempt>-rollback   re-activate the previous release
# Run ids only grow, so the highest one is the latest approval.
#
# RULES
#   - Each approval is acted on ONCE, also when it fails or the server restarts half-way. Trying again
#     takes a new workflow run, never a loop on the server.
#   - A deploy runs only while its commit is still the head of main, because the deploy command builds
#     main's head. An approval that main has moved past is skipped; the newer merge has its own run.
#   - On its first run it records the approvals that already exist and acts on none of them.
#   - A tag alone is not enough. GitHub's record of that run must say: this repository's deploy workflow,
#     on main, same commit, same attempt, in progress now. The run has one job, and that job waits for the
#     production approval, so it is in progress only after the approval. Pushing a tag cannot fake that.
#   - While PAUSE_FILE exists it does nothing (maintenance window). Approvals given meanwhile time out in
#     the workflow and are then refused, because their run is no longer in progress.
#
# Runs as the `deploy` user from portable-office-pull-deploy.timer and uses the sudo rule that user already
# has. Settings come from the environment only in the tests; the systemd unit sets none.
set -Eeuo pipefail
umask 077

REMOTE_URL=${REMOTE_URL:-https://github.com/portableofficecabin-lang/Portable-Office.git}
RUNS_API=${RUNS_API:-https://api.github.com/repos/portableofficecabin-lang/Portable-Office/actions/runs}
DEPLOY_COMMAND=${DEPLOY_COMMAND:-sudo -n /usr/local/bin/deploy-portable-office}
PAUSE_FILE=${PAUSE_FILE:-/etc/portable-office-pull-deploy.paused}
STATE_DIR=${STATE_DIR:-/var/lib/portable-office-pull-deploy}
LOCK_FILE=${LOCK_FILE:-$STATE_DIR/lock}
STATE=$STATE_DIR/last-approval

log() { printf '%s  %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }

[ ! -e "$PAUSE_FILE" ] || exit 0
mkdir -p "$STATE_DIR"
exec 9>"$LOCK_FILE"
flock -n 9 || exit 0   # the previous run is still deploying

# One request, so main and the approvals are read at the same moment. GIT_TERMINAL_PROMPT=0: never wait
# for a password. A network failure changes nothing; the timer asks again.
if ! refs=$(GIT_TERMINAL_PROMPT=0 timeout 60 git ls-remote "$REMOTE_URL" refs/heads/main 'refs/tags/deploy/*'); then
  log "GitHub could not be read; nothing done"
  exit 0
fi

main=$(awk '$2 == "refs/heads/main" { print $1 }' <<<"$refs")
latest=$(sed -nE 's#^([0-9a-f]{40})[[:space:]]+refs/tags/deploy/([0-9]+)-([0-9]+)(-rollback)?$#\2 \3 \1 \4#p' <<<"$refs" \
  | sort -k1,1n -k2,2n | tail -n 1)

if [ ! -f "$STATE" ]; then
  read -r run attempt _ <<<"${latest:-0 0}"
  echo "$run $attempt" > "$STATE"
  log "first run: approvals up to $run-$attempt are recorded as already handled"
  exit 0
fi
[ -n "$latest" ] || exit 0

read -r run attempt commit action <<<"$latest"
read -r done_run done_attempt < "$STATE"
if [ "$run" -lt "$done_run" ] || { [ "$run" -eq "$done_run" ] && [ "$attempt" -le "$done_attempt" ]; }; then exit 0; fi

handled() { echo "$run $attempt" > "$STATE.new" && mv "$STATE.new" "$STATE"; }

# One API call per NEW tag only (GitHub allows 60 an hour without a credential). No answer: ask again on
# the next tick. An answer that does not match: refuse this approval for good.
if ! record=$(curl -fsS --max-time 30 "$RUNS_API/$run"); then
  log "approval $run-$attempt: GitHub's record of the run could not be read; will ask again"
  exit 0
fi
found=$(node -e '
  let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
    const r = JSON.parse(s);
    console.log([r.id, r.run_attempt, r.path, r.head_branch, r.status, r.event, r.head_sha].join(" "));
  });' <<<"$record" 2>/dev/null) || found="an unreadable record"
events=push; [ "$action" = "-rollback" ] && events=workflow_dispatch
expected="$run $attempt .github/workflows/deploy-hostinger.yml main in_progress"
case "$found" in
  "$expected $events $commit" | "$expected workflow_dispatch $commit") ;;
  *) handled; log "approval $run-$attempt REFUSED: GitHub's record is [$found]"; exit 0 ;;
esac

# Recorded BEFORE acting: a crash half-way must not repeat the deploy by itself.
handled
read -r -a command <<<"$DEPLOY_COMMAND"
if [ "$action" = "-rollback" ]; then
  log "approval $run-$attempt: rollback"
  exec "${command[@]}" rollback
fi
if [ "$commit" != "$main" ]; then
  log "approval $run-$attempt is for ${commit:0:12}, but main is ${main:0:12}; skipped"
  exit 0
fi
log "approval $run-$attempt: deploying ${commit:0:12}"
exec "${command[@]}"

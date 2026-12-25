#!/usr/bin/env bash
# portable-office-pull-deploy: runs the installed deploy command when GitHub shows a NEW approved deploy run.
#
# WHY: the "Deploy Portable Office" workflow used to reach this server over SSH, and since 2026-12-15 many
# runners get no answer on port 22. Here the server asks GitHub instead, over outbound HTTPS and with a
# credential of its own (see README). Nothing inbound is needed, and the firewall stays as it is.
#
# AN APPROVAL is GitHub's own public record of a run of deploy-hostinger.yml on main that is in progress AND
# whose job has been given a runner. That job names the `production` environment, so with a required reviewer
# it gets a runner only after the approval. No tag or branch signals a deploy.
#
# REFUSED, whatever the run says:
#   - every deploy and rollback while `production` has no required reviewer, lets administrators bypass it, or
#     accepts any branch. Without those rules a run in progress is not an approval.
#   - a commit whose lint, typecheck, test and build checks did not all succeed. Checks still running: wait.
#
# RULES
#   - Each run attempt is acted on ONCE, also when the deploy fails or the server restarts half-way. Trying
#     again takes a new run on GitHub, never a loop on the server.
#   - The deploy command is given the approved commit and builds that one, never "the latest main". It refuses
#     a commit that is not part of main or that is older than the live one.
#   - Its first run records a run already in progress and does not act on it.
#   - A run is acted on within 15 minutes of its job's start, or not at all.
#   - While PAUSE_FILE exists it does nothing (maintenance window).
#
# Runs as the `deploy` user from portable-office-pull-deploy.timer and uses the sudo rule that user already
# has. Settings come from the environment only in the tests; the systemd unit sets none.
set -Eeuo pipefail
umask 077

REPO=portableofficecabin-lang/Portable-Office
API=${API:-https://api.github.com/repos/$REPO}
# systemd hands the token over from a root-only file (LoadCredential).
TOKEN_FILE=${TOKEN_FILE:-${CREDENTIALS_DIRECTORY:-/nonexistent}/github-token}
DEPLOY_COMMAND=${DEPLOY_COMMAND:-sudo -n /usr/local/bin/deploy-portable-office}
PAUSE_FILE=${PAUSE_FILE:-/etc/portable-office-pull-deploy.paused}
STATE_DIR=${STATE_DIR:-/var/lib/portable-office-pull-deploy}
HANDLED=$STATE_DIR/handled-runs

log() { printf '%s  %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }
quit() { log "$1; nothing done, will ask again"; exit 0; }
# The token travels through a pipe, never on a command line that `ps` could show.
api() { local path=$1; shift; curl -fsS --max-time 30 -H @<(printf 'Authorization: Bearer %s\n' "$token") "$@" "$API/$path"; }

[ ! -e "$PAUSE_FILE" ] || exit 0
mkdir -p "$STATE_DIR"
exec 9>"$STATE_DIR/lock"
flock -n 9 || exit 0   # the previous run is still deploying
token=$(cat "$TOKEN_FILE" 2>/dev/null) && [ -n "$token" ] || quit "no GitHub credential"

# The workflow's concurrency group allows one run at a time. Prints "<run> <attempt> <commit> <action>".
record=$(api "actions/workflows/deploy-hostinger.yml/runs?branch=main&status=in_progress&per_page=5") || quit "GitHub's run list could not be read"
runs=$(node -e '
  let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
    for (const r of JSON.parse(s).workflow_runs) {
      const manual = r.event === "workflow_dispatch";
      if (r.path !== ".github/workflows/deploy-hostinger.yml" || r.head_branch !== "main" || r.status !== "in_progress") continue;
      if (!manual && r.event !== "push") continue;
      // The workflow sets this title for a manual rollback only. A commit can carry any title, a push never rolls back.
      const action = manual && r.display_title === "Rollback production" ? "rollback" : "deploy";
      console.log(r.id, r.run_attempt, r.head_sha, action);
    }
  });' <<<"$record" 2>/dev/null) || quit "GitHub's run list was not understood"

if [ ! -f "$HANDLED" ]; then
  awk 'NF { print $1 "-" $2 }' <<<"$runs" > "$HANDLED"
  log "first run: ready; a run already in progress is not acted on"
  exit 0
fi

while read -r run attempt commit action; do
  [ -n "$run" ] || break
  ! grep -qxF -- "$run-$attempt" "$HANDLED" || continue

  name=$run-$attempt
  refuse() { echo "$name" >> "$HANDLED"; log "run $name REFUSED: $1"; }
  # Has the gated job really started? Not yet is no refusal: ask again.
  record=$(api "actions/runs/$run/jobs") || quit "run $name: its jobs could not be read"
  age=$(node -e '
    let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
      const job = JSON.parse(s).jobs.find((j) => j.name === "Deploy to Hostinger VPS" && j.status === "in_progress"
        && j.runner_id > 0 && String(j.run_attempt) === process.argv[1]);
      console.log(job ? Math.floor((Date.now() - Date.parse(job.started_at)) / 60000) : "none");
    });' "$attempt" <<<"$record" 2>/dev/null) || quit "run $name: its jobs were not understood"
  [[ "$age" =~ ^-?[0-9]+$ ]] || quit "run $name: the approved job has not started"
  # The workflow waits 57 minutes: these 15, the 40 of the systemd unit and a margin. Starting later could
  # still be building when the workflow calls the deploy failed.
  [ "$age" -le 15 ] || { refuse "its job started $age minutes ago; start a new run"; continue; }

  record=$(api "environments/production") || quit "run $name: the production rules could not be read"
  gate=$(node -e '
    let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
      const e = JSON.parse(s);
      const reviewer = e.protection_rules.some((r) => r.type === "required_reviewers" && r.reviewers.length > 0);
      console.log(reviewer && e.can_admins_bypass === false && e.deployment_branch_policy ? "set" : "missing");
    });' <<<"$record" 2>/dev/null) || quit "run $name: the production rules were not understood"
  [ "$gate" = set ] || { refuse "production needs a required reviewer, no administrator bypass and a branch rule"; continue; }

  if [ "$action" = deploy ]; then
    record=$(api "commits/$commit/check-runs?per_page=100") || quit "run $name: the checks could not be read"
    # The endpoint returns the latest result of each check.
    checks=$(node -e '
      let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
        const runs = JSON.parse(s).check_runs.filter((c) => c.app.slug === "github-actions");
        const state = ["lint", "typecheck", "test", "build"].map((name) => {
          const own = runs.filter((c) => c.name === name);
          if (own.some((c) => c.status === "completed" && c.conclusion !== "success")) return "failed";
          return own.length > 0 && own.every((c) => c.status === "completed") ? "passed" : "waiting";
        });
        console.log(state.includes("failed") ? "failed" : state.includes("waiting") ? "waiting" : "passed");
      });' <<<"$record" 2>/dev/null) || quit "run $name: the checks were not understood"
    case "$checks" in
      passed) ;;
      failed) refuse "lint, typecheck, test and build did not all succeed for ${commit:0:12}"; continue ;;
      *) quit "run $name: waiting for the checks of ${commit:0:12}" ;;
    esac
  fi
  arguments=(rollback)
  [ "$action" = rollback ] || arguments=(deploy --commit "$commit")

  # Recorded BEFORE acting: a crash half-way must not repeat the deploy by itself.
  echo "$name" >> "$HANDLED"
  log "run $name: ${arguments[*]}"
  read -r -a command <<<"$DEPLOY_COMMAND"
  # </dev/null: the deploy must not read this loop's list of runs. 9>&-: a process manager it starts must not
  # keep this script's lock.
  rc=0; "${command[@]}" "${arguments[@]}" </dev/null 9>&- || rc=$?
  log "run $name: finished with exit code $rc"
  exit "$rc"
done <<<"$runs"

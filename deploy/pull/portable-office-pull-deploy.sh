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
#   - Any failure to read GitHub (expired or revoked credential, rate limit, network) means no new deploy. The
#     running site is never touched by it. After a rate limit it waits 5 minutes before asking again.
#   - While PAUSE_FILE exists it does nothing (maintenance window).
#
# `portable-office-pull-deploy check` only tests the credential and deploys nothing.
#
# Runs as the `deploy` user from portable-office-pull-deploy.timer and uses the sudo rule that user already
# has. Settings come from the environment only in the tests; the systemd unit sets none.
set -Eeuo pipefail
umask 077

REPO=portableofficecabin-lang/Portable-Office
API=${API:-https://api.github.com/repos/$REPO}
# Where the read-only token comes from: a command that prints a short-lived one (GitHub App, the normal way) or,
# without a command, a file. systemd hands over the App's key or the file (LoadCredential).
TOKEN_COMMAND=${TOKEN_COMMAND:-}
TOKEN_FILE=${TOKEN_FILE:-${CREDENTIALS_DIRECTORY:-/nonexistent}/github-token}
ROOT_UID=${ROOT_UID:-0}
# The App's key as systemd hands it over; gh-app-credential.mjs reads this variable.
if [ -z "${GH_APP_KEY_FILE:-}" ] && [ -f "${CREDENTIALS_DIRECTORY:-/nonexistent}/github-app-key" ]; then
  export GH_APP_KEY_FILE=$CREDENTIALS_DIRECTORY/github-app-key
fi
DEPLOY_COMMAND=${DEPLOY_COMMAND:-sudo -n /usr/local/bin/deploy-portable-office}
PAUSE_FILE=${PAUSE_FILE:-/etc/portable-office-pull-deploy.paused}
STATE_DIR=${STATE_DIR:-/var/lib/portable-office-pull-deploy}
HANDLED=$STATE_DIR/handled-runs
RETRY_AT=$STATE_DIR/retry-at

log() { printf '%s  %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }
quit() { log "$1; nothing done, will ask again"; exit 0; }
# One short line of somebody else's message, safe for the journal: printable, and nothing that looks like a secret.
clean() {
  LC_ALL=C tr -c '[:print:]\n' ' ' | sed -E 's/(gh[a-z]_|github_pat_|eyJ)[A-Za-z0-9._-]*/[hidden]/g; s/-----.*/[hidden]/; s/[A-Za-z0-9+\/=_-]{60,}/[hidden]/g' \
    | awk 'NF && !seen { print substr($0, 1, 200); seen = 1 }'
}
# Reads one GitHub address. Prints the answer, or says on stderr (the journal) why there is none.
# The token travels through a pipe: never on a command line that `ps` could show, never in the log.
api() {
  local answer http why said
  answer=$(printf 'Authorization: Bearer %s\n' "$token" | curl -sS --max-time 30 -w '\n%{http_code}' -H @- "$API/$1") || answer=$'\n000'
  http=${answer##*$'\n'}
  case "$http" in
    200) printf '%s\n' "${answer%$'\n'*}"; return 0 ;;
    401) why="the credential is expired or revoked; replace it (deploy/pull/README.md)"
      # A revoked token must not stay in use until it expires: the next run asks for a new one.
      [ -z "${GH_APP_CACHE_DIR:-}" ] || rm -f -- "$GH_APP_CACHE_DIR/token.json" ;;
    403 | 429) why="rate limit, or the credential lacks a permission; next try in 5 minutes"
      echo "$(($(date +%s) + 300))" > "$RETRY_AT" ;;
    000) why="no connection" ;;
    *) why="unexpected answer" ;;
  esac
  said=$(sed -nE 's/.*"message": *"([^"]*)".*/\1/p' <<<"${answer%$'\n'*}" | clean)
  log "GitHub answered $http for ${1%%\?*}: $why${said:+ (GitHub says: $said)}" >&2
  return 1
}
# True if the path and every folder above it belong to root and this user cannot change them, for the path as
# written and for the real file behind any links.
only_roots() {
  local path
  for path in "$1" "$(readlink -f -- "$1")"; do
    [ -e "$path" ] || return 1
    while :; do
      [ ! -w "$path" ] && [ "$(stat -c %u -- "$path")" = "$ROOT_UID" ] || return 1
      [ "$path" != / ] || break
      path=$(dirname -- "$path")
    done
  done
}
# Sets token, or problem. Checked on every run, because ownership can change long after the installation.
read_token() {
  local command word errors rc=0
  token=""; problem="none found"
  if [ -n "$TOKEN_COMMAND" ]; then
    read -r -a command <<<"$TOKEN_COMMAND"
    problem="the token command or a folder above it is not root's"
    [[ "${command[0]}" = /* ]] || return 1
    for word in "${command[@]}"; do [[ "$word" != /* ]] || only_roots "$word" || return 1; done
    errors=$(mktemp)
    token=$(timeout 60 "${command[@]}" 2>"$errors" </dev/null) || rc=$?
    problem="the token command failed: $(clean < "$errors")"
    [ "$rc" != 124 ] || problem="the token command gave no answer within 60 s"
    rm -f -- "$errors"
    [ "$rc" = 0 ] || { token=""; return 1; }
  else
    token=$(cat "$TOKEN_FILE" 2>/dev/null) || { token=""; return 1; }
  fi
  # curl sends every line it is given as a header, so nothing but one plain token may pass. Dots and dashes are
  # allowed because GitHub App tokens can contain them.
  [[ "$token" =~ ^[A-Za-z0-9._-]+$ ]] || { token=""; problem="not in a token's format"; return 1; }
}

if [ "${1:-}" = check ]; then
  RETRY_AT=/dev/null
  read_token || { log "no GitHub credential ($problem)"; exit 1; }
  main=$(api commits/main | node -e 'let s="";process.stdin.on("data",(d)=>(s+=d)).on("end",()=>console.log(JSON.parse(s).sha))' 2>/dev/null) || { log "main could not be read"; exit 1; }
  run=$(api "actions/workflows/deploy-hostinger.yml/runs?per_page=1" | node -e 'let s="";process.stdin.on("data",(d)=>(s+=d)).on("end",()=>console.log(JSON.parse(s).workflow_runs[0].id))' 2>/dev/null) || { log "the deploy runs could not be read"; exit 1; }
  for path in "actions/runs/$run/jobs" environments/production "commits/$main/check-runs"; do api "$path" > /dev/null || exit 1; done
  log "OK: everything a deploy needs can be read"
  exit 0
fi

[ ! -e "$PAUSE_FILE" ] || exit 0
mkdir -p "$STATE_DIR"
exec 9>"$STATE_DIR/lock"
flock -n 9 || exit 0   # the previous run is still deploying
[ "$(date +%s)" -ge "$(cat "$RETRY_AT" 2>/dev/null || echo 0)" ] || exit 0
read_token || quit "no GitHub credential ($problem)"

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

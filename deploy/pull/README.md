# Pull deploy: the server asks GitHub, instead of GitHub reaching the server

Status: PROPOSAL. Nothing here is installed, and the workflow still deploys over SSH.

## Problem

The workflow opens an SSH connection from a GitHub runner to the server only to start one command; the
server then builds main by itself. When the runner gets no answer on port 22, nothing deploys. The cause of
the missing answers is not confirmed. This design removes the inbound connection. It does not explain the block.

## How it works

1. The workflow waits for the `production` approval, as today.
2. It creates the tag `deploy/<run id>-<attempt>` on the approved commit (`-rollback` for a rollback).
3. Once a minute the server reads main and those tags over outbound HTTPS, without a credential.
4. For a new tag it asks GitHub's API about that run. It continues only if the run is this repository's
   deploy workflow, on main, for that commit and attempt, and in progress.
5. It runs the installed deploy command through the existing sudo rule.
6. The workflow waits for `/api/build-info` to name the commit, then runs the same page checks as today.

## Security

- No inbound port, allowlist or firewall change. The server holds no GitHub credential.
- Someone who can push tags cannot start a deploy with a tag alone (step 4). The approval is only as strong
  as the `production` environment: it needs a required reviewer and "main only" to be a real gate.
- The workflow job needs `contents: write` to create the tag.
- After it has proved itself, the SSH key can be removed from GitHub (owner step).

## Before it can be used

- The release-based deploy is active, and the owner has approved this change by PR number.
- On the server, as `deploy`: `git ls-remote https://github.com/portableofficecabin-lang/Portable-Office.git
  refs/heads/main` prints a commit, and `node`, `curl` and `flock` are found.

## Install (root, once)

```bash
install -m 755 portable-office-pull-deploy.sh /usr/local/bin/portable-office-pull-deploy
install -m 644 portable-office-pull-deploy.service portable-office-pull-deploy.timer /etc/systemd/system/
touch /etc/portable-office-pull-deploy.paused          # installed, but paused
systemctl daemon-reload && systemctl enable --now portable-office-pull-deploy.timer
```

Then merge the workflow change, and remove the pause file while no run is waiting. The first run only records
the approvals that already exist.

## Check

- `systemctl list-timers portable-office-pull-deploy.timer` shows the next run.
- `journalctl -u portable-office-pull-deploy` shows each approval and what was done with it.
- The first approved run ends green, and `/api/build-info` names its commit.

## Pause and roll back

- Pause: `touch /etc/portable-office-pull-deploy.paused`. Resume: remove that file.
- Remove: `systemctl disable --now portable-office-pull-deploy.timer`, then revert the workflow change. Deploys
  go over SSH again, as long as the key is still in GitHub. The site itself is not touched by either step.

## Limits

- A failed build on the server shows in the workflow only as a timeout; the reason is in the server's journal.
- If main moves between the approval and the server's next check, that approval is skipped and its run times
  out. The newer commit has its own run.

# Pull deploy: the server asks GitHub, instead of GitHub reaching the server

Status: PROPOSAL. Nothing here is installed, and the workflow still deploys over SSH.

## Problem

The workflow opens an SSH connection from a GitHub runner to the server only to start one command; the
server then builds main by itself. When the runner gets no answer on port 22, nothing deploys. The cause of
the missing answers is not confirmed. This design removes the inbound connection. It does not explain the block.

## How it works

1. The workflow waits for the `production` approval, as today. Then its job starts, notes the live build, and waits.
2. Every minute the server reads GitHub's record of the deploy workflow over outbound HTTPS, with its own token.
3. It acts only on a run of that workflow, on main, in progress, whose deploy job has been given a runner. It
   also requires that the commit's lint, typecheck, test and build checks all succeeded (it waits while they
   run), and that `production` has a required reviewer, no administrator bypass and
   a branch rule. A rollback needs the approval rules, not the checks.
4. It runs the deploy command through the existing sudo rule, once per run attempt, with `deploy --commit
   <approved commit>`. That command refuses a commit that is not part of main, exports and builds exactly that
   commit, checks that the built release names it before switching, and leaves out anything merged later.
5. The server has read-only access, so it reports nothing to GitHub; its log holds the reason for a refusal or a
   failure. The workflow reads the result from the live site: SUCCESS only when the site shows a new build of
   exactly that commit, FAILED when the site answers but has not switched, UNKNOWN when this runner cannot read
   the site. A runner that cannot reach the site can never report a success.

Building beside the running site, switching only after health checks, and keeping the previous release when a
deploy fails are done by the release-based deploy script. This trigger adds none of that.

## Security

- No inbound port, allowlist or firewall change. The server connects to GitHub, never the other way.
- The server's credential is named `portable-office-server-read`: this repository only; Actions, Environments and
  Metadata read; everything else off. It cannot write, merge, approve, change a workflow or read a secret. It is
  kept in a root-only file and systemd hands it to this unit alone. It is never logged.
- curl checks GitHub's certificate on every request. The token identifies the server to GitHub; it does not
  authorise a release. The rules in step 3 do.
- The workflow has read permission only, and no tag or branch signals a deploy, so there is none to forge.
- Until `production` has those rules the server refuses every run, so installing this too early deploys
  nothing. On 2026-12-25 the environment had no rules at all.
- Someone who can change the workflow file on main can change what counts as an approval, as today. Branch
  protection on main closes that.
- After this has proved itself, the SSH key can be removed from GitHub (owner step).

## Before it can be used

Required:

- The owner has approved this change by PR number, and the server installation separately.
- On the server, as the `deploy` user (not root): `curl -sS -o /dev/null -w
  '%{http_code}' https://api.github.com` prints 200, and `node`, `curl`, `flock` and `timeout` are found.
- The owner has set the `production` rules: required reviewer, administrators cannot bypass, main only.
- On a real run: GitHub shows the deploy job without a runner while the approval is pending.
- The Linux tests pass, including the PM2 daemon case under "Limits".
- The release-based deploy is active, with a deploy script that knows `--commit`. The older in-place script does
  not, and it builds inside the live site.

## Install (root, once)

The owner chooses one of two credentials with those same permissions:

- **A separate read-only GitHub App** (recommended): it does not depend on the shared account's password or tokens,
  and its tokens last one hour. It needs a small command that prints such a token, set as `TOKEN_COMMAND` in a
  systemd drop-in. The command is `gh-app-credential.mjs`, kept outside this repository; see "With a GitHub App".
  - The key stays root-only on disk (root:root, 600). Never make it readable by `deploy`: an App key does not expire.
    The unit gets it through its own `LoadCredential` line and reads it from systemd's credentials folder.
  - Everything the command loads must belong to root and not be writable by `deploy`: the interpreter, the script and
    every folder above them. The script is one file that uses only Node's built-in modules, because Node would
    otherwise load a `node_modules` from any folder above it. The poller checks the interpreter, the script and their
    folders on every run and refuses otherwise. Check by hand with `namei -l <path>`.
  - What the command prints is used as the token and never logged, and neither are its error messages. The
    journal says only that the command failed; run the `check` command to try again.
- **A fine-grained token** of the account that owns the repository, 90 days. The steps below are for this one. It is
  pasted at the hidden prompt and nowhere else: not in a chat, a file in git or a message.

```bash
cp -a /usr/local/bin/deploy-portable-office /root/deploy-portable-office.before-pull      # for the rollback
install -m 750 deploy-portable-office.sh /usr/local/bin/deploy-portable-office           # the version with --commit
# The server upgrade pins the build clone to one commit; point it back at GitHub:
git -C /srv/apps/portableofficecabin.com/repo remote set-url origin https://github.com/portableofficecabin-lang/Portable-Office.git
( umask 077; read -rsp 'Token: ' t; printf '%s' "$t" > /etc/portable-office-pull-deploy.token )
install -m 755 portable-office-pull-deploy.sh /usr/local/bin/portable-office-pull-deploy
install -m 644 portable-office-pull-deploy.service portable-office-pull-deploy.timer /etc/systemd/system/
touch /etc/portable-office-pull-deploy.paused          # installed, but paused
systemctl daemon-reload && systemctl enable --now portable-office-pull-deploy.timer
```

The upgrade's pinned copy (`/root/po-pinned-*.git`) is no longer used after that. Until this step the
server builds nothing but the commit it was pinned to. Remove the copy only with the owner's approval, after the
first pull deploy has succeeded.

Then merge the workflow change, and remove the pause file while no deploy run is in progress. The first
run only records a run already in progress and does not act on it.

## Check

- `systemctl list-timers portable-office-pull-deploy.timer` shows the next run.
- `journalctl -u portable-office-pull-deploy` shows each approved run and what was done with it.
- The first approved run ends green, and `/api/build-info` names its commit.

Before removing the pause file, test the credential. This reads everything a deploy needs and deploys nothing:

```bash
systemd-run --wait --pipe --uid=deploy -p LoadCredential=github-token:/etc/portable-office-pull-deploy.token \
  /usr/local/bin/portable-office-pull-deploy check
```

### With a GitHub App

The helper is not in this repository and needs its own review before the first installation. The copy to install is
`private-merchant-evidence/release-controls-2026-12-24/github-app-credential/gh-app-credential.mjs` on the owner's
computer. Its SHA-256 is written here once that review is complete; until then the command below stops. Copy exactly
that file to the server and check it before installing; a different sum also means stop:

```bash
echo '<SHA-256 of the reviewed version>  gh-app-credential.mjs' | sha256sum --check \
  && install -d -o root -g root -m 755 /usr/local/lib/portable-office-pull-deploy \
  && install -o root -g root -m 644 gh-app-credential.mjs /usr/local/lib/portable-office-pull-deploy/
```

Instead of the `read` line: put the App's key in `/etc/portable-office-pull-deploy.app-key.pem` (root, mode 600), then create
`/etc/systemd/system/portable-office-pull-deploy.service.d/github-app.conf`:

```ini
[Service]
# The empty line drops the token file of the main unit. The poller finds the key by the name github-app-key.
LoadCredential=
LoadCredential=github-app-key:/etc/portable-office-pull-deploy.app-key.pem
Environment=GH_APP_ID=<app id> GH_APP_INSTALLATION_ID=<installation id> GH_APP_PROFILE=server-read
Environment=GH_APP_CACHE_DIR=/var/lib/portable-office-pull-deploy/token-cache
Environment="TOKEN_COMMAND=/usr/bin/node /usr/local/lib/portable-office-pull-deploy/gh-app-credential.mjs token"
```

Run `systemctl daemon-reload` and `systemctl show portable-office-pull-deploy.service -p Environment -p LoadCredential`
to see that it took effect. Use the path that `command -v node` prints. Before relying on it, run the helper's own
tests once on the server as `deploy`. `systemctl --version` must show 247 or newer, which `LoadCredential` needs. The `check` command does not read the drop-in, so it needs the settings itself:

```bash
systemd-run --wait --pipe --uid=deploy -p LoadCredential=github-app-key:/etc/portable-office-pull-deploy.app-key.pem \
  bash -c 'GH_APP_ID=<app id> GH_APP_INSTALLATION_ID=<installation id> GH_APP_PROFILE=server-read \
    TOKEN_COMMAND="/usr/bin/node /usr/local/lib/portable-office-pull-deploy/gh-app-credential.mjs token" \
    /usr/local/bin/portable-office-pull-deploy check'
```

Then prove that the App itself cannot write. The same command with the helper's own check in place of the last two
lines, `/usr/bin/node .../gh-app-credential.mjs check` with `GH_APP_KEY_FILE=$CREDENTIALS_DIRECTORY/github-app-key`,
must report Actions, Environments and Metadata read, for this repository only. Anything more means stop.

- All settings go through the environment, as above. Do not add `--key` or `--cache-dir` to `TOKEN_COMMAND`: the
  poller refuses paths that are not root's.
- The Apps that sessions use for pushing can write. Never configure one of them here.
- Reading main and the check runs works without further permissions because the repository is public. If it is ever
  made private, deploys stop until the credential also gets Contents and Checks read; `check` shows this.

The helper keeps the one-hour token in `token-cache` (folder 700, file 600). It never writes the App's key or its
signed request there. It replaces a token that cannot be read, belongs to another App or has less than 5 minutes
left. After changing or revoking the App's key, delete that folder; otherwise the old token stays in use until it
expires.

## Renew the credential

| | |
|---|---|
| Created on | (fill in at installation) |
| Replace before | (created + 80 days; it stops working after 90) |

1. Create the new one with the same name and permissions.
2. Run the `read` line above again, then the `check` command. No restart is needed.
3. Delete the old one on GitHub and write the new dates here.

If it expires or is revoked, or GitHub limits or cannot be reached, no new deploy starts and the running site is
not affected. The reason is in `journalctl -u portable-office-pull-deploy`. A run that waited longer than 15
minutes is refused: fix the credential, then start a new run. Revoking all tokens of the shared account also stops
a fine-grained token.

## Pause and roll back

- Pause: `touch /etc/portable-office-pull-deploy.paused`. Resume: remove that file. The file
  stops new deploys, not one that is already running: before maintenance, also check that
  `systemctl is-active portable-office-pull-deploy.service` prints `inactive`.
- Remove: `systemctl disable --now portable-office-pull-deploy.timer`, copy
  `/root/deploy-portable-office.before-pull` back to `/usr/local/bin/deploy-portable-office`, revoke the token on
  GitHub, then revert the workflow change. Deploys go over SSH again, as long as the key is still in GitHub. The build clone keeps
  GitHub as its origin, which the SSH deploy needs too. The site itself is not touched by either step.

## Limits

- After the switch the deploy script waits up to about 40 s for steady answers from the new build and gives the
  public check three tries. A fault that shows only then stays live that much longer before it switches back.
- The server starts a deploy within 15 minutes of the job's start or refuses it, and the workflow waits 57
  minutes, so FAILED is not reported while a deploy within its 40-minute limit is running. A deploy that hangs
  beyond that limit is the one exception; the server's journal shows it.
- After UNKNOWN, look at `/api/build-info` from elsewhere before doing anything else.
- If the server restarts during a deploy, that run is not repeated and ends as FAILED. Start a new run.
- To test on Linux before installing: a PM2 daemon first started by a deploy must survive the end of the unit
  (`KillMode=process`).

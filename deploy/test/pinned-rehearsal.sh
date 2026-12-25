#!/usr/bin/env bash
# =====================================================================================
# Rehearsal of the COMMIT-PINNED server upgrade, on a throwaway GitHub runner only.
#
#   sudo GITHUB_ACTIONS=true bash deploy/test/pinned-rehearsal.sh fake   (small stand-in app)
#   sudo GITHUB_ACTIONS=true bash deploy/test/pinned-rehearsal.sh real   (this site at $REAL_SHA)
#
# deploy/test/pinned/*.sh are the upgrade runbook's own command blocks (U4b, U5, G2, G3, G4, R4),
# copied byte for byte. "real" runs them unchanged; "fake" replaces only the approved commit id,
# because the stand-in repository has its own commits. The deploy script is the one in this
# repository, unchanged, and its checksum is asserted.
#
# The starting point (nginx + TLS, PM2, legacy app on :3000, the neighbour site, the one-time
# migration) is the setup part of integration.sh, so both tests start from the same place.
#
# NOT covered: blocks U1, U2a, U2b, U3, R2 and R5 (so not a retry after R2 either), the VPS's own memory and disk, and the network. The production
# database is blocked, so pages are built from the code and its fallbacks only.
# =====================================================================================
set -Eeuo pipefail
MODE=${1:?fake or real}
[ "${GITHUB_ACTIONS:-}" = true ] || { echo "refusing: this erases /srv/apps paths and runs only on a GitHub runner"; exit 2; }
[ ! -e /srv/apps ] || { echo "refusing: /srv/apps already exists on this machine"; exit 2; }

unset GITHUB_ACTIONS   # the build must not behave differently from the server

REAL_SHA=e126c3329221b1c99e482c0afb3571d5a67d16f0
SCRIPT_SHA256=b98d926ad4d393ec457477f31445e0b4d5a3339d9725b3c71aeda2ec6e1fd7ce
FEED_SHA256=fd549cccb4aac1ad925c037aaf99afb0c781ee146b49d9e98141f5f3fbf58b6e   # the live feed recorded on 24 Dec 2026
GITHUB_URL=https://github.com/portableofficecabin-lang/Portable-Office.git
CAND=/usr/local/sbin/deploy-portable-office.candidate
T=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
BLOCKS=$T/pinned

# Every request to the site's own name stays on this machine (block R4 uses the public address).
# The production database is blocked too (owner's restriction: no production database access).
DB_HOST=qsrlfsjtuymuhvwnsegq.supabase.co
cat >> /etc/hosts <<EOF
127.0.0.1 portableofficecabin.com www.portableofficecabin.com
::1 portableofficecabin.com www.portableofficecabin.com
0.0.0.0 $DB_HOST
:: $DB_HOST
EOF
# Fails when the name resolves to anything but this machine, or when anything answers as it.
db_blocked() {
  local a found=0
  for a in $(getent ahosts "$DB_HOST" | awk '{print $1}' | sort -u); do
    found=1
    case "$a" in 0.0.0.0|::|127.0.0.1|::1) ;; *) echo "FAIL: $DB_HOST resolves to $a"; exit 1 ;; esac
  done
  [ "$found" = 1 ] || { echo "FAIL: could not check the address of $DB_HOST"; exit 1; }
  if curl -s -o /dev/null -m 10 "https://$DB_HOST/rest/v1/"; then echo "FAIL: $DB_HOST is reachable"; exit 1; fi
  echo "production database unreachable from the runner"
}
db_blocked

MARK='^# ── S1: first release'
[ "$(grep -c "$MARK" "$T/integration.sh")" = 1 ] || { echo "integration.sh changed: setup marker not found"; exit 2; }
sed "/$MARK/,\$d" "$T/integration.sh" > "$T/.pinned-setup.sh"
# shellcheck disable=SC1091
source "$T/.pinned-setup.sh"

# ── helpers ────────────────────────────────────────────────────────────────────────────
unset REMOTE_URL   # as on the server: only the clone's own origin decides what is fetched
RACES=0
info() { live_body /api/build-info | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(String(JSON.parse(s)[process.argv[1]]))}catch{process.stdout.write("unreadable")}})' "$1"; }
state() { echo "build=$(info buildId) port=$(upstream_port) pm2=$(pm2_names) current=$(readlink -f "$APP_ROOT/current" 2>/dev/null || true)"; }
releases() { find "$APP_ROOT/releases" -mindepth 1 -maxdepth 1 | wc -l; }
pin_dir() { echo "/root/po-pinned-${1:0:12}.git"; }
origin() { git -C "$APP_ROOT/repo" remote get-url origin; }
said() { grep -qF -- "$1" "$WORK/last.log" || fail "$2 (missing in the output: $1)"; }
block() { # name approved_sha  (runs the owner's block as pasted: no errexit)
  sed "s/$REAL_SHA/$2/g" "$BLOCKS/$1.sh" > "$WORK/block-$1.sh"
  [ "$MODE" = fake ] || cmp -s "$BLOCKS/$1.sh" "$WORK/block-$1.sh" || fail "$1: the block was altered in real mode"
  bash "$WORK/block-$1.sh" > "$WORK/last.log" 2>&1 || true
}
# The runbook's rule for a false "verification FAILED — switching back": run the block once more.
# Counted and printed, never hidden.
block_ok() { # name approved_sha exit_line
  local before; before=$(state)
  block "$1" "$2"
  if grep -qF "nginx: verification FAILED" "$WORK/last.log" && grep -qF "verify: PASSED" "$WORK/last.log"; then
    RACES=$((RACES + 1))
    echo "  ! $1: REAL switch-back race seen: a good release was reported as failed; running the block once more"
    grep -F "verify: FAIL" "$WORK/last.log" | head -5 | sed 's/^/      /'
    [ "$(state)" = "$before" ] || fail "$1: the switch-back did not restore the live site"
    block "$1" "$2"
  fi
  said "$3 0 (0 = success)" "$1 did not succeed"
  # Evidence for the report: the release checks' summaries, and any error the database block caused.
  grep -E "verify: http|verify: WARN|warning:" "$WORK/last.log" | cut -c1-260 | sort | uniq -c | head -12 | sed 's/^/    /' || true
  echo "    log lines with a fetch or database error: $(grep -ciE 'ECONNREFUSED|fetch failed|ENOTFOUND|ERR_TLS|supabase.*(error|fail)' "$WORK/last.log" || true)"
  grep -iE 'ECONNREFUSED|fetch failed|ENOTFOUND|ERR_TLS|supabase.*(error|fail)' "$WORK/last.log" | cut -c1-160 | sort | uniq -c | sort -rn | head -6 | sed 's/^/      /' || true
}
assert_live() { # label sha
  local rel build; rel=$(readlink -f "$APP_ROOT/current"); build=$(cat "$rel/.next/BUILD_ID")
  [ "$(cat "$rel/REVISION")" = "$2" ] || fail "$1: REVISION is $(cat "$rel/REVISION"), approved is $2"
  [ "$(info commit)" = "$2" ] || fail "$1: the live site reports commit $(info commit), approved is $2"
  [ "$(info buildId)" = "$build" ] || fail "$1: the live build is not the current release"
  pass "$1: release and live site both report ${2:0:12} (build $build)"
}
unchanged() { # label state_before
  [ "$(state)" = "$2" ] || fail "$1: production changed: '$2' -> '$(state)'"
  pass "$1: production unchanged ($2)"
}
wait_log() { # file text
  local i; for i in $(seq 1 600); do grep -qF "$2" "$1" 2>/dev/null && return 0; sleep 0.1; done
  cp "$1" "$WORK/last.log" 2>/dev/null || true; fail "never saw '$2' in $1 (waited ${i} x 0.1 s)"
}
wait_lock() {
  local i; for i in $(seq 1 60); do flock -n /run/lock/deploy-portable-office.lock true && return 0; sleep 1; done
  fail "the deploy lock was still held after ${i} s"
}
kill_first_release_at() { # label sha text
  local before n pid; before=$(state); n=$(releases); rm -f /root/first-release.log
  poll_start
  ( block U4b "$2" ) & pid=$!
  wait_log /root/first-release.log "$3"; sleep 1
  pkill -9 -f 'deploy-portable-office.candidate deploy' || fail "$1: nothing to kill"
  wait "$pid" || true; wait_lock
  ! grep -qF "Deployment successful" "$WORK/last.log" || fail "$1: the deploy finished before the kill"
  ! grep -qF "deploy script exit code: 0 " "$WORK/last.log" || fail "$1: the killed deploy reported success"
  [ "$(releases)" -gt "$n" ] || fail "$1: no release had been started, so this proved nothing"
  poll_stop "$1"
  [ "$(info buildId)" = "$LEGACY_ID" ] && [ "$(upstream_port)" = 3000 ] && [ ! -e "$APP_ROOT/current" ] || fail "$1: production changed: '$before' -> '$(state)'"
  pass "$1: the old site is still live"
  bot_untouched "$1"
}

# ── the server as it is just before block U4b ──────────────────────────────────────────
step "state before U4b"
echo "$SCRIPT_SHA256  $REPO_ROOT/deploy/deploy-portable-office.sh" | sha256sum --check --strict --quiet || fail "the deploy script is not the reviewed one"
install -o root -g root -m 750 "$REPO_ROOT/deploy/deploy-portable-office.sh" "$CAND"
printf '#!/bin/sh\necho legacy script called by mistake; exit 99\n' > "$SCRIPT"   # replaced by block U5
LEGACY_ID=$(info buildId)
pass "deploy script checksum OK; the old site is live (build $LEGACY_ID)"

if [ "$MODE" = real ]; then
  # This site itself, from GitHub, with the production script's own limits and timings.
  unset DRAIN_SECONDS START_TIMEOUT MIN_FREE_DISK_GB MIN_AVAIL_MEM_MB KEEP_RELEASES
  A=$REAL_SHA
  install -o root -g root -m 600 /dev/null "$APP_ROOT/shared/.env.local"   # empty: no secret here
  rm -rf "$APP_ROOT/repo"
  git clone --quiet "$GITHUB_URL" "$APP_ROOT/repo"
  git -C "$APP_ROOT/repo" checkout --quiet --detach "$A"
  echo "$SCRIPT_SHA256  $APP_ROOT/repo/deploy/deploy-portable-office.sh" | sha256sum --check --strict --quiet || fail "the script in the approved commit is not the reviewed one"
  [ "$(git -C "$APP_ROOT/repo" grep -hoE '[a-z0-9]+\.supabase\.(co|in)' "$A" -- .env | sort -u)" = "$DB_HOST" ] || fail "the approved commit names another database address"
  echo "  main on GitHub now: $(git -C "$APP_ROOT/repo" rev-parse origin/main)"
else
  # Approved commit, then one approved commit whose build fails, then newer unapproved commits.
  set_cities city-a city-b city-new; echo "slow-build:4" > "$WORK/src/fault.txt"
  A=$(commit "approved")
  echo "build-fail" > "$WORK/src/fault.txt"; BAD=$(commit "a commit whose build fails")
  rm -f "$WORK/src/fault.txt"; set_cities city-a city-b city-new city-unapproved
  NEWER=$(commit "newer, not approved")
  git -C "$APP_ROOT/repo" fetch -q origin   # the clone already knows the newer commit
  git -C "$APP_ROOT/repo" checkout --quiet --detach "$A"
fi
P=$(pin_dir "$A")

if [ "$MODE" = fake ]; then
  # ── refusals: nothing may be built ─────────────────────────────────────────────────────
  step "P1 the pinned copy holds something besides the approved commit → STOP before the build"
  B0=$(state); N0=$(releases); O0=$(origin)
  git init -q --bare "$P"; git -C "$APP_ROOT/repo" push -q "$P" "$NEWER:refs/heads/other"
  block U4b "$A"; said "STOP: the pinned copy is not exactly the approved commit. Nothing was built." "P1"
  [ "$(releases)" = "$N0" ] && [ "$(origin)" = "$O0" ] || fail "P1: something was built or re-pointed"
  unchanged "P1" "$B0"; rm -rf "$P"

  step "P2 a commit that does not exist → STOP before the build"
  NONE=$(printf 'd%.0s' $(seq 1 40))
  block U4b "$NONE"; said "STOP: the pinned copy is not exactly the approved commit. Nothing was built." "P2"
  [ "$(releases)" = "$N0" ] && [ "$(origin)" = "$O0" ] || fail "P2: something was built or re-pointed"
  unchanged "P2" "$B0"; rm -rf "$(pin_dir "$NONE")"

  # ── failures and interruptions of the first pinned release ─────────────────────────────
  step "P3 the pinned build fails → the old site keeps serving"
  poll_start; block U4b "$BAD"; poll_stop "P3"
  said "pin OK: the deploy script can build only $BAD" "P3"; said "failing on purpose" "P3: the build did not run"
  said "production was NOT switched" "P3"; ! grep -qF "deploy script exit code: 0 " "$WORK/last.log" || fail "P3: a failed build reported success"
  unchanged "P3" "$B0"; bot_untouched "P3"

  step "P4 killed during the build"
  kill_first_release_at "P4" "$A" "next build in"
  step "P5 killed after the new app started, before the switch"
  kill_first_release_at "P5" "$A" "health: waiting for"

  # ── the switch-back case ───────────────────────────────────────────────────────────────
  # SIMULATED: after the first reload nginx answers from the old and the new app in turn, which is
  # what a visitor sees while old nginx workers finish. The script must switch back safely.
  step "P6 old and new app both answer after the switch → safe switch-back"
  cat > /usr/local/sbin/systemctl <<EOF
#!/usr/bin/env bash
C=/etc/nginx/conf.d/portable-office-upstream.conf
if [ "\$*" = "reload nginx" ] && [ ! -e $WORK/mixed ]; then
  touch $WORK/mixed; cp "\$C" $WORK/upstream.real
  printf 'upstream portable_office {\n    server 127.0.0.1:3000;\n    server 127.0.0.1:3010;\n}\n' > "\$C"
  /usr/bin/systemctl reload nginx; sleep 1; cp $WORK/upstream.real "\$C"; exit 0
fi
exec /usr/bin/systemctl "\$@"
EOF
  chmod 755 /usr/local/sbin/systemctl
  poll_start; block U4b "$A"; poll_stop "P6"
  rm -f /usr/local/sbin/systemctl
  [ -e "$WORK/mixed" ] || fail "P6: the mixed state was never produced"
  said "verify: PASSED" "P6: the checks before the switch did not pass"
  said "nginx: verification FAILED — switching back to port 3000" "P6"
  ! grep -qF "deploy script exit code: 0 " "$WORK/last.log" || fail "P6: reported success"
  sleep 2; [ "$(info buildId)" = "$LEGACY_ID" ] && [ "$(upstream_port)" = 3000 ] && [ "$(pm2_names)" = "built-on-trust,portable-office" ] || fail "P6: not cleanly back on the old site: $(state)"
  pass "P6: switched back to the old site; no visitor request failed"; bot_untouched "P6"
fi

# ── the first release, with a newer commit arriving on "GitHub" while it runs ──────────
step "P7 U4b: first pinned release"
poll_start
if [ "$MODE" = fake ]; then
  rm -f /root/first-release.log
  ( wait_log /root/first-release.log "next build in"; set_cities city-a city-b city-new city-unapproved city-late; commit "merged during the build" >/dev/null ) & LATE=$!
  block_ok U4b "$A" "deploy script exit code:"; wait "$LATE" || fail "P7: the late merge was not pushed"
else
  block_ok U4b "$A" "deploy script exit code:"
fi
poll_stop "P7"
said "pin OK: the deploy script can build only $A" "P7"; said "deploy: main @ $A" "P7"; said "DEPLOYED_REVISION=$A" "P7"
assert_live "P7" "$A"; bot_untouched "P7"
[ "$(origin)" = "$P" ] || fail "P7: the clone does not read from the pinned copy"
newer_excluded() { # label
  local latest; latest=$(git -C "$WORK/remote.git" rev-parse main)
  [ "$latest" != "$A" ] || fail "$1: no newer commit existed, so this proved nothing"
  ! git -C "$P" cat-file -e "$latest" 2>/dev/null || fail "$1: the pinned copy contains the newer commit"
  ! git -C "$P" cat-file -e "$NEWER" 2>/dev/null || fail "$1: the pinned copy contains the unapproved commit"
  [ "$(live_code /cities-we-serve/city-unapproved)" = 404 ] || fail "$1: the unapproved page is live"
  pass "$1: main moved on to ${latest:0:12}; it is not in the pinned copy and not live"
}
if [ "$MODE" = fake ]; then
  newer_excluded "P7"
  links() { find "$APP_ROOT" -mindepth 1 -maxdepth 1 -printf '%y %f %l\n' | sort; }
  r4b_refuses() { # label reason
    local before now; before=$(links); now=$(state)
    block R4b-PROPOSED "$A"; said "STOP:" "$1"; said "$2" "$1"; said "Nothing was renamed." "$1"
    [ "$(links)" = "$before" ] && [ "$(state)" = "$now" ] || fail "$1: something changed although R4b refused"
    pass "$1: refused ($2), nothing renamed"
  }
  step "P8 R4: back to the old site, then the first release again"
  r4b_refuses "P8 R4b while the new release is live" "nginx-is-not-on-3000"
  poll_start; block R4 "$A"; poll_stop "P8 R4"
  said "back on the legacy app" "P8"
  [ "$(info buildId)" = "$LEGACY_ID" ] && [ "$(upstream_port)" = 3000 ] || fail "P8: the old site is not live: $(state)"
  pass "P8: R4 brought the old site back"; bot_untouched "P8"
  # Found by run 51727190650: R4 leaves "current" naming the pinned release although the old site is
  # live, so the script carries the wrong build's static files and its own check refuses the retry.
  B0=$(state)
  poll_start; block U4b "$A"; poll_stop "P8 retry without R4b"
  said "verify: FAIL continuity:" "P8: the retry was expected to be refused by the continuity check"
  said "production was NOT switched" "P8"
  unchanged "P8 retry without R4b is refused safely" "$B0"
  # R4b is a PROPOSED addition to the runbook (not one of its blocks yet).
  echo "setInterval(() => {}, 1000)" > "$WORK/idle.js"; pm2 start "$WORK/idle.js" --name portable-office-b >/dev/null
  r4b_refuses "P8 R4b with a second slot present" "portable-office-b-still-exists"
  pm2 delete portable-office-b >/dev/null
  mkdir "$APP_ROOT/previous"
  r4b_refuses "P8 R4b with a folder instead of a link" "previous-is-not-a-link"
  rmdir "$APP_ROOT/previous"
  poll_start; block R4b-PROPOSED "$A"; poll_stop "P8 R4b"
  said "R4b OK: U4b can run again" "P8 R4b"; said "current   : -" "P8 R4b status"
  [ "$(info buildId)" = "$LEGACY_ID" ] && [ ! -L "$APP_ROOT/current" ] || fail "P8: R4b disturbed the live site or left the link"
  ls -d "$APP_ROOT"/current.before-r4-* >/dev/null || fail "P8: R4b did not keep the old link"
  pass "P8: R4b set the link aside; the old site is still live"
  poll_start; block_ok U4b "$A" "deploy script exit code:"; poll_stop "P8 after R4b"; assert_live "P8 after R4b" "$A"; bot_untouched "P8 after R4b"
fi

step "P9 U5, G2: a second pinned release"
block U5 "$A"; said "/usr/local/bin/deploy-portable-office: OK" "U5"
FIRST=$(readlink -f "$APP_ROOT/current")
poll_start; block_ok G2 "$A" "deploy script exit code:"; poll_stop "P9"
[ "$(readlink -f "$APP_ROOT/current")" != "$FIRST" ] || fail "P9: no fresh release"
assert_live "P9" "$A"

if [ "$MODE" = fake ]; then
  step "P10 the build is killed (as by low memory) while a pinned release is live"
  B0=$(state)
  rm -f /root/g2-deploy.log
  ( wait_log /root/g2-deploy.log "next build in"; sleep 1; pkill -9 -f 'node build.mjs' ) & K=$!
  poll_start; block G2 "$A"; wait "$K" || fail "P10: the build was not killed"; poll_stop "P10"
  said "production was NOT switched" "P10"; ! grep -qF "deploy script exit code: 0 " "$WORK/last.log" || fail "P10: reported success"
  unchanged "P10" "$B0"

  step "P11 the pin is removed or moved → G2 and G4 refuse"
  N0=$(releases)
  git -C "$APP_ROOT/repo" remote set-url origin "$WORK/remote.git"
  for g in G2 G4; do block $g "$A"; said "STOP: the pin is not in place. Nothing was built." "P11 $g unpinned"; done
  git -C "$APP_ROOT/repo" remote set-url origin "$P"
  git -C "$WORK/src" push -q -f "$P" HEAD:main
  for g in G2 G4; do block $g "$A"; said "STOP: the pin is not in place. Nothing was built." "P11 $g moved"; done
  rm -rf "$P"; git init -q --bare "$P"; git -C "$APP_ROOT/repo" push -q "$P" "$A:refs/heads/main"
  [ "$(releases)" = "$N0" ] || fail "P11: something was built"
  unchanged "P11" "$B0"
fi

step "P12 G3: rollback to the previous pinned release"
PREV=$(readlink -f "$APP_ROOT/previous")
[ "$PREV" = "$FIRST" ] || fail "P12: the previous release is not the first one"
poll_start; block_ok G3 "$A" "rollback exit code:"; poll_stop "P12"
[ "$(readlink -f "$APP_ROOT/current")" = "$PREV" ] || fail "P12: the previous release is not live"
assert_live "P12" "$A"

step "P13 G4: one more fresh release"
poll_start; block_ok G4 "$A" "deploy script exit code:"; poll_stop "P13"
[ "$(readlink -f "$APP_ROOT/current")" != "$PREV" ] || fail "P13: no fresh release"
assert_live "P13" "$A"; bot_untouched "P13"

if [ "$MODE" = fake ]; then
  newer_excluded "P13"
  step "P14 control: without the pin the same script builds the newest commit"
  LATEST=$(git -C "$WORK/remote.git" rev-parse main)
  git -C "$APP_ROOT/repo" remote set-url origin "$WORK/remote.git"
  "$SCRIPT" deploy > "$WORK/last.log" 2>&1 || { RACES=$((RACES + 1)); echo "  ! P14: first attempt failed; running once more"; deploy ok; }
  assert_live "P14 (pin removed on purpose)" "$LATEST"
else
  step "P15 the real site: Cloud Kitchen and the Merchant feed"
  live_body /products/portable-cloud-kitchen > "$WORK/kitchen.html"
  grep -q "5,25,100" "$WORK/kitchen.html" || fail "P15: ₹5,25,100 is not on the Cloud Kitchen page"
  live_body /api/merchant-feed > "$WORK/feed.xml"
  ITEMS=$(grep -o "<item>" "$WORK/feed.xml" | wc -l)
  echo "  Merchant feed: $ITEMS entries, sha256 $(sha256sum < "$WORK/feed.xml" | cut -d' ' -f1)"
  [ "$ITEMS" = 30 ] || fail "P15: the feed has $ITEMS entries, expected 30"
  [ "$(sha256sum < "$WORK/feed.xml" | cut -d' ' -f1)" = "$FEED_SHA256" ] || fail "P15: 30 entries, but the content differs from the recorded live feed"
  ! grep -q "portable-cloud-kitchen" "$WORK/feed.xml" || fail "P15: Cloud Kitchen is in the Merchant feed"
  node "$T/pinned/enquiry-only.cjs" enquiry "$WORK/kitchen.html" || fail "P15: Cloud Kitchen is not clearly enquiry-only"
  # Control: the same check must recognise a product that IS for sale, or the line above proves nothing.
  SALE=$(grep -m1 -oE '<g:link>[^<]+' "$WORK/feed.xml" | sed -E 's#<g:link>https?://[^/]+##')
  live_body "$SALE" > "$WORK/sale.html"; echo "  control page: $SALE"
  node "$T/pinned/enquiry-only.cjs" sale "$WORK/sale.html" || fail "P15: the check does not recognise a product for sale"
  pass "P15: Cloud Kitchen shows ₹5,25,100, enquiry-only, not in the feed; all 30 feed entries match the recorded live feed"
fi

db_blocked   # still blocked at the end: every build and page above ran without the database
echo; echo "ALL $PASS CHECKS PASSED ($MODE). Real switch-back races seen: $RACES"

# Release-based deploy: pinned activation runbook for `817cc26`

**Pinned commit (`APPROVED_SHA`):** `817cc26070ebee386a815a52675f07dc273335a6`
**Commit:** Merge pull request #495 from portableofficecabin-lang/content/portable-farm-stay-room (2026-12-18T18:19:35+05:30)
**Generated:** 2026-12-18T12:55:03Z from git content (never a Windows working copy).
**Plan consistency:** `deploy/ACTIVATION-PLAN.md` at this commit STILL lists the pre-#328 verify-release.mjs hash — merge the checksum-correction PR first, then regenerate this runbook. Do not run Part B from this pin.

## Order of events (owner)

1. Merge the checksum-correction PR (docs only). 2. Tell the laptop session the window (date/time IST, 90 min, low traffic). 3. The session broadcasts the MERGE + SITE-REQUEST FREEZE to every session, waits for all acks, re-pins this runbook to the then-current `main` and asks for the approval sentence. 4. Owner: Hostinger snapshot, disable the *Deploy Portable Office* workflow, run Part A + A2 (read-only), paste the output. 5. Approval: "I approve activation of commit <full sha>." 6. Part B per `deploy/ACTIVATION-PLAN.md` Phases 1–5 at that commit. 7. Outside checks → "activation complete" → freeze lifted.

## The four reviewed files at this commit (SHA-256 of git LF content)

| File | SHA-256 |
|---|---|
| `deploy/deploy-portable-office.sh` | `b98d926ad4d393ec457477f31445e0b4d5a3339d9725b3c71aeda2ec6e1fd7ce` |
| `deploy/nginx/portable-office-upstream.conf` | `100efb227fa1062f0f242fe97e7d981669de259f701ad4591bb7ebf3c59bc53f` |
| `scripts/deploy/verify-release.mjs` | `ba67eadf02d06defa87d1edf319e80309d87de5bedac8340d29e6d2fd04ccbac` |
| `scripts/deploy/critical-routes.json` | `d8241c7297213822fcaa6200f39420d77fa3e7f69d8d16218e019b6f5ab7bb29` |

**Never** run `/usr/local/bin/deploy-portable-office` (legacy) with any argument before activation.

## Part A: read-only preflight (root; paste the whole output back; prints no secrets)

```bash
APPROVED_SHA=817cc26070ebee386a815a52675f07dc273335a6
REPO_URL=https://github.com/portableofficecabin-lang/Portable-Office.git
RAW=https://raw.githubusercontent.com/portableofficecabin-lang/Portable-Office/$APPROVED_SHA
echo "== 1. pin"; MAIN_NOW=$(git ls-remote "$REPO_URL" refs/heads/main | cut -f1)
[ "$MAIN_NOW" = "$APPROVED_SHA" ] && echo "main OK: $MAIN_NOW" || echo "STOP: main is $MAIN_NOW"
echo "== 2. four reviewed files (read into memory only)"
while read -r want path; do got=$(curl -fsS "$RAW/$path" | sha256sum | cut -d' ' -f1); [ "$got" = "$want" ] && echo "OK      $path" || echo "STOP    $path  got $got"; done <<'EOF2'
b98d926ad4d393ec457477f31445e0b4d5a3339d9725b3c71aeda2ec6e1fd7ce deploy/deploy-portable-office.sh
100efb227fa1062f0f242fe97e7d981669de259f701ad4591bb7ebf3c59bc53f deploy/nginx/portable-office-upstream.conf
ba67eadf02d06defa87d1edf319e80309d87de5bedac8340d29e6d2fd04ccbac scripts/deploy/verify-release.mjs
d8241c7297213822fcaa6200f39420d77fa3e7f69d8d16218e019b6f5ab7bb29 scripts/deploy/critical-routes.json
EOF2
echo "== 3. resources (stop: /srv free < 25 GB, avail RAM < 2 GB)"; df -h /srv | tail -1; free -m | sed -n 2,3p; swapon --show
echo "== 4. ports (3010 must be free)"; ss -ltnp | grep -E ':(3000|3001|3002|3010) ' || true
echo "== 5. tools"; node -v; npm -v; pm2 -v; nginx -v 2>&1; tee --version | head -1; git --version
for c in flock ss curl tar find; do command -v "$c" >/dev/null && echo "have $c" || echo "STOP missing $c"; done
echo "== 6. live app"; cat /srv/apps/portable-office/.next/BUILD_ID; echo; git -C /srv/apps/portable-office log -1 --format='%H %s'; curl -s https://portableofficecabin.com/api/build-info; echo
echo "== 7. installed script (must be the 827-byte legacy one)"; ls -la /usr/local/bin/deploy-portable-office; sha256sum /usr/local/bin/deploy-portable-office
echo "== 8. nginx"; ls -la /etc/nginx/sites-enabled/portableofficecabin.com; grep -c 'proxy_pass http://127.0.0.1:3000;' /etc/nginx/sites-available/portableofficecabin.com; ls -la /etc/nginx/conf.d/; nginx -t 2>&1 | tail -2
echo "== 9. PM2 (names, pids, status, cwd only)"; pm2 jlist | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>JSON.parse(s).forEach(p=>console.log(p.name,p.pid,p.pm2_env.status,p.pm2_env.pm_cwd)))'
echo "== 10. not yet present (expect No such file)"; ls -d /srv/apps/portableofficecabin.com /var/log/deploy-portable-office /usr/local/sbin/deploy-portable-office.candidate 2>&1
echo "== 11. other tenant"; curl -sI https://builtontrustconstruction.com/ | head -1
```

## Part A2: recovery readiness (read-only)

```bash
echo "== R1 legacy checkout intact"; git -C /srv/apps/portable-office status --porcelain | wc -l; ls -la /srv/apps/portable-office/.next/BUILD_ID /srv/apps/portable-office/package.json; du -sh /srv/apps/portable-office | tail -1
echo "== R2 PM2 dump"; ls -la /root/.pm2/dump.pm2 2>&1; pm2 ping 2>&1 | tail -1
echo "== R3 backup sources"; ls -la /etc/nginx/sites-available/portableofficecabin.com /etc/nginx/sites-available/builtontrustconstruction.com /usr/local/bin/deploy-portable-office
echo "== R4 room"; df -h /root | tail -1
echo "== R5 leftovers"; ls -la /root/*.bak /root/*legacy* /root/pm2-*migration* /root/activation-sha256.txt 2>&1 | head
echo "== R6 swap"; ls -la /swapfile 2>&1; grep -c swapfile /etc/fstab
```

Go/no-go: A1 `main OK`; A2 four `OK`; A3 ≥25 GB / ≥2 GB; A4 3010 free; A5 all tools; A7 legacy 827-byte script; A8 one proxy_pass, conf.d empty, nginx -t OK; R1 clean + built; R2 pong; R4 ≥10 GB; R5 none. Anything else: stop and paste.

## Part B: activation (only after the owner's approval of `817cc26070ebee386a815a52675f07dc273335a6`)

Follow `deploy/ACTIVATION-PLAN.md` **at this commit**, Phases 0–5, in one root shell with `APPROVED_SHA=817cc26070ebee386a815a52675f07dc273335a6`:
<https://github.com/portableofficecabin-lang/Portable-Office/blob/817cc26070ebee386a815a52675f07dc273335a6/deploy/ACTIVATION-PLAN.md>

| Phase | Must print / be true |
|---|---|
| 0 | snapshot complete; workflow disabled; freeze acked; `format OK`, `main OK` |
| 1 | backups made (nginx site, legacy script, PM2 dump, BoT nginx md5, BUILD_ID); site 200 |
| 2 | `checkout OK`, `0`, four `OK`, `ALL FOUR CHECKSUMS OK`; nginx -t OK; **never 2b after a STOP** |
| 3 | candidate checksum OK; `preflight OK` |
| 4 | laptop "healed" confirmation first; then `verify: PASSED`, `Deployment successful`, `revision OK`, `release files OK`, build-info = APPROVED_SHA; BoT pids/nginx unchanged |
| 5 | installed checksum OK; workflow re-enabled; `deploy` green, `rollback` drill green, `deploy` green; legacy notice gone |

**Rollback:** Phase 2 (nginx back, ~10 s), Phase 4 "Back to the legacy app" (~1 min; legacy checkout stays intact), Phase 5 (reinstall /root/deploy-portable-office.legacy). Snapshot = last resort.

**Outside checks (laptop session, after Phase 4 and after Phase 5):** verify-release --expect-commit (0 failures); every sitemap URL 200 on the new build, none stale/not-found; home, products, all fed product pages hydrated; Merchant feed + robots byte-identical; anonymous cart→checkout at 320/1440 (Pay enabled, never clicked); then the controlled payment-order check from the private payment plan.

**Never:** DB changes, sudoers edits, anything under Built on Trust, `pm2` as the deploy user, deleting /srv/apps/portable-office.

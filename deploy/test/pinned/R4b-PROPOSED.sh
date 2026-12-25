set +H
A=/srv/apps/portableofficecabin.com; L=/srv/apps/portable-office; UP=/etc/nginx/conf.d/portable-office-upstream.conf
S=/usr/local/sbin/deploy-portable-office.candidate; [ -x /usr/local/bin/deploy-portable-office ] && grep -q 'release-based' /usr/local/bin/deploy-portable-office && S=/usr/local/bin/deploy-portable-office
echo "== R4b after R4: set the release links aside, so that U4b can run again from the old site"
WHY=""
[ "$(grep -cE '^[[:space:]]*server ' "$UP")" = 1 ] && grep -qE '^[[:space:]]*server 127\.0\.0\.1:3000;' "$UP" || WHY="$WHY nginx-is-not-on-3000"
PROCS=$(pm2 jlist 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{for(const p of JSON.parse(s.slice(s.search(/\[\s*[{\]]/))))console.log(p.name+" "+((p.pm2_env||{}).pm_cwd||""))}catch(e){console.log("unreadable")}})')
printf '%s\n' "$PROCS" | grep -qxF "portable-office $L" || WHY="$WHY the-old-app-is-not-running-from-$L"
printf '%s\n' "$PROCS" | grep -qE '^portable-office-b ' && WHY="$WHY portable-office-b-still-exists"
for l in current previous; do if [ -e "$A/$l" ] && [ ! -L "$A/$l" ]; then WHY="$WHY $l-is-not-a-link"; fi; done
if [ -n "$WHY" ]; then echo "STOP:$WHY. Nothing was renamed."
else
  STAMP=$(date -u +%Y%m%dT%H%M%SZ)
  for l in current previous; do if [ -L "$A/$l" ]; then mv -T "$A/$l" "$A/$l.before-r4-$STAMP" && echo "renamed: $l -> $l.before-r4-$STAMP"; fi; done
  $S status | grep -E '^(live|current|previous) '
  [ -z "$(readlink -e "$A/current")" ] && [ ! -L "$A/current" ] && echo "R4b OK: U4b can run again" || echo "STOP: current is still set. Send this output and wait."
fi
echo "== END R4b"

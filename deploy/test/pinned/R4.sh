set +H
S=/usr/local/sbin/deploy-portable-office.candidate; [ -x /usr/local/bin/deploy-portable-office ] && grep -q 'release-based' /usr/local/bin/deploy-portable-office && S=/usr/local/bin/deploy-portable-office
LIVE=$($S status | sed -n 's/^live *: \([a-z-]*\) on .*/\1/p'); echo "live slot: $LIVE"
if [ "$LIVE" != "portable-office-b" ]; then echo "STOP: the live slot is '$LIVE'. Run '$S rollback' first (moves to port 3010), then run R4 again."
else
  pm2 start npm --name portable-office --cwd /srv/apps/portable-office -- start    # ◆ confirmed from U0.9 before approval
  ok=0; for i in $(seq 1 60); do [ "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/)" = 200 ] && ok=1 && break; sleep 2; done
  if [ "$ok" = 1 ]; then
    sed -i 's/server 127\.0\.0\.1:3010;/server 127.0.0.1:3000;/' /etc/nginx/conf.d/portable-office-upstream.conf
    nginx -t && systemctl reload nginx && sleep 15 && pm2 delete portable-office-b && pm2 save && echo "back on the legacy app"
  else echo "STOP: the legacy app did not answer on :3000. nginx was NOT switched: the site stays on the new release."; fi
fi
curl -s https://portableofficecabin.com/api/build-info; echo

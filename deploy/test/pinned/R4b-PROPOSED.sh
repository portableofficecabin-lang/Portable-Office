set +H
A=/srv/apps/portableofficecabin.com
echo "== R4b after R4: forget the release links, so that a new first release starts from the old site"
if grep -q 'server 127\.0\.0\.1:3000;' /etc/nginx/conf.d/portable-office-upstream.conf && [ "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/)" = 200 ]; then
  for l in current previous; do if [ -L "$A/$l" ]; then mv -fT "$A/$l" "$A/$l.before-r4"; fi; done
  ls -ld "$A"/*.before-r4
  echo "ready for a new first release"
else
  echo "STOP: the old site is not live on :3000. Nothing was changed."
fi
echo "== END R4b"

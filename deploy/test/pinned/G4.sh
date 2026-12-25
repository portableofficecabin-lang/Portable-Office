set +H
APPROVED_SHA=e126c3329221b1c99e482c0afb3571d5a67d16f0; A=/srv/apps/portableofficecabin.com
echo "== G4 one more fresh release of the approved commit"
if [ "$(git -C "$A/repo" remote get-url origin)" = "/root/po-pinned-${APPROVED_SHA:0:12}.git" ] && [ "$(git -C "/root/po-pinned-${APPROVED_SHA:0:12}.git" for-each-ref --format='%(refname)=%(objectname)')" = "refs/heads/main=$APPROVED_SHA" ]; then
  /usr/local/bin/deploy-portable-office deploy 2>&1 | tee /root/g4-deploy.log
  echo "deploy script exit code: ${PIPESTATUS[0]} (0 = success)"
  grep -E "deploy: main @ |nginx: |=== |ERROR|DEPLOYED_" /root/g4-deploy.log | tail -8
  /usr/local/bin/deploy-portable-office status
else
  echo "STOP: the pin is not in place. Nothing was built."
fi
echo "== END G4"

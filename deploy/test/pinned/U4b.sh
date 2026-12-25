set +H
APPROVED_SHA=e126c3329221b1c99e482c0afb3571d5a67d16f0; A=/srv/apps/portableofficecabin.com
PIN=/root/po-pinned-${APPROVED_SHA:0:12}.git
echo "== U4b.1 a copy of the repository on this server that holds ONLY the approved commit, as its main"
[ -d "$PIN" ] || git init --quiet --bare "$PIN"
git -C "$A/repo" push --quiet --force "$PIN" "$APPROVED_SHA:refs/heads/main"
echo "refs in the pinned copy: $(git -C "$PIN" for-each-ref --format='%(refname)=%(objectname)' | tr '\n' ' ')"
if [ "$(git -C "$PIN" for-each-ref --format='%(refname)=%(objectname)')" = "refs/heads/main=$APPROVED_SHA" ]; then
  git -C "$A/repo" remote set-url origin "$PIN"
  git -C "$A/repo" fetch --quiet --prune origin main
  echo "the build clone reads from: $(git -C "$A/repo" remote get-url origin)"
  if [ "$(git -C "$A/repo" rev-parse origin/main)" = "$APPROVED_SHA" ]; then
    echo "pin OK: the deploy script can build only $APPROVED_SHA"
    echo "== U4b.2 the first release (about 6–10 minutes; the live site keeps running meanwhile)"
    /usr/local/sbin/deploy-portable-office.candidate deploy 2>&1 | tee /root/first-release.log
    echo "deploy script exit code: ${PIPESTATUS[0]} (0 = success)"
    grep -E "deploy: main @ |nginx: |=== |ERROR" /root/first-release.log | tail -8
  else
    echo "STOP: the build clone would build $(git -C "$A/repo" rev-parse origin/main), not the approved commit. Nothing was built."
  fi
else
  echo "STOP: the pinned copy is not exactly the approved commit. Nothing was built."
fi
echo "== END U4b"

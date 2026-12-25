set +H
echo "== G3 rollback to the previous release"
/usr/local/bin/deploy-portable-office rollback 2>&1 | tee /root/g3-rollback.log
echo "rollback exit code: ${PIPESTATUS[0]} (0 = success)"
grep -E "rollback|nginx: |=== |ERROR|DEPLOYED_" /root/g3-rollback.log | tail -8
/usr/local/bin/deploy-portable-office status
echo "== END G3"

#!/usr/bin/env bash
# Fast tests of wait_for_image_cache in deploy/deploy-portable-office.sh: the function itself, run against a small
# local server that holds its image answers as Next does while it reads its stored images. Needs bash, curl and node
# only; no root, nginx or PM2. The end-to-end cases are S4e, S4f and S5b in integration.sh.
#   bash deploy/test/image-cache-wait.sh
set -Eeuo pipefail
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
SCRIPT=$HERE/../deploy-portable-office.sh
WORK=$(mktemp -d); SERVER_PID=""
trap '[ -z "$SERVER_PID" ] || kill "$SERVER_PID" 2>/dev/null || true; rm -rf "$WORK"' EXIT
PASS=0
pass() { PASS=$((PASS + 1)); echo "  ✔ $*"; }
fail() { echo "  ✘ FAIL: $*"; cat "$WORK/out" 2>/dev/null || true; exit 1; }

cat > "$WORK/server.cjs" <<'EOF'
const http = require("node:http"), fs = require("node:fs");
const [, , mode, holdMs, dir] = process.argv;
const img = '<img src="/_next/image?url=%2Fimages%2Fone.webp&amp;w=3840&amp;q=75"/>';
http.createServer((q, r) => {
  fs.appendFileSync(dir + "/requests", q.headers.host + " " + q.url + "\n");
  const send = (code, type, body) => { r.writeHead(code, { "content-type": type }); r.end(body); };
  if (q.url === "/") return send(200, "text/html", ["on-products", "on-critical", "none"].includes(mode) ? "<h1>x</h1>" : mode === "remote-first" ? '<img src="/_next/image?url=https%3A%2F%2Fcdn.example%2Fa.png&amp;w=640&amp;q=75"/>' + img : img);
  if (q.url === "/products") return send(200, "text/html", mode === "none" || mode === "on-critical" ? "<h1>x</h1>" : img);
  if (q.url === "/critical-b") return send(200, "text/html", mode === "none" ? "<h1>x</h1>" : img);
  if (q.url !== "/_next/image?url=%2Fimages%2Fone.webp&w=3840&q=75") return send(400, "text/plain", "bad");
  setTimeout(() => (mode === "error" ? send(500, "text/plain", "x") : mode === "html" ? send(200, "text/html", "x") : send(200, "image/jpeg", "x")), Number(holdMs));
}).listen(0, "127.0.0.1", function () { fs.writeFileSync(dir + "/port", String(this.address().port)); });
EOF

# The function exactly as the deploy script has it.
sed -n '/^wait_for_image_cache() {/,/^}/p' "$SCRIPT" > "$WORK/function.sh"
grep -q '^}' "$WORK/function.sh" || fail "wait_for_image_cache not found in $SCRIPT"
mkdir -p "$WORK/release/.next/cache/images/a" "$WORK/release/.next/cache/images/b"
mkdir -p "$WORK/release/scripts/deploy"
echo '{ "routes": ["/critical-a", { "path": "/critical-b", "contains": ["x"] }] }' > "$WORK/release/scripts/deploy/critical-routes.json"
NODE_DIR=$WORK; if command -v cygpath >/dev/null; then NODE_DIR=$(cygpath -m "$WORK"); fi

check() { # mode hold_ms limit_s release → RC, $WORK/out
  rm -f "$WORK/port" "$WORK/requests"
  node "$NODE_DIR/server.cjs" "$1" "$2" "$NODE_DIR" & SERVER_PID=$!
  for _ in $(seq 1 50); do [ -s "$WORK/port" ] && break; sleep 0.1; done
  RC=0
  bash -c 'set -Eeuo pipefail; log() { echo "$*"; }; die() { log "ERROR: $*"; exit 1; }
    HOST_NAME=site.example IMAGE_CACHE_TIMEOUT=$3; . "$1/function.sh"; wait_for_image_cache "$(cat "$1/port")" "$2"; echo NEXT-STEP' \
    _ "$WORK" "$4" "$3" > "$WORK/out" 2>&1 || RC=$?
  kill "$SERVER_PID" 2>/dev/null || true; wait "$SERVER_PID" 2>/dev/null || true; SERVER_PID=""
}
went_on() { [ "$RC" = 0 ] && grep -q '^NEXT-STEP$' "$WORK/out"; }
stopped() { [ "$RC" != 0 ] && ! grep -q '^NEXT-STEP$' "$WORK/out" && grep -q "NOT switching traffic" "$WORK/out"; }

check normal 2500 20 "$WORK/release"
went_on && grep -qE 'ready after [2-9]s \(2 stored images\)' "$WORK/out" || fail "a slow first image within the limit must be waited for"
grep -q '^site.example /_next/image' "$WORK/requests" && [ "$(grep -c _next/image "$WORK/requests")" = 1 ] || fail "expected one image request with the site's host name"
pass "slow first image within the limit: waited for, then the deploy goes on"
check normal 6000 2 "$WORK/release"; stopped && grep -q "limit 2s, 2 stored images" "$WORK/out" || fail "past the limit the deploy must stop"
pass "first image slower than the limit: the deploy stops before the switch"
check error 0 5 "$WORK/release"; stopped || fail "an image error must stop the deploy"
pass "image answers 500: the deploy stops"
check html 0 5 "$WORK/release"; stopped || fail "an HTML answer must stop the deploy"
pass "image answers 200 with a page instead of an image: the deploy stops"
check on-products 0 5 "$WORK/release"; went_on && grep -q "images: ready" "$WORK/out" || fail "the image on /products was not used"
pass "no image on /: the one on /products is used"
check on-critical 0 5 "$NODE_DIR/release"; went_on && grep -q "images: ready" "$WORK/out" || fail "the image on a critical page was not used"
pass "no image on / or /products: the one on a critical page is used"
check remote-first 0 5 "$WORK/release"; went_on && grep -q "images: ready" "$WORK/out" || fail "a remote image must be passed over"
pass "a remote image is passed over for the site's own"
check none 0 5 "$WORK/release"; went_on && grep -q "nothing to wait for" "$WORK/out" || fail "a release without next/image must go on"
pass "no next/image at all: nothing to wait for"
check normal 0 5 "$WORK/release-without-cache"; went_on && grep -q "(0 stored images)" "$WORK/out" || fail "a release without stored images must go on"
pass "no stored images yet: answered at once"

# The order in BOTH commands: health check, this wait, then the route gate.
for c in cmd_deploy cmd_rollback; do
  order=$(sed -n "/^$c() {/,/^}/p" "$SCRIPT" | sed -nE 's/^  (health_check|wait_for_image_cache|verify_routes|switch_upstream) .*/\1/p' | tr '\n' ' ')
  [ "$order" = "health_check wait_for_image_cache verify_routes switch_upstream " ] || fail "$c runs: $order"
  pass "$c: health check, wait, route gate, switch"
done
# The gate keeps its own limits: 4 requests at a time, 30 s each, and the script does not override them.
grep -q 'concurrency = 4,' "$HERE/../../scripts/deploy/verify-release.mjs" && grep -q 'timeoutMs = 30000,' "$HERE/../../scripts/deploy/verify-release.mjs" \
  && ! grep -qE -- '--(timeout-ms|concurrency)' "$SCRIPT" || fail "the route gate's limits changed"
pass "the route gate's own limits are unchanged"
echo; echo "ALL $PASS CHECKS PASSED"

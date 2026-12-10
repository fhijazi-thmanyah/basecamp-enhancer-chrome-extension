#!/usr/bin/env bash
# Headless DOM test for the suggested-replies feature: renders the REAL
# content.js + styles.css on a mock Basecamp message page (tests/harness/)
# against a chrome.* stub that plays HQ, clicks Edit/Revise/Send/Reject, and
# prints the assertions the page wrote. `--shot out.png` also saves a
# screenshot with the runway panel open. Needs google-chrome + python3.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
CHROME=${CHROME:-google-chrome}
PORT=${PORT:-8765}
WWW=$(mktemp -d)
trap 'kill "$SRV" 2>/dev/null; rm -rf "$WWW"' EXIT
mkdir -p "$WWW/4149173/buckets/1/messages/222"
ln -s "$ROOT" "$WWW/ext"
cp "$ROOT/tests/harness/stub.js" "$WWW/stub.js"
cp "$ROOT/tests/harness/runway.html" "$WWW/4149173/buckets/1/messages/222/index.html"
python3 -m http.server "$PORT" --directory "$WWW" >/dev/null 2>&1 & SRV=$!
sleep 1
URL="http://localhost:$PORT/4149173/buckets/1/messages/222/"
OUT=$("$CHROME" --headless=new --disable-gpu --no-sandbox --virtual-time-budget=20000 --dump-dom "$URL" 2>/dev/null \
  | sed -n '/<pre id="out">/,/<\/pre>/p')
echo "$OUT"
if [ "${1:-}" = "--shot" ]; then
  "$CHROME" --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=1400,950 \
    --virtual-time-budget=8000 --screenshot="$(realpath -m "$2")" "$URL#shot" 2>/dev/null
fi
grep -q "DONE=true" <<<"$OUT" || { echo "FAIL: harness did not finish"; exit 1; }
# panel.html: the Suggested-replies panel (search, sort, filter chips, tags, versions, refresh, collapse)
mkdir -p "$WWW/4149173/buckets/1/messages/224"
cp "$ROOT/tests/harness/panel.html" "$WWW/4149173/buckets/1/messages/224/index.html"
P=$("$CHROME" --headless=new --disable-gpu --no-sandbox --window-size=1400,900 --virtual-time-budget=30000 --dump-dom \
  "http://localhost:$PORT/4149173/buckets/1/messages/224/" 2>/dev/null | sed -n '/<pre id="out">/,/<\/pre>/p')
echo "$P"
grep -q "DONE=true" <<<"$P" && ! grep -q "=false\|^sort_.*=\"" <<<"$P" || { echo "FAIL: panel.html"; exit 1; }
# panel-many.html: 28 drafts / 15 people; filter groups stay one line, nothing under the search box
mkdir -p "$WWW/4149173/buckets/1/messages/225"
cp "$ROOT/tests/harness/panel-many.html" "$WWW/4149173/buckets/1/messages/225/index.html"
M=$("$CHROME" --headless=new --disable-gpu --no-sandbox --window-size=1400,900 --virtual-time-budget=10000 --dump-dom \
  "http://localhost:$PORT/4149173/buckets/1/messages/225/" 2>/dev/null | sed -n '/<pre id="out">/,/<\/pre>/p')
echo "$M"
grep -q "DONE=true" <<<"$M" && ! grep -q "=false" <<<"$M" || { echo "FAIL: panel-many.html"; exit 1; }
# reply.html: a collapsed box opens by itself; a #bce-reply link also scrolls + focuses it
mkdir -p "$WWW/4149173/buckets/1/messages/223"
cp "$ROOT/tests/harness/reply.html" "$WWW/4149173/buckets/1/messages/223/index.html"
for H in "" "#bce-reply"; do
  R=$("$CHROME" --headless=new --disable-gpu --no-sandbox --window-size=1200,800 --virtual-time-budget=8000 --dump-dom \
    "http://localhost:$PORT/4149173/buckets/1/messages/223/$H" 2>/dev/null | sed -n '/<pre id="out">/,/<\/pre>/p')
  echo "$R"
  grep -q "DONE=true" <<<"$R" || { echo "FAIL: reply.html $H did not finish"; exit 1; }
  ! grep -q "=false" <<<"$R" || { echo "FAIL: reply.html $H"; exit 1; }
done

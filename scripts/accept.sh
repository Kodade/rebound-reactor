#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."

npm run lint
npm test
npm run build
test -s dist/index.html
test -s dist/rebound-worker.js
grep -Fq "navigator.serviceWorker.register('./rebound-worker.js'," dist/index.html
test -s dist/icons/controls.svg
test -s tests/chamber.test.mjs
test -s tests/pickups.test.mjs
test -s tests/run.test.mjs
test -s tests/offline.test.mjs
grep -q 'id="stage"' dist/index.html
grep -q 'id="best"' dist/index.html
grep -q 'id="combo"' dist/index.html
grep -q 'id="powers"' dist/index.html
grep -q 'id="game"' dist/index.html
echo "accept: ok"

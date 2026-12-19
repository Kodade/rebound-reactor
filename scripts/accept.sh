#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."

npm run lint
npm test
node --test tests/endless.mjs
npm run build
test -s dist/index.html
test -s dist/rebound-worker.js
grep -Fq "navigator.serviceWorker.register('./rebound-worker.js'," dist/index.html
test -s dist/icons/controls.svg
test -s tests/chamber.test.mjs
test -s tests/pickups.test.mjs
test -s tests/run.test.mjs
test -s tests/replay.test.mjs
test -s tests/undertow-replay.test.mjs
test -s tests/offline.test.mjs
grep -q 'id="stage"' dist/index.html
grep -q 'id="best"' dist/index.html
grep -q 'id="combo"' dist/index.html
grep -q 'id="powers"' dist/index.html
grep -q 'id="game"' dist/index.html
for id in action restart choices loadout controls sound effects paddle picker rigs earned net pierce setup setup-dialog records records-dialog achievement boss-phase signal impact; do
  grep -Fq "id=\"$id\"" dist/index.html
done
echo "accept: ok"

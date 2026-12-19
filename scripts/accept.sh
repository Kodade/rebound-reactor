#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."

npm run lint
npm test
npm run build
test -s dist/index.html
test -s dist/icons/controls.svg
test -s tests/chamber.test.mjs
grep -q 'id="game"' dist/index.html
echo "accept: ok"

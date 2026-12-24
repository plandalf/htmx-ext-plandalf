#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
cp demo/{app.cjs,editor.mjs,load.js,probe.cjs} .sandbox/app/
node -e 'const fs=require("fs"); if(!fs.existsSync(".sandbox/admin.private")) fs.writeFileSync(".sandbox/admin.private",require("crypto").randomBytes(16).toString("base64url"),{mode:0o600})'
test ! -e .sandbox/server.pid && test ! -e .sandbox/original.json || exit 1
test ! -e .sandbox/pages.json || mv .sandbox/pages.json .sandbox/original.json
trap './sandbox.sh stop; rm -f .sandbox/pages.json; if test -e .sandbox/original.json; then mv .sandbox/original.json .sandbox/pages.json; fi' EXIT
./sandbox.sh start
node demo/check.mjs "$@"

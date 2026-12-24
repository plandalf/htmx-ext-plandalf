#!/bin/bash
set -eu
cd "$(dirname "$0")"
test ! -e .sandbox/server.pid
export npm_config_cache="$PWD/.sandbox/cache" npm_config_audit=false
mkdir -p .sandbox/app
archive="$PWD/../express-plandalf/dist/express-plandalf-1.0.0.tgz"
test -f "$archive" || archive=https://github.com/plandalf/express-plandalf/releases/download/v1.0.0/express-plandalf-1.0.0.tgz
(cd .sandbox/app && { test -f package.json || npm init -y >/dev/null; } && npm install htmx.org@2.0.11 jsdom@26.1.0 typescript@5 "$archive" ../../dist/htmx-ext-plandalf-1.0.0.tgz)
cp demo/{app.cjs,editor.mjs,load.js,probe.cjs} .sandbox/app/
node -e 'const fs=require("fs"); if(!fs.existsSync(".sandbox/admin.private")) fs.writeFileSync(".sandbox/admin.private",require("crypto").randomBytes(16).toString("base64url"),{mode:0o600})'

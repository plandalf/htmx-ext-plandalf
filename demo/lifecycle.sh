#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
export npm_config_cache="$PWD/.sandbox/cache"
export NODE_PATH="$PWD/.sandbox/app/node_modules"
npm test
(cd .sandbox/app && npm uninstall htmx-ext-plandalf)
for step in install reinstall removed restore; do
  echo "$step"
  if [[ "$step" = removed ]]; then
    (cd .sandbox/app && npm uninstall htmx-ext-plandalf && test ! -d node_modules/htmx-ext-plandalf)
  else
    (cd .sandbox/app && npm install ../../dist/htmx-ext-plandalf-1.0.0.tgz)
  fi
  bash demo/run.sh "$step"
done
(cd .sandbox/app && node probe.cjs fix)

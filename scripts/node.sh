#!/usr/bin/env bash
# Runs node from the host when it is on PATH; otherwise has mise install and run the version
# set as NODE_VERSION in mise.toml.
set -euo pipefail

if command -v node >/dev/null 2>&1; then
  exec node "$@"
fi
version="${NODE_VERSION:-$(mise exec -- printenv NODE_VERSION)}"
exec mise exec "node@$version" -- node "$@"

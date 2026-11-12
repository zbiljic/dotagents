#!/usr/bin/env bash
# Runs gh from the host when it is on PATH and has the `skill` command; otherwise has mise
# install and run the version set as GH_VERSION in mise.toml.
set -euo pipefail

if command -v gh >/dev/null 2>&1 && gh skill --help >/dev/null 2>&1; then
  exec gh "$@"
fi
version="${GH_VERSION:-$(mise exec -- printenv GH_VERSION)}"
exec mise exec "gh@$version" -- gh "$@"

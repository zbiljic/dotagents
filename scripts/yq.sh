#!/usr/bin/env bash
# Runs mikefarah/yq from the host when it is on PATH; otherwise has mise install and run the
# version set as YQ_VERSION in mise.toml.
set -euo pipefail

if command -v yq >/dev/null 2>&1 && yq --version 2>/dev/null | grep -q mikefarah; then
  exec yq "$@"
fi
version="${YQ_VERSION:-$(mise exec -- printenv YQ_VERSION)}"
exec mise exec "yq@$version" -- yq "$@"

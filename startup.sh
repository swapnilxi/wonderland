#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
if [[ ! -x node_modules/.bin/next || ! -f node_modules/.package-lock.json || package-lock.json -nt node_modules/.package-lock.json ]]; then
  npm ci --no-audit --no-fund
fi

exec npm run dev -- --hostname "${HOST:-0.0.0.0}" --port "${PORT:-3000}" "$@"

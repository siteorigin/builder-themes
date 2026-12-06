#!/usr/bin/env bash
# Wrapper: runs sheet.mjs with the repository's own sharp. See that file for usage.
set -euo pipefail
exec node "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/sheet.mjs" "$@"

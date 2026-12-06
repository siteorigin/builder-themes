#!/usr/bin/env bash
# End-of-run cleanup: keep the ledger and one before-and-after image, delete every other capture, sheet, prompt and
# log the run made. Only ever clears a run folder directly under <repo>/.tmp/rdi/.
#
# Usage: keep-and-clear.sh <run-dir> <before.png> <after.png>   -> <run-dir>/before-after.png beside ledger.md
#        keep-and-clear.sh <run-dir> <capture.png>              -> <run-dir>/capture.png (a run that changed nothing)
# Prints: KEPT <paths> cleared=<files> freed_mb=<n>
set -euo pipefail

here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo "usage: keep-and-clear.sh <run-dir> <before.png> <after.png> | <run-dir> <capture.png>" >&2
  exit 2
fi
if [[ -L $1 || ! -d $1 ]]; then
  echo "KEEP_ERROR not a real directory: $1" >&2
  exit 2
fi
run=$(cd "$1" && pwd -P)
repo=$(git -C "$here" rev-parse --show-toplevel)
allowed=$(cd "$repo" && mkdir -p .tmp/rdi && cd .tmp/rdi && pwd -P)
if [[ $(dirname "$run") != "$allowed" ]]; then
  echo "KEEP_ERROR refusing to clear anything but a run folder directly under $allowed: $run" >&2
  exit 2
fi
for f in "${@:2}"; do
  [[ -f $f ]] || { echo "KEEP_ERROR missing image: $f" >&2; exit 2; }
done

stage=$(mktemp -d "$run/.keep-XXXXXX")
if [[ $# -eq 2 ]]; then
  cp "$2" "$stage/capture.png"
  kept=(capture.png)
else
  node "$here/before-after.mjs" "$2" "$3" "$stage/before-after.png" >/dev/null
  kept=(before-after.png)
fi

before_kb=$(du -sk "$run" | cut -f1)
removed=$(find "$run" -mindepth 1 -type f ! -path "$stage/*" ! -path "$run/ledger.md" | wc -l | tr -d ' ')
find "$run" -mindepth 1 -maxdepth 1 ! -path "$stage" ! -name ledger.md -exec rm -rf {} +
mv "$stage"/* "$run"/
rmdir "$stage"
after_kb=$(du -sk "$run" | cut -f1)

paths=()
for k in "${kept[@]}"; do paths+=("$run/$k"); done
echo "KEPT ${paths[*]} cleared=$removed freed_mb=$(((before_kb - after_kb) / 1024))"

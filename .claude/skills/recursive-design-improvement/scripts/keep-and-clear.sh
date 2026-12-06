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
refuse() { echo "KEEP_ERROR $*" >&2; exit 2; }
# The run folder must be a real directory directly under <repo>/.tmp/rdi/, reached through no link: neither .tmp, nor
# rdi, nor the run folder may be a symbolic link, and the path may not climb with `..`.
case "/$1/" in */../*) refuse "a run folder path may not contain '..': $1" ;; esac
# The folder itself, by its real parent and its own name, so `alias/.` or `alias//` cannot hide a link.
name=$(basename "$1")
parent=$(cd "$(dirname "$1")" 2>/dev/null && pwd -P) || refuse "no such folder: $1"
[[ -n $1 && $name != . && $name != .. && -d $parent/$name && ! -L $parent/$name ]] || refuse "not a real directory: $1"
repo=$(cd "$(git -C "$here" rev-parse --show-toplevel)" && pwd -P)
[[ ! -L $repo/.tmp && ! -L $repo/.tmp/rdi && -d $repo/.tmp/rdi ]] || refuse "$repo/.tmp/rdi is missing or a link"
run=$(cd "$1" && pwd -P)
name=$(basename "$run")
[[ $run == "$repo/.tmp/rdi/$name" && $name != .* ]] || refuse "refusing to clear anything but a run folder directly under $repo/.tmp/rdi: $run"
for f in "${@:2}"; do
  [[ -f $f ]] || { echo "KEEP_ERROR missing image: $f" >&2; exit 2; }
done

before_kb=$(du -sk "$run" | cut -f1)
removed=$(find "$run" -mindepth 1 -type f ! -name ledger.md | wc -l | tr -d ' ')
stage=$(mktemp -d "$run/.keep-XXXXXX")
if [[ $# -eq 2 ]]; then
  cp "$2" "$stage/capture.png"
  kept=(capture.png)
else
  node "$here/before-after.mjs" "$2" "$3" "$stage/before-after.png" >/dev/null
  kept=(before-after.png)
fi

# Names, not paths, so no character of the checkout's own path is read as a pattern.
find "$run" -mindepth 1 -maxdepth 1 ! -name "$(basename "$stage")" ! -name ledger.md -exec rm -rf {} +
mv "$stage"/* "$run"/
rmdir "$stage"
after_kb=$(du -sk "$run" | cut -f1)

paths=()
for k in "${kept[@]}"; do paths+=("$run/$k"); done
echo "KEPT ${paths[*]} cleared=$removed freed_mb=$(((before_kb - after_kb) / 1024))"

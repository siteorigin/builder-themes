#!/usr/bin/env bash
# One read-only Codex call for /new-theme: the prompt on stdin, the answer in <out>, its transcript in <out minus .out>.log,
# and its exit status in <out>.exit once it has finished (wait for that file; never write it by hand).
#
#   bash .claude/skills/new-theme/scripts/codex.sh <out.out> [--schema <file.json>] [--effort high|max] [--image <png>]... < prompt.md
#
# Launch it in the background and wait for <out>.exit. An empty <out> or a non-zero exit is a failed call: read the log,
# retry once, then go on without it and record the gap in the run ledger.
set -uo pipefail

usage() { sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; }
[ $# -ge 1 ] || usage
out="$1"; shift
case "$out" in *.out) ;; *) echo "The answer's file must end in .out: $out" >&2; exit 2 ;; esac
mkdir -p "$(dirname "$out")" || exit 2
rm -f "$out" "$out.exit"
# From here every exit, a mistaken argument included, leaves its status where the caller is waiting for it.
trap 'echo $? >"$out.exit"' EXIT
schema=""; effort="high"; images=()
while [ $# -gt 0 ]; do
  case "$1" in --schema|--effort|--image) [ $# -ge 2 ] || { echo "$1 needs a value." >&2; exit 2; } ;; esac
  case "$1" in
    --schema) schema="$2"; shift 2 ;;
    --effort) effort="$2"; shift 2 ;;
    --image) images+=(-i "$2"); shift 2 ;;
    *) echo "Unknown argument: $1" >&2; exit 2 ;;
  esac
done
[ "${#images[@]}" -le 60 ] || { echo "At most 30 images a call: tile them into sheets." >&2; exit 2; }
command -v codex >/dev/null || { echo "codex is not installed: npm install -g @openai/codex, then codex login." >&2; exit 127; }
repo="$(git rev-parse --show-toplevel)" || exit 2
# Images first: `-i` takes several values, so an option after them, not the `-` that reads stdin, ends the list.
args=(exec ${images[@]+"${images[@]}"} -m gpt-6.2-sol -c "model_reasoning_effort=\"$effort\"" -s read-only -C "$repo" --ephemeral)
[ -n "$schema" ] && args+=(--output-schema "$schema")
codex "${args[@]}" - >"$out" 2>"${out%.out}.log"

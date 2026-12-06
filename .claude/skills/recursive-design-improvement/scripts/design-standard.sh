#!/usr/bin/env bash
# The standard a review is scored against, cut verbatim from docs/DESIGN.md at run time so the brief never drifts
# from the document: theme-level and component-level rules, §2 House taste, §5, §6 and §7.
#
# Usage: design-standard.sh [out.md]   -> writes the sections (stdout without a path) and prints
#                                         STANDARD <path> sections=<n> design_md=<blob sha>
set -euo pipefail

here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
repo=$(git -C "$here" rev-parse --show-toplevel)
doc="$repo/docs/DESIGN.md"
[[ -f $doc ]] || { echo "STANDARD_ERROR missing $doc" >&2; exit 2; }

# Each wanted heading runs until the next heading of the same or a higher level.
cut() {
  awk '
    function level(line) { match(line, /^#+/); return RLENGTH }
    BEGIN {
      want["### Theme-level and component-level rules"] = 1
      want["### House taste"] = 1
      want["## 5. Judged inside each theme"] = 1
      want["## 6. Anti-patterns: the placeholder look"] = 1
      want["## 7. Measuring it: the review rubric"] = 1
    }
    /^#+ / {
      if (on && level($0) <= depth) on = 0
      if ($0 in want) { on = 1; depth = level($0); found++ }
    }
    on && $0 != "---" { print }
    END { if (found != 5) { print "STANDARD_ERROR found " found " of 5 sections in DESIGN.md: a heading was renamed" > "/dev/stderr"; exit 3 } }
  ' "$doc"
}

sha=$(git -C "$repo" hash-object "$doc")
if [[ $# -ge 1 ]]; then
  mkdir -p "$(dirname "$1")"
  { echo "<!-- docs/DESIGN.md at blob $sha -->"; cut; } >"$1"
  echo "STANDARD $1 sections=5 design_md=$sha"
else
  echo "<!-- docs/DESIGN.md at blob $sha -->"
  cut
fi

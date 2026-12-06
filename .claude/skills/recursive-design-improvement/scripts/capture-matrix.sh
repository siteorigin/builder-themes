#!/usr/bin/env bash
# One round's captures for a subject, across the hosts it is judged on, through the repository's own `npm run capture`,
# into <round-dir>; then the mechanical gate on every measurements.json it wrote. Never clears anything: each capture
# goes into its own new folder under <round-dir>.
#
# Usage:
#   capture-matrix.sh component <theme> <componentId> <round-dir> [--hosts a,b] [--states] [--widths 360,768,1280]
#       <round-dir>/native/ (the component on its own theme) and <round-dir>/on-<host>/ for each host.
#   capture-matrix.sh kit <theme> <kitId> <round-dir> [--variations v1,v2] [--states] [--widths ...]
#       <round-dir>/default/ (the kit's own look, with its header and footer) and <round-dir>/<variation>/ for each.
#   capture-matrix.sh showcase <theme> <round-dir> [--widths ...]
#       <round-dir>/showcase/: every component of the theme on the showcase's pages, with the shell.
#   capture-matrix.sh foreign <theme> <round-dir> [--from foundation] [--widths 360,1280] [componentId ...]
#       <round-dir>/foreign-<from>/<componentId>/: another theme's components (all of them, or those named) on this
#       theme's site, which proves the theme hosts components that are not its own.
#   capture-matrix.sh check [--allow <regex>] <measurements.json>...
#       The gate alone. Fails on horizontal overflow at any width, and on a touch target under 44 px at 360 px (links in
#       running text excepted). --allow takes a regex of "<case>: <target text>" entries a person or the ledger has
#       accepted, with the reason recorded there.
#
# Prints a CAPTURED line per capture (folder, cases, PNGs) and one GATE line: GATE ok … or GATE fail …, exit 1 on fail.
set -euo pipefail

here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
repo=$(git -C "$here" rev-parse --show-toplevel)
usage() {
  sed -n '5,23p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//' >&2
  exit 2
}
[[ $# -ge 1 ]] || usage
mode=$1
shift

check() {
  local allow=''
  if [[ ${1:-} == --allow ]]; then allow=$2; shift 2; fi
  [[ $# -ge 1 ]] || usage
  node - "$allow" "$@" <<'JS'
const fs = require('fs');
const [allow, ...files] = process.argv.slice(2);
const allowed = allow ? new RegExp(allow) : null;
const failures = [];
let cases = 0;
for (const file of files) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  const all = raw.cases ?? raw;
  const label = raw.siteTheme && raw.siteTheme !== raw.sourceTheme ? `${raw.sourceTheme} on ${raw.siteTheme}` : file.split('/').slice(-2, -1)[0];
  for (const [name, m] of Object.entries(all)) {
    cases++;
    const add = (what) => { if (!allowed || !allowed.test(`${name}: ${what}`)) failures.push(`${label} ${name}: ${what}`); };
    if (m.overflow > 0) add(`overflow ${m.overflow}px (${(m.offenders || []).join(', ')})`);
    if (/--360$/.test(name)) for (const s of m.small || []) if (!s.prose) add(`target "${s.text}" ${s.width}x${s.height}`);
  }
}
if (failures.length) {
  console.log(`GATE fail files=${files.length} cases=${cases} failures=${failures.length}`);
  for (const f of failures.slice(0, 40)) console.log(`  ${f}`);
  if (failures.length > 40) console.log(`  … ${failures.length - 40} more`);
  process.exit(1);
}
console.log(`GATE ok files=${files.length} cases=${cases}`);
JS
}

# One `npm run capture` into a new folder, verified by counting what it wrote against measurements.json.
capture() {
  local out=$1
  shift
  [[ ! -e $out ]] || { echo "MATRIX_ERROR $out already exists: each round captures into a new folder" >&2; exit 2; }
  mkdir -p "$(dirname "$out")"
  local log="$out.log"
  if ! (cd "$repo" && npm run --silent capture -- "$@" --out "$out") >"$log" 2>&1; then
    echo "MATRIX_ERROR capture failed: npm run capture -- $* (see $log)" >&2
    tail -5 "$log" >&2
    exit 1
  fi
  local pngs expected
  pngs=$(find "$out" -maxdepth 1 -name '*.png' | wc -l | tr -d ' ')
  expected=$(node -e 'const m=require(process.argv[1]); process.stdout.write(String(Object.keys(m.cases ?? m).length))' "$out/measurements.json")
  if [[ $pngs -lt $expected || $expected -eq 0 ]]; then
    echo "MATRIX_ERROR $out holds $pngs PNGs for $expected measured cases" >&2
    exit 1
  fi
  local stood
  stood=$(grep -o 'stood in as no-ops: .*' "$log" || true)
  echo "CAPTURED $out cases=$expected pngs=$pngs${stood:+ · $stood}"
  written+=("$out/measurements.json")
}

opt() { # opt <name> <default> "$@": the value after --<name>
  local name=$1 fallback=$2
  shift 2
  while [[ $# -gt 0 ]]; do
    if [[ $1 == "--$name" ]]; then echo "${2:-}"; return; fi
    shift
  done
  echo "$fallback"
}
has() { local name=$1; shift; for a in "$@"; do [[ $a == "--$name" ]] && return 0; done; return 1; }
abs() { mkdir -p "$1" && (cd "$1" && pwd); }
written=()

case $mode in
  check)
    check "$@"
    exit
    ;;
  component)
    [[ $# -ge 3 ]] || usage
    theme=$1 id=$2 round=$(abs "$3")
    shift 3
    widths=$(opt widths 360,768,1280 "$@")
    states=()
    has states "$@" && states=(--states)
    capture "$round/native" --theme "$theme" --component "$id" --widths "$widths" ${states[@]+"${states[@]}"}
    IFS=, read -r -a hosts <<<"$(opt hosts '' "$@")"
    for host in ${hosts[@]+"${hosts[@]}"}; do
      [[ -n $host && $host != "$theme" ]] || continue
      capture "$round/on-$host" --theme "$theme" --site "$host" --component "$id" --widths "$widths" ${states[@]+"${states[@]}"}
    done
    ;;
  kit)
    [[ $# -ge 3 ]] || usage
    theme=$1 kit=$2 round=$(abs "$3")
    shift 3
    widths=$(opt widths 360,768,1280 "$@")
    states=()
    has states "$@" && states=(--states)
    capture "$round/default" --theme "$theme" --starter "$kit" --shell --widths "$widths" ${states[@]+"${states[@]}"}
    IFS=, read -r -a variations <<<"$(opt variations '' "$@")"
    for v in ${variations[@]+"${variations[@]}"}; do
      [[ -n $v ]] || continue
      capture "$round/$v" --theme "$theme" --starter "$kit" --shell --variation "$v" --widths "$widths" ${states[@]+"${states[@]}"}
    done
    ;;
  showcase)
    [[ $# -ge 2 ]] || usage
    theme=$1 round=$(abs "$2")
    shift 2
    capture "$round/showcase" --theme "$theme" --starter showcase --shell --widths "$(opt widths 360,768,1280 "$@")"
    ;;
  foreign)
    [[ $# -ge 2 ]] || usage
    theme=$1 round=$(abs "$2")
    shift 2
    from=$(opt from foundation "$@")
    widths=$(opt widths 360,1280 "$@")
    ids=()
    while [[ $# -gt 0 ]]; do
      case $1 in
        --from | --widths) shift 2 ;;
        *) ids+=("$1"); shift ;;
      esac
    done
    if [[ ${#ids[@]} -eq 0 ]]; then
      while IFS= read -r id; do [[ $id == shell.* ]] || ids+=("$id"); done < <(node -e 'process.stdout.write(require(process.argv[1]).join("\\n") + "\\n")' "$repo/themes/$from/components/order.json")
    fi
    for id in ${ids[@]+"${ids[@]}"}; do
      capture "$round/foreign-$from/$id" --theme "$from" --site "$theme" --component "$id" --widths "$widths"
    done
    ;;
  *)
    usage
    ;;
esac

[[ ${#written[@]} -gt 0 ]] || { echo "MATRIX_ERROR nothing was captured" >&2; exit 1; }
check "${written[@]}"

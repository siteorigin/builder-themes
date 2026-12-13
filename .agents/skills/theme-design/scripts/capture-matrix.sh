#!/usr/bin/env bash
# One round's captures for a subject, across the hosts it is judged on, through the repository's own `npm run capture`,
# into <round-dir>; then the mechanical gate on every measurements.json it wrote. Never clears anything: each capture
# goes into its own new folder under <round-dir>.
#
# Usage:
#   capture-matrix.sh component <theme> <componentId> <round-dir> [--hosts a,b] [--states] [--widths 360,768,1280]
#       <round-dir>/native/ (the component on its own theme) and <round-dir>/on-<host>/ for each host.
#   capture-matrix.sh kit <theme> <kitId> <round-dir> [--variations v1,v2] [--states] [--widths ...]
#       <round-dir>/default/ (the kit as it ships, with its header and footer) and <round-dir>/<variation>/ for each;
#       `none` is the theme's own look, for a kit that ships in a variation. A look the kit already ships in is skipped.
#   capture-matrix.sh showcase <theme> <round-dir> [--widths ...]
#       <round-dir>/showcase/: every component of the theme on the showcase's pages, with the shell.
#   capture-matrix.sh foreign <theme> <round-dir> [--from foundation] [--widths 360,1280] [componentId ...]
#       <round-dir>/foreign-<from>/<componentId>/: another theme's components (all of them, or those named) on this
#       theme's site, which proves the theme hosts components that are not its own.
#   capture-matrix.sh check [--allow <regex>] <measurements.json>...
#       The gate alone. Fails on a measurements file with no cases or a case missing its measures, on horizontal
#       overflow at any width, on a picture that failed to load, on a file the page asked for that was not served, and on
#       a touch target under 44 px at phone widths (under 600 px; links in running text excepted). Says so when no phone
#       width was captured. --allow takes a regex of "<case>: <what>" entries a person or the ledger has accepted, with
#       the reason recorded there.
#
# Prints a CAPTURED line per capture (folder, cases, PNGs) and one GATE line: GATE ok … or GATE fail …, exit 1 on fail.
set -euo pipefail

here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
repo=$(cd "$(git -C "$here" rev-parse --show-toplevel)" && pwd -P)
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
const path = require('path');
const [allow, ...files] = process.argv.slice(2);
const allowed = allow ? new RegExp(allow) : null;
const failures = [];
const notes = [];
let cases = 0;
for (const file of files) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  const label = raw.siteTheme && raw.siteTheme !== raw.sourceTheme ? `${raw.sourceTheme} on ${raw.siteTheme}` : file.split('/').slice(-2, -1)[0];
  const all = raw.cases && typeof raw.cases === 'object' ? raw.cases : {};
  if (!Object.keys(all).length) failures.push(`${label}: no measured cases in ${file}`);
  // Every case at every width the capture says it took, each with its photograph.
  const widths = Array.isArray(raw.widths) ? raw.widths : [];
  if (!widths.length) failures.push(`${label}: no widths recorded in ${file}`);
  // The cases the capture set out to take, so one missing at every width is missed too.
  const names = new Set(Array.isArray(raw.caseNames) ? raw.caseNames : []);
  if (!names.size) failures.push(`${label}: no case names recorded in ${file}`);
  for (const k of Object.keys(all)) names.add(k.replace(/--\d+$/, ''));
  for (const n of names) for (const w of widths) if (!Object.hasOwn(all, `${n}--${w}`)) failures.push(`${label} ${n}: no measures at ${w}px`);
  for (const k of Object.keys(all)) {
    const png = path.join(path.dirname(file), `${k}.png`);
    if (!fs.existsSync(png) || !fs.statSync(png).isFile()) failures.push(`${label} ${k}: no photograph`);
  }
  if (!widths.some((w) => w < 600)) notes.push(`${label}: no phone width captured, so touch targets went unchecked`);
  for (const path of raw.notServed || []) if (!allowed || !allowed.test(`not served: ${path}`)) failures.push(`${label}: not served ${path}`);
  for (const [name, m] of Object.entries(all)) {
    cases++;
    const add = (what) => { if (!allowed || !allowed.test(`${name}: ${what}`)) failures.push(`${label} ${name}: ${what}`); };
    if (!m || typeof m.overflow !== 'number' || !Array.isArray(m.small)) { failures.push(`${label} ${name}: measures missing`); continue; }
    if (m.overflow > 0) add(`overflow ${m.overflow}px (${(m.offenders || []).join(', ')})`);
    for (const src of m.brokenImages || []) add(`picture did not load ${src}`);
    if (Number(name.split('--').pop()) < 600) for (const s of m.small) if (!s.prose) add(`target "${s.text}" ${s.width}x${s.height}`);
  }
}
for (const n of notes) console.log(`  note: ${n}`);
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
  local log="$out.log"
  [[ $out == "$repo"/* ]] || { echo "MATRIX_ERROR $out is outside the checkout ($repo): capture writes only inside it" >&2; exit 2; }
  [[ ! -e $out && ! -L $out && ! -e $log && ! -L $log ]] || { echo "MATRIX_ERROR $out (or its log) already exists: each round captures into a new folder" >&2; exit 2; }
  mkdir -p "$(dirname "$out")"
  if ! (cd "$repo" && npm run --silent capture -- "$@" --out "$out") >"$log" 2>&1; then
    echo "MATRIX_ERROR capture failed: npm run capture -- $* (see $log)" >&2
    tail -5 "$log" >&2
    exit 1
  fi
  # Every measured case has its own photograph, by name; hover and focus shots are counted apart.
  local counts expected pngs
  if ! counts=$(node -e '
    const fs = require("fs"), path = require("path");
    const dir = process.argv[1];
    const keys = Object.keys(JSON.parse(fs.readFileSync(path.join(dir, "measurements.json"), "utf8")).cases || {});
    const lost = keys.filter((k) => !fs.existsSync(path.join(dir, k + ".png")));
    if (!keys.length || lost.length) { console.error("no photograph for: " + (lost.join(", ") || "any case")); process.exit(1); }
    const states = fs.readdirSync(dir).filter((f) => /--(hover|focus)\.png$/.test(f)).length;
    console.log(keys.length + " " + (keys.length + states));
  ' "$out"); then
    echo "MATRIX_ERROR $out: a measured case has no photograph" >&2
    exit 1
  fi
  read -r expected pngs <<<"$counts"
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
# Physical paths, as Node sees them (on macOS /var is /private/var).
abs() { mkdir -p "$1" && (cd "$1" && pwd -P); }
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
    # The look the kit ships in (its own variation, or `none`), so a variation asked for that is the same look is skipped.
    shipped=$(node -e 'const v = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).variation; process.stdout.write(v || "none")' "$round/default/measurements.json")
    IFS=, read -r -a variations <<<"$(opt variations '' "$@")"
    for v in ${variations[@]+"${variations[@]}"}; do
      [[ -n $v ]] || continue
      if [[ $v == "$shipped" ]]; then echo "SKIPPED $v: the kit ships in that look (default/)"; continue; fi
      if [[ $v == none ]]; then
        capture "$round/none" --theme "$theme" --starter "$kit" --shell --no-variation --widths "$widths" ${states[@]+"${states[@]}"}
      else
        capture "$round/$v" --theme "$theme" --starter "$kit" --shell --variation "$v" --widths "$widths" ${states[@]+"${states[@]}"}
      fi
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
      list=$(node -e 'process.stdout.write(require(process.argv[1]).join("\n") + "\n")' "$repo/themes/$from/components/order.json") ||
        { echo "MATRIX_ERROR could not read $repo/themes/$from/components/order.json" >&2; exit 2; }
      while IFS= read -r id; do [[ -z $id || $id == shell.* ]] || ids+=("$id"); done <<<"$list"
      [[ ${#ids[@]} -gt 0 ]] || { echo "MATRIX_ERROR $from lists no components" >&2; exit 2; }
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

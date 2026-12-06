#!/usr/bin/env bash
# One Codex design review: stateless, read-only, the brief on stdin, the captures attached, the answer held to
# references/review.schema.json.
#
# Usage: codex-review.sh run   <out.json> <effort> <prompt.md> [image.png ...]
#          The call itself. Launch it in the background (Claude Code: run_in_background) and wait with `wait`.
#          Writes <out.json> (the answer), <out>.log (Codex's transcript), <out>.pid while it runs, and <out>.exit
#          (its status) on every exit once <out.json> is named, the last thing it writes.
#          Exit 3 when Codex succeeded but its answer isn't the schema's JSON, 4 when it wrote no answer.
#        codex-review.sh wait  <out.json> [seconds]
#          Sleeps until <out>.exit exists or the seconds (default 300, at most 540) pass, then prints one of
#            REVIEW_DONE exit=0 score=<x> findings=<n> ...   (exit 0: a valid answer)
#            REVIEW_DONE exit=<n> ...                          (exit <n>: the call failed or its answer is invalid)
#            REVIEW_PENDING <elapsed>s                         (exit 0: still running; run wait again)
#            REVIEW_DEAD                                       (exit 5: no status and its process is gone; run it again)
#            REVIEW_MISSING                                    (exit 6: no status and no process record: never started)
#        codex-review.sh probe <image.png> <prompt.md> <out.txt>
#          The vision probe: the image alone in an empty folder (so a blind model has no source to read instead),
#          at low effort, in the foreground. Grade the answer yourself.
#
# Environment: RDI_CODEX_MODEL (default gpt-6.2-sol). At most 30 images a call; tile with sheet.sh past that.
set -euo pipefail

here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
schema="$here/../references/review.schema.json"
model=${RDI_CODEX_MODEL:-gpt-6.2-sol}
repo=$(git -C "$here" rev-parse --show-toplevel)
usage() {
  sed -n '2,17p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//' >&2
  exit 2
}
[[ $# -ge 2 ]] || usage
cmd=$1
shift

# The answer checked against the schema with the repository's own ajv; prints a one-line summary.
summary() {
  local file
  file=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
  (cd "$repo" && node -e '
    const fs = require("fs");
    const Ajv = require("ajv").default;
    const [file, schemaFile] = process.argv.slice(1);
    let review;
    try { review = JSON.parse(fs.readFileSync(file, "utf8")); } catch { console.log("invalid: not JSON"); process.exit(3); }
    const validate = new Ajv({ allErrors: true, strict: false }).compile(JSON.parse(fs.readFileSync(schemaFile, "utf8")));
    if (!validate(review)) { console.log("invalid: " + validate.errors.slice(0, 3).map((e) => `${e.instancePath || "/"} ${e.message}`).join("; ")); process.exit(3); }
    console.log(`score=${review.score} findings=${review.findings.length} gates=${review.gates.length} nothing_left=${review.nothing_left}`);
  ' "$file" "$schema")
}

case $cmd in
  run)
    [[ $# -ge 3 ]] || usage
    out=$1 effort=$2 prompt=$3
    shift 3
    # From here on every exit leaves a status beside the answer, so `wait` never waits on a call that already ended. The
    # status is written whole (to a temporary file, then moved) before the process record goes.
    trap 'code=$?; t=$(mktemp "$out.exit.XXXXXX") && echo "$code" >"$t" && mv -f "$t" "$out.exit"; rm -f "$out.pid"' EXIT
    rm -f "$out.exit" "$out.pid"
    mkdir -p "$(dirname "$out")"
    echo $$ >"$out.pid"
    [[ $effort =~ ^(low|medium|high|xhigh|max)$ ]] || { echo "REVIEW_ERROR effort must be low|medium|high|xhigh|max" >&2; exit 2; }
    [[ -f $prompt ]] || { echo "REVIEW_ERROR missing prompt: $prompt" >&2; exit 2; }
    [[ $# -le 30 ]] || { echo "REVIEW_ERROR $# images: at most 30 a call; tile them with sheet.sh" >&2; exit 2; }
    images=()
    for f in "$@"; do
      [[ -f $f ]] || { echo "REVIEW_ERROR missing image: $f" >&2; exit 2; }
      images+=("--image=$(cd "$(dirname "$f")" && pwd)/$(basename "$f")")
    done
    status=0
    # Removed, not written through: an old answer or log here may be a link.
    rm -f "$out" "${out%.json}.log"
    # The final message alone goes to <out.json> (-o); stdout and the transcript go to the log.
    codex exec -m "$model" -c model_reasoning_effort="$effort" -s read-only -C "$repo" --ephemeral \
      --output-schema "$schema" -o "$out" ${images[@]+"${images[@]}"} - <"$prompt" >"${out%.json}.log" 2>&1 || status=$?
    [[ $status -ne 0 || -s $out ]] || status=4
    if [[ $status -eq 0 ]] && ! summary "$out" >/dev/null; then status=3; fi
    exit "$status"
    ;;
  wait)
    out=$1 limit=${2:-300}
    [[ $limit =~ ^[0-9]+$ ]] || usage
    ((limit > 540)) && limit=540
    start=$SECONDS
    until [[ -f $out.exit ]] || ((SECONDS - start >= limit)); do sleep $((limit < 15 ? limit : 15)); done
    # Read the process record first: a call that ends between the two reads then shows its status, not "missing".
    had_pid=0
    [[ -f $out.pid ]] && had_pid=1
    if [[ -f $out.exit ]]; then
      code=$(cat "$out.exit")
      if [[ $code == 0 ]] && line=$(summary "$out"); then echo "REVIEW_DONE exit=0 $line"; exit 0; fi
      [[ $code == 0 ]] && code=3
      echo "REVIEW_DONE exit=$code $(summary "$out" 2>/dev/null || true) (read ${out%.json}.log)"
      exit "$code"
    elif [[ -f $out.pid ]] && ! kill -0 "$(cat "$out.pid")" 2>/dev/null; then
      echo "REVIEW_DEAD (no status and process $(cat "$out.pid") is gone; run it again)"
      exit 5
    elif [[ ! -f $out.pid && $had_pid == 0 && ! -f $out.exit ]]; then
      echo "REVIEW_MISSING (no status and no process record for $out: it never started; read its launch output)"
      exit 6
    else
      echo "REVIEW_PENDING $((SECONDS - start))s"
    fi
    ;;
  probe)
    [[ $# -eq 3 ]] || usage
    image=$1 prompt=$2 out=$3
    [[ -f $image && -f $prompt ]] || { echo "REVIEW_ERROR missing image or prompt" >&2; exit 2; }
    alone=$(mktemp -d "${TMPDIR:-/tmp}/rdi-probe.XXXXXX")
    trap 'rm -rf "$alone"' EXIT
    cp "$image" "$alone/capture.png"
    mkdir -p "$(dirname "$out")"
    codex exec -m "$model" -c model_reasoning_effort="low" -s read-only -C "$alone" --skip-git-repo-check --ephemeral \
      "--image=$alone/capture.png" - <"$prompt" >"$out" 2>"$out.log"
    echo "PROBE $out"
    ;;
  *)
    usage
    ;;
esac

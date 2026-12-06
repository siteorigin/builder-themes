#!/usr/bin/env bash
# Undo points for a recursive-design-improvement run, kept out of the branch history.
# A checkpoint snapshots the whole working tree (tracked, modified, and untracked-but-not-ignored)
# into a commit object stored under refs/rdi/<slug>/<label>. It never touches HEAD,
# the index, or the branch, it never shows in `git log`, and `git push` never sends it.
#
# Usage: checkpoint.sh save    <slug> <label>              -> CHECKPOINT <label> <sha> <ref>
#        checkpoint.sh diff    <slug> <label> [diff args]  -> git diff from the checkpoint to the working tree
#        checkpoint.sh restore <slug> <label> [paths...]   -> put those paths (default: every changed path) back
#        checkpoint.sh list    <slug>
#        checkpoint.sh drop    <slug>                      -> delete every checkpoint of this run
set -euo pipefail

usage() {
  echo "usage: checkpoint.sh save|diff|restore <slug> <label> [...] | list|drop <slug>" >&2
  exit 2
}

[[ $# -ge 2 ]] || usage
cmd=$1 slug=$2
shift 2
[[ $slug =~ ^[A-Za-z0-9._-]+$ ]] || { echo "CHECKPOINT_ERROR bad slug: $slug" >&2; exit 2; }

root=$(git rev-parse --show-toplevel)
cd "$root"
rootp=$(pwd -P)
ns="refs/rdi/$slug"

need_label() {
  [[ $# -ge 1 && $1 =~ ^[A-Za-z0-9._-]+$ ]] || { echo "CHECKPOINT_ERROR bad or missing label" >&2; exit 2; }
}

resolve() {
  git rev-parse --verify --quiet "$ns/$1^{commit}" || { echo "CHECKPOINT_ERROR no checkpoint: $ns/$1" >&2; exit 2; }
}

# Tree of the working tree as it stands, built in a throwaway index so the real one is untouched.
# Every step is checked by hand: inside `$(...)` bash 3.2 does not stop on an error, so a failed `git add` would
# otherwise yield HEAD's tree as the snapshot.
snapshot_tree() {
  local tmp tree
  tmp=$(mktemp -d "${TMPDIR:-/tmp}/rdi-index.XXXXXX") || return 1
  if git rev-parse --verify --quiet HEAD >/dev/null; then
    GIT_INDEX_FILE="$tmp/index" git read-tree HEAD || { rm -rf "$tmp"; return 1; }
  else
    GIT_INDEX_FILE="$tmp/index" git read-tree --empty || { rm -rf "$tmp"; return 1; }
  fi
  GIT_INDEX_FILE="$tmp/index" git add -A || { rm -rf "$tmp"; return 1; }
  tree=$(GIT_INDEX_FILE="$tmp/index" git write-tree) || { rm -rf "$tmp"; return 1; }
  rm -rf "$tmp"
  echo "$tree"
}
snapshot() {
  snap=$(snapshot_tree) && [[ -n $snap ]] || { echo "CHECKPOINT_ERROR could not snapshot the working tree" >&2; exit 1; }
}

case $cmd in
  save)
    need_label "$@"
    label=$1
    snapshot
    tree=$snap
    if head=$(git rev-parse --verify --quiet HEAD); then
      sha=$(git commit-tree "$tree" -p "$head" -m "rdi checkpoint $label")
    else
      sha=$(git commit-tree "$tree" -m "rdi checkpoint $label")
    fi
    git update-ref "$ns/$label" "$sha"
    echo "CHECKPOINT $label $sha $ns/$label"
    ;;
  diff)
    need_label "$@"
    ref=$(resolve "$1")
    shift
    snapshot
    git diff "$ref" "$snap" "$@"
    ;;
  restore)
    need_label "$@"
    label=$1
    ref=$(resolve "$label")
    shift
    restored=0 removed=0
    snapshot
    list=$(mktemp "${TMPDIR:-/tmp}/rdi-restore.XXXXXX")
    # Paths the caller names are literal paths, never patterns (`step[1].svelte` names only itself).
    specs=()
    for p in "$@"; do specs+=(":(literal)$p"); done
    git diff -z --name-only --no-renames "$ref" "$snap" -- ${specs[@]+"${specs[@]}"} >"$list" || { rm -f "$list"; echo "CHECKPOINT_ERROR diff failed" >&2; exit 1; }
    # NUL-separated, so a name with a tab or a newline is read whole.
    while IFS= read -r -d '' f; do
      [[ -n $f ]] || continue
      # A name with a line break would be cut short by the folder checks below: left for a person.
      if [[ $f == *$'\n'* ]]; then echo "CHECKPOINT_SKIPPED a path with a line break in its name" >&2; continue; fi
      # A folder now stands where the checkpoint had a file: restoring would delete the folder and everything in it,
      # ignored files included, which no checkpoint saved.
      if [[ -d $f && ! -L $f ]]; then echo "CHECKPOINT_SKIPPED $f (a folder now; move it aside by hand to restore the file)" >&2; continue; fi
      if git cat-file -e "$ref:$f" 2>/dev/null; then
        git restore --source="$ref" --worktree -- ":(literal)$f"
        restored=$((restored + 1))
      elif [[ -e $f || -L $f ]]; then
        # Absent from the checkpoint and present now: the run created it after the checkpoint. Removed only when its
        # folder is still the real folder inside the checkout: a link restored above it would point the removal elsewhere.
        parent=$(dirname "$f")
        [[ $parent == . ]] && want=$rootp || want=$rootp/$parent
        if [[ $(cd "$parent" 2>/dev/null && pwd -P) != "$want" ]]; then
          echo "CHECKPOINT_SKIPPED $f (its folder is now a link; remove it by hand if it should go)" >&2
          continue
        fi
        rm -f -- "$f"
        removed=$((removed + 1))
      fi
    done <"$list"
    rm -f "$list"
    echo "RESTORED from=$label restored=$restored removed=$removed"
    ;;
  list)
    git for-each-ref --format='%(refname:lstrip=3) %(objectname:short) %(creatordate:iso)' "$ns/"
    ;;
  drop)
    n=0
    while IFS= read -r r; do
      [[ -n $r ]] || continue
      git update-ref -d "$r"
      n=$((n + 1))
    done < <(git for-each-ref --format='%(refname)' "$ns/")
    echo "DROPPED $n checkpoints under $ns"
    ;;
  *)
    usage
    ;;
esac

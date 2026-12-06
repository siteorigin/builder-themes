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
ns="refs/rdi/$slug"

need_label() {
  [[ $# -ge 1 && $1 =~ ^[A-Za-z0-9._-]+$ ]] || { echo "CHECKPOINT_ERROR bad or missing label" >&2; exit 2; }
}

resolve() {
  git rev-parse --verify --quiet "$ns/$1^{commit}" || { echo "CHECKPOINT_ERROR no checkpoint: $ns/$1" >&2; exit 2; }
}

# Tree of the working tree as it stands, built in a throwaway index so the real one is untouched.
snapshot_tree() {
  local tmp
  tmp=$(mktemp -d "${TMPDIR:-/tmp}/rdi-index.XXXXXX")
  if git rev-parse --verify --quiet HEAD >/dev/null; then
    GIT_INDEX_FILE="$tmp/index" git read-tree HEAD
  else
    GIT_INDEX_FILE="$tmp/index" git read-tree --empty
  fi
  GIT_INDEX_FILE="$tmp/index" git add -A
  GIT_INDEX_FILE="$tmp/index" git write-tree
  rm -rf "$tmp"
}

case $cmd in
  save)
    need_label "$@"
    label=$1
    tree=$(snapshot_tree)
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
    git diff "$ref" "$(snapshot_tree)" "$@"
    ;;
  restore)
    need_label "$@"
    label=$1
    ref=$(resolve "$label")
    shift
    restored=0 removed=0
    while IFS= read -r f; do
      [[ -n $f ]] || continue
      if git cat-file -e "$ref:$f" 2>/dev/null; then
        git restore --source="$ref" --worktree -- "$f"
        restored=$((restored + 1))
      elif [[ -e $f || -L $f ]]; then
        # Absent from the checkpoint and present now: the run created it after the checkpoint.
        rm -f -- "$f"
        removed=$((removed + 1))
      fi
    done < <(git diff --name-only --no-renames "$ref" "$(snapshot_tree)" -- "$@")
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

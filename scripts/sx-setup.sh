#!/bin/sh
# spotexec's [setup] step (.spotexec.toml): puts the `builder` submodule on the runner.
#
# spotexec syncs the files Git tracks and leaves submodules out, so a slot has no `builder/`. The Builder is public:
# fetch the commit this checkout pins (the same as CI's `git submodule update --init --depth 1`) and check it out.
# Idempotent: a slot that already holds that commit (a run before this one, or a checkout where `npm run setup` ran)
# does nothing.
set -eu

root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"

pin=$(git rev-parse HEAD:builder)
url=$(git config -f .gitmodules submodule.builder.url)

# `git -C builder` climbs to this repository when builder/ is empty, so ask for its own top level.
top=$(git -C builder rev-parse --show-toplevel 2>/dev/null || true)
have=
[ "$top" = "$root/builder" ] && have=$(git -C builder rev-parse HEAD)

# The pinned commit is there and its files are all in place: nothing to do. (A sync can empty the folder and leave .git.)
if [ "$have" = "$pin" ] && git -C builder diff --quiet HEAD --; then
  exit 0
fi

# A checkout whose submodule is registered (`npm run setup`) gets it the usual way; a slot has no .git to register it in.
if [ -f builder/.git ]; then
  git submodule update --init --checkout -- builder
  exit 0
fi

mkdir -p builder
[ -d builder/.git ] || git -C builder init -q
if [ "$have" != "$pin" ]; then
  git -C builder fetch -q --depth 1 "$url" "$pin"
fi
git -C builder checkout -q --force "$pin"
git -C builder reset -q --hard "$pin"
test "$(git -C builder rev-parse HEAD)" = "$pin"

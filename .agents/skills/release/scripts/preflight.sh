#!/usr/bin/env bash
# Everything a release run needs that can be checked before it starts, read-only: the commit it would sign, the
# workflow on develop, the theme-release environment's guard and key ID, the pinned Studio's trust, runs already going,
# and the versions against the live catalogue. Prints one line per check and exits 1 if any fails.
#
#   bash .agents/skills/release/scripts/preflight.sh
#
# It reads no secret. The environment's variables (key IDs, the catalogue URL) are not secrets.
set -uo pipefail
root=$(git rev-parse --show-toplevel) || exit 1
cd "$root" || exit 1
out="$root/.tmp/release"
mkdir -p "$out"

failed=0
ok() { printf 'ok    %s\n' "$1"; }
bad() { printf 'FAIL  %s\n' "$1"; failed=1; }
note() { printf 'note  %s\n' "$1"; }

repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner 2>/dev/null) || { bad "gh is not signed in, or this is not a GitHub checkout"; exit 1; }
[ "$repo" = siteorigin/studio-themes ] && ok "repository $repo" || bad "this checkout is $repo, not siteorigin/studio-themes"

# The commit: a dispatch on develop builds origin/develop's head, so that is what is checked here.
git fetch -q origin develop || bad "could not fetch origin/develop"
head=$(git rev-parse HEAD)
develop=$(git rev-parse origin/develop)
if [ "$head" = "$develop" ]; then ok "HEAD is origin/develop ($develop)"; else bad "HEAD ($head) is not origin/develop ($develop): check out develop and pull"; fi
if [ -z "$(git status --porcelain)" ]; then ok "working tree clean"; else bad "working tree has changes (git status): the checks must run on the commit itself"; fi
if [ "$(git -C studio rev-parse HEAD 2>/dev/null)" = "$(git rev-parse HEAD:studio)" ]; then ok "studio/ at the pinned commit $(git rev-parse --short HEAD:studio)"; else bad "studio/ is not at the pinned commit: npm run setup"; fi
[ -d node_modules ] && ok "node_modules installed" || bad "node_modules missing: npm run setup"

# The workflow on develop: what the dispatch will actually run.
wf=$(git show origin/develop:.github/workflows/sopack.yml 2>/dev/null)
if grep -q 'production:' <<<"$wf"; then ok "sopack.yml on develop takes the production input"; else bad "sopack.yml on develop has no production input"; fi
if grep -q -- '--key-id "$SOPACK_RELEASE_KEY_ID"' <<<"$wf"; then ok "sopack.yml on develop signs under SOPACK_RELEASE_KEY_ID"; else bad "sopack.yml on develop does not pass --key-id \"\$SOPACK_RELEASE_KEY_ID\": it would sign under scripts/sopack.ts's default ID"; fi

# The environment's guard. Its setup is not this skill's to change: a failure here is reported, never fixed.
rules=$(gh api "repos/$repo/environments/theme-release" --jq '[.protection_rules[].type] | join(",")' 2>/dev/null) || rules=""
# No reviewer by design: the signing job runs once the build passes, and develop alone may reach the key (below).
case ",$rules," in *,required_reviewers,*) ok "theme-release requires a reviewer: the signing job will wait for approval" ;; *) ok "theme-release signs without waiting for a reviewer" ;; esac
branches=$(gh api "repos/$repo/environments/theme-release/deployment-branch-policies" --jq '[.branch_policies[] | .type + ":" + .name] | join(",")' 2>/dev/null) || branches=""
[ "$branches" = "branch:develop" ] && ok "theme-release allows develop alone" || bad "theme-release's branch policy is '${branches:-none}', not develop alone: do not release"
# With no reviewer, whatever reaches develop is signed: whether develop takes only pull requests (a ruleset or classic
# branch protection) is reported, never changed.
pr_rule=$(gh api "repos/$repo/rules/branches/develop" --jq '[.[] | select(.type == "pull_request")] | length' 2>/dev/null) || pr_rule=0
pr_classic=$(gh api "repos/$repo/branches/develop/protection" --jq 'if .required_pull_request_reviews then 1 else 0 end' 2>/dev/null) || pr_classic=0
if [ "${pr_rule:-0}" != 0 ] || [ "${pr_classic:-0}" != 0 ]; then ok "develop takes changes only through pull requests"; else note "develop is not protected: anyone who can push to it directly gets that commit signed with the release key"; fi

# The key ID the job signs under, and whether the pinned Studio trusts it.
key_id=$(gh variable get SOPACK_RELEASE_KEY_ID --env theme-release 2>/dev/null) || key_id=""
published=$(npx tsx --tsconfig tsconfig.json .agents/skills/release/scripts/published.ts 2>"$out/published.err") || { bad "could not list the published themes: $(tail -3 "$out/published.err")"; published='{"themes":[],"trustedKeyIds":[]}'; }
printf '%s\n' "$published" >"$out/published.json"
if [ -z "$key_id" ]; then
  bad "theme-release has no SOPACK_RELEASE_KEY_ID variable"
elif jq -e --arg id "$key_id" '.trustedKeyIds | index($id)' <<<"$published" >/dev/null; then
  ok "the pinned Studio trusts $key_id"
else
  bad "the pinned Studio trusts $(jq -r '.trustedKeyIds | join(", ")' <<<"$published"), not $key_id: the signing step would fail (move studio/ to a Studio that trusts it)"
fi
printf '%s\n' "$key_id" >"$out/key-id"

# Themes: what the run would sign. The workflow releases every published theme; it takes no per-theme input.
count=$(jq '.themes | length' <<<"$published")
[ "$count" -gt 0 ] && ok "published themes: $(jq -r '[.themes[] | .id + "@" + .version] | join(", ")' <<<"$published")" || bad "no published theme"

# Runs already going: two release runs at once would race for the artifacts.
active=$(gh run list -R "$repo" --workflow sopack.yml --event workflow_dispatch --limit 20 --json databaseId,status --jq '[.[] | select(.status != "completed") | .databaseId | tostring] | join(", ")' 2>/dev/null)
[ -z "$active" ] && ok "no release run in progress" || bad "release runs already in progress: $active (finish them, or /release --resume <run-id>)"

# The live catalogue. Its signed file holds the index as base64 canonical JSON in `payload` (Studio's
# SignedCatalogueIndex). A version it already lists is published once: a release of it now must come out as the same
# manifest digest, which the run's verify job checks after signing; verified.mjs then holds the catalogue the run was
# planned on to .tmp/release/catalogue-digests.json.
printf '{}\n' >"$out/catalogue-digests.json"
base=$(gh variable get CATALOGUE_BASE_URL --env theme-release 2>/dev/null) || base=""
if [ -z "$base" ]; then
  bad "theme-release has no CATALOGUE_BASE_URL variable"
else
  code=$(curl -sS -o "$out/catalogue-index.json" -w '%{http_code}' "${base%/}/index.json" 2>/dev/null) || code=000
  case "$code" in
    200)
      if jq -e '.payload | @base64d | fromjson | .themes' "$out/catalogue-index.json" >/dev/null 2>&1; then
        jq '[.payload | @base64d | fromjson | .themes[] | .id as $t | .releases[] | {key: ($t + "@" + .version), value: .digest}] | from_entries' \
          "$out/catalogue-index.json" >"$out/catalogue-digests.json"
        payload=$(jq '.payload | @base64d | fromjson' "$out/catalogue-index.json")
        ok "catalogue index read from ${base%/}/index.json (not verified here; the app and #95's signer verify it)"
        for row in $(jq -r '.themes[] | .id + "@" + .version' <<<"$published"); do
          digest=$(jq -r --arg k "$row" '.[$k] // empty' "$out/catalogue-digests.json")
          # The index lists each theme's current release, keeps the ones it replaced archived, and versions only rise
          # (shared/catalogue.ts).
          release() { jq -r --arg t "${row%@*}" --arg v "${row#*@}" "$1" <<<"$payload"; }
          listed=$(release '[.themes[] | select(.id == $t) | .releases[] | select(.status == "listed") | .version] | join(", ")')
          state=$(release '.themes[] | select(.id == $t) | .releases[] | select(.version == $v) | .status')
          if [ -n "$digest" ] && [ "$state" = archived ]; then
            bad "${row/@/ } is published and archived: the catalogue lists ${listed:-a later version} in its place, and versions only rise"
          elif [ -n "$digest" ]; then
            note "${row/@/ } is already published (manifest ${digest:0:12}): the release run skips it; step 1b (stale.ts) raises its version if it has changed since"
          elif ! newer=$(npx --no-install tsx --tsconfig tsconfig.json .agents/skills/release/scripts/listed-newer.ts "$out/catalogue-digests.json" "${row%@*}" "${row#*@}"); then
            bad "${row/@/ }: could not compare it with the versions the catalogue lists"
          elif [ -n "$newer" ]; then
            bad "${row/@/ } is older than ${newer}, which the catalogue lists: versions only rise"
          else
            ok "${row/@/ } is new to the catalogue${listed:+, replacing $listed, which stays archived for the projects made with it}"
          fi
        done
      else
        bad "${base%/}/index.json is not a signed catalogue index (no readable payload)"
      fi
      ;;
    404) note "no catalogue index at ${base%/}/index.json yet: nothing is published" ;;
    *) bad "the catalogue answered $code for ${base%/}/index.json" ;;
  esac
fi

printf '%s\n' "$develop" >"$out/commit"
exit "$failed"

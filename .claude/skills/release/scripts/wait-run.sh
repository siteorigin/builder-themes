#!/usr/bin/env bash
# Wait for a release run to reach a state someone has to act on, and say which. Polls every 30 seconds, for at most
# --max seconds (default 3000, under the ten-minute-per-call cap only when run in the background).
#
#   bash .claude/skills/release/scripts/wait-run.sh <run-id> [--max 3000]
#
# Prints one last line and exits:
#   0  completed success
#   1  completed with another conclusion (the failed jobs are named)
#   2  waiting: a job waits for the theme-release reviewer
#   3  still running when --max ran out
set -uo pipefail
run=${1:?run id}
max=3000
[ "${2:-}" = --max ] && max=${3:?seconds}
repo=siteorigin/builder-themes
end=$((SECONDS + max))
last=""
while :; do
  view=$(gh run view "$run" -R "$repo" --json status,conclusion,url,jobs 2>/dev/null) || { sleep 30; [ $SECONDS -ge $end ] && { echo "running: could not read run $run"; exit 3; }; continue; }
  status=$(jq -r .status <<<"$view")
  jobs=$(jq -r '[.jobs[] | .name + "=" + (if .status == "completed" then .conclusion else .status end)] | join(", ")' <<<"$view")
  [ "$jobs" != "$last" ] && { echo "$(date -u +%H:%M:%S) $status: $jobs"; last=$jobs; }
  case "$status" in
    completed)
      conclusion=$(jq -r .conclusion <<<"$view")
      if [ "$conclusion" = success ]; then echo "success: $(jq -r .url <<<"$view")"; exit 0; fi
      echo "$conclusion: $(jq -r '[.jobs[] | select(.conclusion != "success" and .conclusion != "skipped") | .name] | join(", ")' <<<"$view") — $(jq -r .url <<<"$view")"
      exit 1
      ;;
    waiting)
      echo "waiting for the theme-release reviewer: $(jq -r .url <<<"$view")"
      exit 2
      ;;
  esac
  [ $SECONDS -ge $end ] && { echo "running: $(jq -r .url <<<"$view")"; exit 3; }
  sleep 30
done

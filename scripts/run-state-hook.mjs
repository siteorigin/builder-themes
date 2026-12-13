#!/usr/bin/env node
// The entry the hooks in .claude/settings.json run (#103). Plain JavaScript, so a session in a checkout that holds no
// new-theme run pays one Node start and one file check, whatever Node it runs: the guards themselves
// (scripts/run-state-hook.ts) load only when `.tmp/new-theme/active` exists.
//
// The checkout is found from the event's `cwd`, not CLAUDE_PROJECT_DIR: a session that moved into a worktree keeps its
// launch directory there. While a run is active a guard that can't load or fails refuses the tool call, and
// `"onFailure": "block"` in settings does the same if this process can't start at all.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

function checkout(from) {
  let dir = resolve(from);
  for (;;) {
    if (existsSync(join(dir, '.git'))) return dir;
    const up = dirname(dir);
    if (up === dir) return undefined;
    dir = up;
  }
}

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  input = {};
}
const event = input.hook_event_name ?? '';
const root = checkout(input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd());

let active;
if (root) {
  try {
    active = readFileSync(join(root, '.tmp', 'new-theme', 'active'), 'utf8').trim() || '(empty marker)';
  } catch (e) {
    // Only a marker that isn't there means no run; one that can't be read is a run the guards can't see.
    active = e && e.code === 'ENOENT' ? undefined : '(unreadable marker)';
  }
}

if (active) {
  try {
    const { run } = await import('./run-state-hook.ts');
    await run(input, root, active);
  } catch (e) {
    const reason = `new-theme run: the run-state hook failed (${e && e.message ? e.message : e}); fix it before going on`;
    if (event === 'PreToolUse') {
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }));
    } else process.stderr.write(reason + '\n');
  }
}

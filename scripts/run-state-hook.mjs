#!/usr/bin/env node
// The entry the hooks in .claude/settings.json run (#103). Plain JavaScript, so a session in a checkout that holds no
// new-theme run pays one Node start and one file check, whatever Node it runs: the guards themselves
// (scripts/run-state-hook.ts) load only when `.tmp/new-theme/active` exists.
//
// The run is found by walking up, from the file a tool would change, the event's `cwd` and the launch directory in
// turn, to the first folder holding `.tmp/new-theme/active`: a session working in a worktree, its Builder submodule or
// a scratch folder still meets the run of the checkout it touches. While a run is active a guard that can't load or
// fails refuses the tool call, and `"onFailure": "block"` in settings does the same if this process can't start at all.

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  input = {};
}
const event = input.hook_event_name ?? '';

/** The first folder up from `from` that holds a run, with its marker: a theme ID, or why it can't be read. */
function find(from) {
  let dir = resolve(from);
  for (;;) {
    try {
      return { root: dir, active: readFileSync(join(dir, '.tmp', 'new-theme', 'active'), 'utf8').trim() || '(empty marker)' };
    } catch (e) {
      // Only a marker that isn't there means no run here; one that can't be read is a run the guards can't see.
      if (e?.code !== 'ENOENT' && e?.code !== 'ENOTDIR') return { root: dir, active: '(unreadable marker)' };
    }
    const up = dirname(dir);
    if (up === dir) return undefined;
    dir = up;
  }
}

const target = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
const base = input.cwd || process.cwd();
const starts = [typeof target === 'string' ? dirname(resolve(base, target)) : undefined, input.cwd, process.env.CLAUDE_PROJECT_DIR, process.cwd()];
let found;
for (const s of starts) if (s && (found = find(s))) break;
const root = found?.root;
const active = found?.active;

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

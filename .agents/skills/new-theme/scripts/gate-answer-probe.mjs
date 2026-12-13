#!/usr/bin/env node
// Logs what a hook sees of an AskUserQuestion call, for the gate-answer check
// (references/gate-answers.md). It decides nothing: it prints no output and exits 0 whatever happens.
//
// Wire it to PreToolUse, PermissionRequest, PostToolUse and PostToolUseFailure with the
// matcher "AskUserQuestion", and to Interrupt and Stop with none. Each event appends one
// JSON line to $GATE_PROBE_LOG, an absolute path (default .tmp/new-theme/gate-probe.jsonl under
// the session's working directory).
//
// PreToolUse runs before the dialog, so the input it sees is the one the model wrote: an
// `answers` or `annotations` field there was pre-filled by the run. A PostToolUse line is matched
// to its PreToolUse by session and tool_use_id, and records facts, not provenance: whether the
// call was pre-filled, and whether the answers changed from the pre-filled ones. A dismissed
// dialog fires neither PostToolUse event: it fires Interrupt.

import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const rows = (file) => {
  let text = '';
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    return [];
  }
  return text.split('\n').flatMap((line) => {
    try {
      const row = JSON.parse(line);
      return row && typeof row === 'object' ? [row] : [];
    } catch {
      return [];
    }
  });
};

// The same map whatever order its keys arrived in.
const canonical = (map) =>
  map && typeof map === 'object' ? JSON.stringify(Object.entries(map).sort(([a], [b]) => (a < b ? -1 : 1))) : null;

try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const log = resolve(input.cwd ?? '.', process.env.GATE_PROBE_LOG ?? '.tmp/new-theme/gate-probe.jsonl');
  mkdirSync(dirname(log), { recursive: true });

  const event = input.hook_event_name;
  const toolInput = input.tool_input && typeof input.tool_input === 'object' ? input.tool_input : {};
  // Every field the event carries, less the ones every event repeats.
  const { hook_event_name, cwd, transcript_path, effort, scratchpad_dir, ...fields } = input;
  const entry = { at: new Date().toISOString(), event, ...fields };

  if (event === 'PreToolUse' || event === 'PermissionRequest') {
    entry.prefilled_answers = 'answers' in toolInput;
    entry.prefilled_annotations = 'annotations' in toolInput;
  }

  if (event === 'PostToolUse' && input.session_id && input.tool_use_id) {
    const pre = rows(log).find(
      (row) =>
        row.event === 'PreToolUse' && row.session_id === input.session_id && row.tool_use_id === input.tool_use_id,
    );
    entry.matched_pre = Boolean(pre);
    if (pre) {
      const preAnswers = pre.tool_input && typeof pre.tool_input === 'object' && 'answers' in pre.tool_input;
      entry.pre_had_answers = preAnswers;
      entry.answers_vs_pre = !('answers' in toolInput)
        ? 'absent'
        : !preAnswers
          ? 'added after PreToolUse'
          : canonical(pre.tool_input?.answers) === canonical(toolInput.answers)
            ? 'unchanged from the pre-filled answers'
            : 'changed from the pre-filled answers';
    }
  }

  appendFileSync(log, `${JSON.stringify(entry)}\n`);
} catch (error) {
  process.stderr.write(`gate-answer-probe: ${error instanceof Error ? error.message : error}\n`);
}
process.exit(0);

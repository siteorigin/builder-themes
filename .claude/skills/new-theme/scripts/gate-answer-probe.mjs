#!/usr/bin/env node
// Logs what a hook sees of an AskUserQuestion call, for the gate-answer check
// (references/gate-answers.md). It decides nothing: it prints no output and always exits 0.
//
// Wire it to PreToolUse, PermissionRequest, PostToolUse and PostToolUseFailure with the
// matcher "AskUserQuestion", and to Interrupt and Stop with none. Each event appends one
// JSON line to $GATE_PROBE_LOG (default .tmp/new-theme/gate-probe.jsonl under the session's
// working directory).
//
// PreToolUse runs before the dialog, so the input it sees is the one the model wrote:
// an `answers` field there was pre-filled by the run, not chosen by the author. PostToolUse
// is matched to its PreToolUse by tool_use_id, and its line says where the answer can have
// come from. A dismissed dialog fires neither PostToolUse event: it fires Interrupt.

import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8'));
const log = resolve(input.cwd ?? '.', process.env.GATE_PROBE_LOG ?? '.tmp/new-theme/gate-probe.jsonl');
mkdirSync(dirname(log), { recursive: true });

const prior = () => {
  try {
    return readFileSync(log, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  } catch {
    return [];
  }
};

const event = input.hook_event_name;
const toolInput = input.tool_input ?? {};
// Every field the event carries, less the ones every event repeats.
const { hook_event_name, cwd, transcript_path, effort, scratchpad_dir, ...fields } = input;
const entry = { at: new Date().toISOString(), event, ...fields };

if (event === 'PreToolUse' || event === 'PermissionRequest') {
  entry.prefilled_by_run = 'answers' in toolInput || 'annotations' in toolInput;
}

if (event === 'PostToolUse' || event === 'PostToolUseFailure') {
  const pre = prior().find((e) => e.event === 'PreToolUse' && e.tool_use_id === input.tool_use_id);
  const same = JSON.stringify(pre?.tool_input?.answers) === JSON.stringify(toolInput.answers);
  entry.answer_source = !pre
    ? 'unknown: no PreToolUse seen for this call'
    : !pre.prefilled_by_run
      ? 'the dialog, or an SDK host or hook answering in its place'
      : same
        ? "the run's own pre-filled answers, or the author picked the same"
        : "the dialog, over the run's pre-filled answers";
}

appendFileSync(log, `${JSON.stringify(entry)}\n`);

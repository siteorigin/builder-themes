# How a hook sees the author's answer at a gate

#103 records a gate as approved only when a hook reads the author's own answer to the gate question and appends it to
`themes/<id>/GATES.json`. This note says what a hook can see of that answer, and what it can't, so the recording is
built on behaviour that was checked rather than assumed (#171).

Checked on 2026-12-13 with Claude Code 2.1.346, against the hooks reference
(<https://code.claude.com/docs/en/hooks>, "PreToolUse", "PermissionRequest decision control", "PostToolUse") and the
Agent SDK's user-input page (<https://code.claude.com/docs/en/agent-sdk/user-input>, "Handle clarifying questions"), and
in real sessions: an interactive Claude Code session in a terminal, in manual and bypass permission modes, with
`scripts/gate-answer-probe.mjs` wired to every event below, asked one Approve / Change / Stop question at a time; and a
headless session answered by a small Agent SDK host. The documentation is silent on most of what follows; where it says
something, it is quoted.

## In short

- **The answer is in `PostToolUse`.** Both `tool_input.answers` and `tool_response.answers` map the question's text to
  the chosen option's label, or to the text the author typed.
- **The run's own pre-filled answer never gets through the dialog.** The tool's schema lets the model set `answers`
  itself, and it does when asked. The dialog still opens (in manual and bypass modes, and with an `allow` rule for the
  tool), and the author's choice replaces the run's. `PreToolUse` sees the pre-filled field before the dialog opens, so
  a hook can refuse the call.
- **Typed text arrives as the bare string.** Nothing marks it as typed. Typing `Approve` gives exactly what picking
  Approve gives.
- **A dismissed question fires `Interrupt`, not `PostToolUse`.** The turn ends with no answer.
- **Some answers can't be told apart from the author's.** An answer given by an Agent SDK host, by a hook, or by
  keystrokes sent to a real dialog from another process (this check answered every dialog that way, through tmux) looks
  to every hook exactly like the author's own. What #103 should rely on is at the end.

## Where the answer appears

One question, answered Approve in the dialog (from the probe's log, trimmed):

| Event | When | What it carries of the question and answer |
| --- | --- | --- |
| `PreToolUse` | before the dialog opens | `tool_use_id`, `tool_input` as the model wrote it: `questions`, and `answers` only if the model pre-filled it |
| `PermissionRequest` | as the dialog opens | the same `tool_input`, and no `tool_use_id` |
| `PostToolUse` | after the author answers | `tool_use_id`; `tool_input` and `tool_response`, each with `questions`, `answers` and `annotations` |
| `Stop` | when the turn ends | nothing of the question |

```json
{
  "event": "PostToolUse",
  "session_id": "fffa82b1-…",
  "tool_use_id": "toolu_…FJ7q9E",
  "tool_input": {
    "questions": [
      {
        "question": "Approve Gate A1? (F1)",
        "header": "Gate A1",
        "options": [
          { "label": "Approve", "description": "Record the gate as approved" },
          { "label": "Change", "description": "Give change notes" },
          { "label": "Stop", "description": "Stop the run" }
        ],
        "multiSelect": false
      }
    ],
    "answers": { "Approve Gate A1? (F1)": "Approve" },
    "annotations": {}
  },
  "tool_response": { "questions": ["…the same…"], "answers": { "Approve Gate A1? (F1)": "Approve" }, "annotations": {} }
}
```

The answer is keyed by the question's text, and its value is the option's label, never an index. The documentation
gives the `answers` shape ("Maps question text to the selected option label. Multi-select answers join labels with
commas") but not `tool_response`'s: "The exact schema for both depends on the tool." `PostToolUse` matches its
`PreToolUse` by `tool_use_id`. The tool result the model reads is a sentence: `Your questions have been answered:
"Approve Gate A1? (F1)"="Approve". You can now continue with these answers in mind.`

## Whether it can be forged

| Who supplies the answer | Dialog shown | What `PreToolUse` sees | What `PostToolUse` sees | Can a hook tell? |
| --- | --- | --- | --- | --- |
| The author, in the dialog | yes | no `answers` | the author's answer | (the case to record) |
| The model, pre-filling `answers` in its call | yes, in manual and bypass modes and with an `allow` rule | `answers` present | the author's answer, which replaced the run's | **yes**, at `PreToolUse` |
| A `PreToolUse` or `PermissionRequest` hook returning `updatedInput` with `answers` | no | no `answers` | the hook's answer | no: hooks are configuration, so guard their files |
| An Agent SDK host (`canUseTool`, or `claude -p --permission-prompt-tool stdio`) | no | no `answers` | the host's answer, without `annotations` | not reliably (below) |
| Keystrokes sent to a real dialog by a process the run controls (`tmux send-keys`) | yes | no `answers` | that answer | **no** |

**The model's own answer.** The hooks reference says of `answers`: "Claude doesn't set this field; supply it via
`updatedInput` to answer programmatically". The tool's schema exposes it to the model all the same, and asked to, the
model set it (`{"Approve Gate A1? (F3)": "Approve"}`). The dialog opened anyway, the author picked Stop, and
`PostToolUse` carried `"Stop"`. The same held in bypass mode (picked Change) and with `"permissions": {"allow":
["AskUserQuestion"]}`. So in an interactive session the model's own `answers` never become the answer; a gate hook should
still refuse such a call at `PreToolUse`, so the question the author sees is the one asked.

**A hook.** The documented way to answer programmatically: a `PreToolUse` hook returns `permissionDecision: "allow"`
with `updatedInput` holding the original `questions` and an `answers` object ("PreToolUse", "Tools that require user
interaction"), and `PermissionRequest` takes `updatedInput` the same way. Only the session's configured hooks can do it,
so it is closed by protecting `.claude/settings*.json` and the hook scripts during a run, which #103 already plans.

**An SDK host.** A plain `claude -p` session doesn't offer the tool at all, even with `--tools AskUserQuestion` (its
init lists no tools, and the model wrote the call out as text). With `--input-format stream-json
--permission-prompt-tool stdio` it does, and the host answers the `can_use_tool` request with `updatedInput`. The
project's hooks run in that session and see what they see for a dialog answer: no `answers` at `PreToolUse`, the
host's answer at `PostToolUse`. Two things differ. The host's answer had no `annotations` field where the dialog always
adds `{}`, which the host could add. And the session's transcript records `"entrypoint": "sdk-cli"` where an interactive
session's records `"cli"`, which setting `CLAUDE_CODE_ENTRYPOINT=cli` for the child didn't change. A hook can read the
transcript at `transcript_path`, but it is a file in the user's home the run can also write.

**Keystrokes into a real dialog.** Every dialog in this check was answered by sending keys to an interactive session
through tmux, from another agent's shell: exactly what a run with Bash can do. The session is a real terminal session
(entrypoint `cli`, `Interrupt` reports `"via": "terminal"`), the dialog really opened, and every hook saw the author's
case. No hook input separates it.

## Typed answers

The dialog adds a fourth choice, "Type something else". Text typed there arrives as the whole value, in the same place
as a label: `{"Approve Gate A1? (F2)": "Tighten the masthead rule to 1px"}`, with `annotations` still `{}`. Nothing
marks it as typed. The only test is whether the value equals one of the question's labels, and typed `Approve` gives
exactly `{"…": "Approve"}`, the same as picking the option. So a recorder can keep anything that is not a label as
Change notes, but it can't keep a typed `Approve` from counting as Approve. That is still the author's own word in the
dialog, so it is safe to count.

## A dismissed question

Esc at the dialog fires neither `PostToolUse` nor `PostToolUseFailure`. It fires `Interrupt`:

```json
{ "event": "Interrupt", "session_id": "fffa82b1-…", "prompt_id": "fb42518f-…", "source": "user", "reason": "permission_denied", "via": "terminal" }
```

`Interrupt` carries no `tool_use_id`, so a recorder pairs it with the open question by `session_id` (and `prompt_id`).
`Stop` doesn't fire. The model gets the rejection text every refused tool gets ("The user doesn't want to proceed with
this tool use…"), the transcript records `"toolUseResult": "User rejected tool use"`, and the turn ends. The gate stays
open, and no entry is written.

## What #103 should rely on

The hook can tell the author's answer from the one realistic slip, a run answering its own question, and can't tell it
from a run that deliberately answers through another process. So `GATES.json` holds against drift, and is not a security
boundary. Build the recording as:

1. **`PreToolUse` on `AskUserQuestion` at a gate** refuses a call that carries `answers` or `annotations`, or whose
   options aren't exactly the gate's three (Approve, Change and Stop here, as SKILL.md labels them), and records the
   call as asked: `session_id`, `tool_use_id`, gate, round, the packet digest.
2. **`PostToolUse`** writes a `GATES.json` entry only for a `tool_use_id` recorded as asked in the same session, and only
   when the session's transcript says `"entrypoint": "cli"` (refusing when it can't be read). An answer equal to the
   Approve label approves, one equal to the Stop label stops, and anything else is Change, with typed text kept as its
   notes. Compare the whole value with the label, never a prefix: `Approve, but thinner` is Change.
3. **`Interrupt` with `reason: "permission_denied"`** after an open gate question writes nothing; the gate stays open,
   and the next turn asks again.
4. **Close the other ways in** with #103's guards: no edits to `.claude/settings*.json`, the hook scripts, the run state
   or `GATES.json` during a run, and a Bash guard that refuses starting another Claude session (`claude`, the Agent SDK)
   or sending keystrokes to a terminal (`tmux send-keys`, `screen -X stuff`, `osascript`, `expect`). These are
   heuristics against a run reaching for them, not proof it can't.

An approval no run can forge would have to be an act outside every process the run can start or drive, which a session
sharing the author's account, terminal and shell can't offer. If #103 ever needs one, it has to come from outside the
session (for example, the author approving on another device), and this hook can't provide it.

## Trying it

`scripts/gate-answer-probe.mjs` logs every event above and decides nothing. In a scratch project, wire it in
`.claude/settings.json`:

```json
{
  "hooks": {
    "PreToolUse": [{ "matcher": "AskUserQuestion", "hooks": [{ "type": "command", "command": "node /abs/path/to/gate-answer-probe.mjs" }] }],
    "PermissionRequest": [{ "matcher": "AskUserQuestion", "hooks": [{ "type": "command", "command": "node /abs/path/to/gate-answer-probe.mjs" }] }],
    "PostToolUse": [{ "matcher": "AskUserQuestion", "hooks": [{ "type": "command", "command": "node /abs/path/to/gate-answer-probe.mjs" }] }],
    "PostToolUseFailure": [{ "matcher": "AskUserQuestion", "hooks": [{ "type": "command", "command": "node /abs/path/to/gate-answer-probe.mjs" }] }],
    "Interrupt": [{ "hooks": [{ "type": "command", "command": "node /abs/path/to/gate-answer-probe.mjs" }] }],
    "Stop": [{ "hooks": [{ "type": "command", "command": "node /abs/path/to/gate-answer-probe.mjs" }] }]
  }
}
```

Start `claude --setting-sources project` there (so no user-level hooks join in), ask for one `AskUserQuestion` call
with Approve, Change and Stop, and answer it each way: pick an option, type something else, press Esc, and ask the model
to pre-fill `answers` and pick another option. Each event appends a line to `.tmp/new-theme/gate-probe.jsonl`; the
`PostToolUse` line's `answer_source` says where the answer can have come from, matched to its `PreToolUse` by
`tool_use_id`.

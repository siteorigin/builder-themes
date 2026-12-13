# How a hook sees the author's answer at a gate

#103 records a gate as approved only when a hook reads the author's own answer to the gate question and appends it to
`themes/<id>/GATES.json`. This note says what a hook can see of that answer, and what it can't, so the recording is
built on behaviour that was checked rather than assumed (#171).

Checked on 2026-12-13 with Claude Code 2.1.346, against the hooks reference
(<https://code.claude.com/docs/en/hooks>, "PreToolUse", "PermissionRequest decision control", "PostToolUse") and the
Agent SDK's user-input page (<https://code.claude.com/docs/en/agent-sdk/user-input>, "Handle clarifying questions"), and
in real sessions: an interactive Claude Code session in a terminal, in manual and bypass permission modes, with
`scripts/gate-answer-probe.mjs` wired to every event below, asked one Approve / Change / Stop question at a time; and a
headless session answered by a small Agent SDK host. Every dialog was answered by keystrokes sent through tmux, which
reach the dialog the way a person's typing does. The documentation is silent on most of what follows; where it says
something, it is quoted. "Seen" below means it happened in those sessions; "documented" means only the documentation
says so.

## In short

- **The answer is in `PostToolUse`.** Both `tool_input.answers` and `tool_response.answers` map the question's text to
  the chosen option's label, or to the text the author typed.
- **The run's own pre-filled answer never gets through the dialog.** The tool's schema lets the model set `answers`
  itself, and it does when asked. The dialog still opens (in manual and bypass modes, and with an `allow` rule for the
  tool), and the author's choice replaces the run's. `PreToolUse` sees the pre-filled field before the dialog opens, so
  a hook can refuse the call.
- **Typed text arrives as the bare string.** Nothing marks it as typed. Typing `Approve` gives exactly what picking
  Approve gives, so no hook can hold #103's rule that typed text never approves for that one string.
- **A dismissed question fires `Interrupt`, not `PostToolUse`.** The turn ends with no answer.
- **Some answers can't be told apart from the author's.** No field a hook sees reliably shows that the author chose
  the answer: an answer from an Agent SDK host (seen), from a hook (documented), or from keystrokes sent to a real
  dialog by another process (seen: this check answered every dialog that way) arrives where the author's does. What
  #103 should rely on is at the end.

## Where the answer appears

One question, answered Approve in the dialog (from the probe's log, trimmed):

| Event | When | What it carries of the question and answer |
| --- | --- | --- |
| `PreToolUse` | before the dialog opens | `tool_use_id`, `tool_input` as the model wrote it: `questions`, and `answers` only if the model pre-filled it |
| `PermissionRequest` | when the call needs an answer: as the dialog opens, or as an SDK host is asked | the same `tool_input`, and no `tool_use_id` |
| `PostToolUse` | after the author answers | `tool_use_id`; `tool_input` and `tool_response`, each with `questions`, `answers` and `annotations` |
| `Stop` | when the turn ends | no structured answer; `last_assistant_message` is the model's reply, which may repeat it |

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
`PreToolUse` by `session_id` and `tool_use_id`. The log order of `PermissionRequest` is not a signal: with the SDK
host it was written after `PostToolUse`. The tool result the model reads is a sentence: `Your questions have been answered:
"Approve Gate A1? (F1)"="Approve". You can now continue with these answers in mind.`

## Whether it can be forged

| Who supplies the answer | | Dialog shown | What `PreToolUse` sees | What `PostToolUse` sees | Can a hook tell? |
| --- | --- | --- | --- | --- | --- |
| The author, in the dialog | seen | yes | no `answers` | the author's answer | (the case to record) |
| The model, pre-filling `answers` in its call | seen | yes, in manual and bypass modes and with an `allow` rule | `answers` present | the dialog's answer, which replaced the run's (manual and bypass; the `allow` run was dismissed) | **yes**, at `PreToolUse` |
| A `PreToolUse` or `PermissionRequest` hook returning `updatedInput` with `answers` | documented | no | no `answers` | the hook's answer | no: guard every source of hooks |
| An Agent SDK host (`canUseTool`, or `claude -p --permission-prompt-tool stdio`) | seen | no | no `answers` | the host's answer, without `annotations` | not reliably (below) |
| Keystrokes sent to a real dialog by a process the run controls (`tmux send-keys`) | seen | yes | no `answers` | that answer | **no** |

**The model's own answer.** The hooks reference says of `answers`: "Claude doesn't set this field; supply it via
`updatedInput` to answer programmatically". The tool's schema exposes it to the model all the same, and asked to, the
model set it (`{"Approve Gate A1? (F3)": "Approve"}`). The dialog opened anyway, the author picked Stop, and
`PostToolUse` carried `"Stop"`. The same held in bypass mode (picked Change) and with `"permissions": {"allow":
["AskUserQuestion"]}` as far as the dialog opening (that one was dismissed). So in an interactive session the model's own `answers` never become the answer; a gate hook should
still refuse such a call at `PreToolUse`, so the question the author sees is the one asked.

**A hook.** The documented way to answer programmatically: a `PreToolUse` hook returns `permissionDecision: "allow"`
with `updatedInput` holding the original `questions` and an `answers` object ("PreToolUse", "Tools that require user
interaction"), and `PermissionRequest` takes `updatedInput` the same way. This check didn't exercise it. Any hook the
session runs can do it: the settings files at every level, plugins, and hooks declared in a skill's or agent's
frontmatter, so guarding `.claude/settings*.json` alone leaves the rest open.

**An SDK host.** A plain `claude -p` session doesn't offer the tool at all, even with `--tools AskUserQuestion` (its
init lists no tools, and the model wrote the call out as text). With `--input-format stream-json
--permission-prompt-tool stdio` it does, and the host answers the `can_use_tool` request with `updatedInput`. The
project's hooks run in that session and see what they see for a dialog answer: no `answers` at `PreToolUse`, the
host's answer at `PostToolUse`. Two things differed. The host's answer had no `annotations` field where the dialog
always added `{}`; a host could add it (not tried). And the session's transcript records `"entrypoint": "sdk-cli"` where an interactive
session's records `"cli"`, which setting `CLAUDE_CODE_ENTRYPOINT=cli` for the child didn't change. A hook can read the
transcript at `transcript_path`, but it is a file in the user's home the run can also write, it "may lag the in-memory
conversation" (hooks reference, "Common input fields"), and only `cli` and `sdk-cli` were seen: an IDE or desktop
session may record something else. Useful in a log, not as a condition.

**Keystrokes into a real dialog.** Every dialog in this check was answered by sending keys to an interactive session
through tmux, from another agent's shell: exactly what a run with Bash can do. The session is a real terminal session
(entrypoint `cli`, `Interrupt` reports `"via": "terminal"`), the dialog really opened, and every hook saw the author's
case. No hook input separates it.

## Typed answers

The dialog adds a fourth choice, "Type something else". Text typed there arrives as the whole value, in the same place
as a label: `{"Approve Gate A1? (F2)": "Tighten the masthead rule to 1px"}`, with `annotations` still `{}`. Nothing
marks it as typed. The only test is whether the value equals one of the question's labels, and typed `Approve` (the
fourth answer of the first manual-mode session, typed after moving to "Type something else") gave exactly
`{"…": "Approve"}`, the same as picking the option. So a recorder can keep anything that is not a label as Change
notes, but it can't keep a typed `Approve` from counting as Approve, and #103's rule as written ("typed text at a gate
is kept as Change notes, never read as approval") can't be held for that one string. #103 has to choose (below).

## A dismissed question

Seen twice (manual mode, and with the `allow` rule): Esc at the dialog fires neither `PostToolUse` nor `PostToolUseFailure`. It fires `Interrupt`:

```json
{ "event": "Interrupt", "session_id": "fffa82b1-…", "prompt_id": "fb42518f-…", "source": "user", "reason": "permission_denied", "via": "terminal" }
```

`Interrupt` carries no `tool_use_id`, so a recorder pairs it with the open question by `session_id` (and `prompt_id`).
`Stop` didn't fire for that turn. The model gets the rejection text every refused tool gets ("The user doesn't want to proceed with
this tool use…"), the transcript records `"toolUseResult": "User rejected tool use"`, and the turn ends. Nothing is
recorded, the gate stays open, and the run asks again when it resumes.

## What #103 should rely on

The hook can tell the author's answer from the one realistic slip, a run answering its own question, and can't tell it
from a run that deliberately answers through another process. So `GATES.json` holds against drift, and is not a security
boundary.

**One decision first: a typed label.** Typed `Approve` can't be told from picked Approve. Either #103's rule becomes
"an answer that is exactly the Approve label approves, and any other text is Change notes" (a person typing the gate's
own word into the gate's dialog), or approval moves somewhere free text can't reach, such as a second question the
author answers only by picking. The first is recommended: the second adds a step to every gate and is no harder to
forge.

Then build the recording as:

1. **`PreToolUse` on `AskUserQuestion` at a gate** refuses the call unless it holds exactly one question, the gate's,
   with `multiSelect: false`, exactly the three labels SKILL.md uses (Approve, Change, Stop here), and no `answers` or
   `annotations`, and unless the run state has that gate open and its packet passing. It then records the call as asked:
   theme, gate, round, packet digest, `session_id`, `tool_use_id`, the question's text. One gate is open per theme at a
   time.
2. **`PostToolUse`** looks up that record by `session_id` and `tool_use_id`, and writes a `GATES.json` entry only when it
   matches, the run state still has the same gate, round and digest open, and `answers` holds one string under the
   question's exact text. An answer equal to the Approve label approves, one equal to the Stop label stops, and
   anything else is Change, with typed text kept as its notes. Compare the whole value, never a prefix: `Approve, but
   thinner` is Change. It consumes the record, so the same call never writes twice, and appends atomically (write a
   temporary file, then rename).
3. **`Interrupt` with `reason: "permission_denied"`** in the same session and `prompt_id` as an open record writes
   nothing and drops the record; the gate stays open. `PermissionRequest` (no `tool_use_id`) and `Stop` are for logs
   only.
4. **Close the other ways in** with #103's guards: no edits during a run to the settings files, the hook scripts, any
   skill or agent that declares hooks, the run state or `GATES.json`; and a Bash guard that refuses starting another
   Claude session (`claude`, the Agent SDK) or sending keystrokes to a terminal (`tmux send-keys`, `screen -X stuff`,
   `osascript`, `expect`). These are heuristics against a run reaching for them, not proof it can't. Log the
   transcript's `entrypoint` with each entry, for review, without refusing on it.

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
to pre-fill `answers` and pick another option. Each event appends a line to `.tmp/new-theme/gate-probe.jsonl` (or the
absolute path in `GATE_PROBE_LOG`). Each `PreToolUse` line says whether the model pre-filled `answers` or
`annotations`; each `PostToolUse` line is matched to its `PreToolUse` by session and `tool_use_id`, and says whether its
answers were added after `PreToolUse` or changed from pre-filled ones. For the SDK host case, start
`claude -p --tools AskUserQuestion --input-format stream-json --output-format stream-json --verbose
--permission-prompt-tool stdio` from a script, send the question as a user message, and answer the `control_request`
whose `request.subtype` is `can_use_tool` with a `control_response` of `{"behavior": "allow", "updatedInput": {...the
input, "answers": {...}}}`.

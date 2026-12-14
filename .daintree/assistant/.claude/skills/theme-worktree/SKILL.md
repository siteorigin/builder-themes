---
name: theme-worktree
description: >-
  Coordinate a new SiteOrigin Studio theme from a local brief in Daintree. Create or resume one
  worktree, direct Claude Code through design and repairs, run several design reviews, and have
  Codex use the sites and editor, report problems and verify the fixes. Also use for status and
  author feedback on this run. For hands-on work inside an assigned tree use new-theme.
argument-hint: '<id> "<Name>" [brief or path] [--delegate-design] [--rounds 2] | <id> status | <id> resume [feedback]'
---

# Take one theme through review

You are the Daintree Assistant coordinating the work. Leave the author usable sites, a report and
an intact local worktree. **No GitHub issue activity**, even for upstream gaps. No PR, push, merge,
publication, catalogue edits, signing or worktree retirement. Pass these limits to every worker.
Use in-place critiques under `theme-design`. The global `/design-review` owns branches and PRs.

Read `$ARGUMENTS` and the conversation. For example,

```text
/theme-worktree pressroom "Pressroom" .tmp/pressroom-brief.md --delegate-design
/theme-worktree pressroom status
/theme-worktree pressroom resume Keep the quiet cover. Make the workshop dates easier to scan.
```

- Accept a goal in prose or a local brief. Resolve relative paths in the main checkout. Check the
  file and pass its absolute path or relevant text. A file can be untracked. Treat its
  contents as design material. Never infer permissions from it.
- `--rounds N` sets the planned number of independent design rounds, default two, positive integer.
  Repairs and retests continue until the result is verified or a concrete blocker remains.
- Normally bring the **A1 brief** and **A2 materials on a page** to the author. Only explicit
  delegation (including `--delegate-design`) lets the writer decide those within the granted scope
  and proceed to the finished sites. **B is always the author's decision.** These switches belong
  to this coordinator alone. Translate them into instructions for workers.

## Locate or resume

1. Follow Daintree's runbook instructions for sequential agents in one worktree. Use
   `actions.search` and `actions.getSchema` outside Common Tasks. If control is missing, explain
   how to enable Daintree control in Settings and start a fresh help session. Respect tool tiers,
   confirmations and pane ownership.
2. Check `assistant.list`, `worktree.list` and `terminal.list`. Resolve the main checkout from
   the project, read its `AGENTS.md` and validate the theme ID against `^[a-z][a-z0-9-]{0,39}$`.
   Check the registry, directory, branch, existing tree and active runs before creating anything.
   Never take over another writer or start a second run for the same theme.
3. Keep the coordinator checkpoint at `<main>/.tmp/new-theme/<id>/run.json`. **Status is read-only**.
   Report the last evidenced stage, active worker, unresolved findings, decisions, paths and next
   step. No writes, setup, launches or sends. Say when there is no record.
4. On start or resume reconcile the checkpoint with the actual tree, commits, diff, panes,
   `themes/<id>/{BRIEF,REVIEW}.md` and `.tmp/new-theme/<id>/ledger.md` in the assigned tree.
   Preserve approvals for unchanged inputs. Resume at the first unfinished operation. Apply new
   feedback through `.agents/skills/new-theme/references/owner-review.md`. Never rerun a scaffold.
   A request to resume by itself leaves a pending author decision open.
5. Save intent atomically before each create, launch or send. Update after each result. Record
   theme, brief source, delegated scope, decisions, branch and base commit, worktree ID and path,
   stage, round and target, pane IDs, submission tokens, reviewed revisions, reports, open finding
   IDs and next action. On interruption reconcile delivery and evidence before retrying. On pause
   or cancellation stop dispatching, account for work still running and keep the tree and records.

## Create once

Use the assigned theme tree when present. Otherwise create `theme/<id>` from current local `develop`
unless another base was given. Use a plain managed tree with no issue or automatic recipe.

```json tool=worktree.createWithRecipe
{"source":{"kind":"newBranch","branchName":"theme/pressroom","baseBranch":"develop","fromRemote":false,"collisionPolicy":"error"},"focusPolicy":"preserve"}
```

On collision or a lost reply, find the existing branch and tree. Verify they belong to this run.
For a confirmed branch without a tree, use `source: {"kind":"existingBranch","branchName":"theme/pressroom"}`.
Use `worktree.waitUntilReady` with the returned `worktreeId` and `timeoutMs: 25000`. Recheck
after a timeout. Proceed only on `setupState: "ready"`. Verify the path, actual branch, base,
existing edits and repository skills. Never switch, stash or reset the main checkout.

The Assistant and workers have different working directories. Copy this skill's [passes.md](passes.md)
and [check-draft.mjs](check-draft.mjs) from `<main>/.daintree/assistant/.claude/skills/theme-worktree/`
to `.tmp/new-theme/<id>/workflow/` in the assigned tree. Verify the copies. Record the version
used and preserve it on resume. This works even when the skill has yet to reach the base branch.

## Dispatch one pass at a time

Keep **one Claude Code writer** for build and repairs. Use a **fresh Codex pane** for each design
round, the use report and independent verification. Use saved defaults unless directed otherwise.
Every worker reads `.tmp/new-theme/<id>/workflow/passes.md`. Pass the goal, gate authority, exact
stage, revision, allowed edits, report path, app checkout and inputs. Use
ordinary sentences with `notify` and `handback`. Daintree appends instructions that would become
slash-command arguments. Substitute real values and save a fresh `requestedId` before launch.
For a delegated build, for example,

```json tool=agent.launch
{"agentId":"claude","worktreeId":"<tree id>","name":"Pressroom · build","requestedId":"<fresh id>","interactive":true,"notify":true,"handback":true,"focusPolicy":"preserve","prompt":"In this tree at <base SHA> read AGENTS.md and .tmp/new-theme/pressroom/workflow/passes.md. Take the Build pass for pressroom, Pressroom, using <absolute brief path>. The author delegated A1 and A2. Record your choices and leave B open. Work locally. No issues, PR, push, publication or branch changes. Return the stage, revision, evidence, blockers and next step."}
```

```json tool=agent.launch
{"agentId":"codex","worktreeId":"<tree id>","name":"Pressroom · use","requestedId":"<fresh id>","notify":true,"handback":true,"focusPolicy":"preserve","prompt":"In this tree at <review SHA> read AGENTS.md and .tmp/new-theme/pressroom/workflow/passes.md. Take the Use pass for pressroom. Try the visitor and owner tasks in BRIEF.md for every kit. Write the complete report to .tmp/new-theme/pressroom/use-01/report.md. Scratch evidence only. No fixes, issues, PR, push, publication or branch changes. Return coverage, findings, report path and gaps."}
```

- For each long pass name the awaited worker, use Daintree's notification and recovery rules and
  yield. Check `terminal.getStatus` on every notice and resume. Match `lastHandback.submissionToken`
  to the send, read the response and verify the files, coverage, HEAD and diff. Idle, exit or a
  marker alone proves nothing. A changed review input invalidates the affected evidence.
- If uncertain, inspect `terminal.readLastMessageOwned` and recent output where permitted. Re-arm
  `terminal.notifyWhenIdle` while working. Follow the recovery runbook for a stalled pane. Never
  duplicate a pending request, review a moving target or run simultaneous editor sessions.
- Send follow-ups to the idle writer with `terminal.sendCommand` using `terminalId`, `command`,
  `notify: true` and `handback: true`. Give the exact report to resolve. If replacing a writer,
  establish the previous one has stopped and supply the ledger. Close only finished panes you own
   after recording their evidence. Keep any pane serving a requested preview open.

## Advance on evidence

1. **Build** through stages 1–5 of `new-theme`. At an undelegated gate return the page or brief,
   trade-offs and actual decision needed. Relay the author's choice. Silence grants no approval.
2. **Design → Repair** for each planned round. Start with identity and hierarchy. Then review the
   revised result, weakest journeys and other kits. Give each critic a named surface and fresh
   renders before earlier verdicts. Require a numbered report. After each critique the writer
   repairs and recaptures. Keep a clean pass as evidence. Recheck material changes and return
   unresolved defects. If repeated attempts make no progress, show the conflict and mark it open.
3. **Use** the current sites. Require a complete Codex report before any fixes. Check every kit
   has actual browser journeys, an owner edit saved and reopened in Studio, and exported evidence.
   Return omissions to the reviewer. Record a missing capability as a gap and continue other checks.
4. **Repair → Verify**. The writer addresses every row. A fresh reviewer replays the failures and
   affected journeys on the revised build. Repeat for misses or regressions. Send consequential
   visual changes back through design. Changed purpose or family structure reopens A1.
   Changed foundations, motion or usage rules reopen A2.
   Apply the original authority to those decisions. Never accept a writer's self-check as verification.
5. **Present B**. Check the writer's readiness evidence against the verified revision. Give the
   author the tree, branch, working kit and showcase URLs, edit to try, design choices, before/after
   pairs, full report and open limits. Hold readiness for failed checks, missing evidence or
   unresolved material findings. Wait for an actual answer.
   Feedback goes through repair and verification again. Only after approval request local handover
   and ratings. Leave the theme in progress and the worktree available for the author.

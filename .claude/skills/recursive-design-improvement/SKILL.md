---
name: recursive-design-improvement
description: "Take a theme subject (one component, a family of components, a site kit, or a whole theme) from competent to crafted: Codex scores real captures out of 10 against docs/DESIGN.md §7 each round, on every host theme, and Claude verifies and fixes what it finds, round after round, diagnosing kits and themes top-down and fixing from the root. Lands one commit per subject, and a pull request unless --no-pr. Use when a theme author wants a component, family, kit or theme designed better rather than just changed."
argument-hint: "<theme> --component <id> | --family <prefix> | --kit <kitId> | --theme  [--rounds N] [--bar 8] [--effort high|max] [--no-pr] [--dry-run] [--approve commit|push|descent]"
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Grep
  - Glob
  - Agent
  - WebFetch
hooks:
  Stop:
    - blocking: true
      hooks:
        - type: prompt
          prompt: |
            You decide whether Claude may stop. Answer with JSON only: {"ok": true} to allow the stop, or {"ok": false, "reason": "..."} to keep Claude working, where the reason names what is missing and the next step.

            This hook belongs to the /recursive-design-improvement skill. A run takes one theme subject (a component, a family, a site kit or a whole theme) through scored Codex design-review rounds, and Claude states its goal near the start in a line beginning "Goal:". The goal is met when all of these are in the conversation:
            1. The scored rounds ran: Codex review results in tool output (REVIEW_DONE lines with scores), at least two scored rounds for a component or family unless the first already met the bar, and a final re-score after the last fixes (a regression fix after the final re-score gets its own re-score).
            2. One commit for the subject made by this run: its sha in tool output from git commit. Or, when the run changed nothing (no fix held, or the subject already met the bar, and it needed no fixtures and carried no edits), Claude says so and checkpoint.sh diff against baseline shows no change: no commit is due, and the Final says whether the bar was met.
            3. Unless the run was given --no-pr or changed nothing (2): a pull request created or updated by this run (its URL in tool output), and the tests the change reaches plus the type check run on its final tree (their result in tool output). GitHub CI is never waited on.
            4. Claude's last message is the Final summary ending with RDI_COMPLETE and containing the round-by-round score table: a markdown table whose header row begins "| Round | Score |", one row per round. At kit or theme scope it also contains the score tree.
            5. The Builder check ran on the final tree (an `npm run builder:check` result in tool output: its ✓/✗ line per theme), or Claude recorded why it could not run (skipped: no checkout, or the Builder itself failed to build or launch), and nothing landed while it failed on the subject.

            Allow the stop ({"ok": true}) when any of these holds:
            - No /recursive-design-improvement run is in progress, or the latest run already ended (RDI_COMPLETE with the evidence above, RDI_PLANNED, RDI_BLOCKED) and the conversation moved on.
            - The goal is met per 1-5 with the evidence in the conversation. A claim without it does not count.
            - The last message ends with "RDI_PLANNED (--dry-run)" and --dry-run was actually passed.
            - The last message ends with RDI_BLOCKED for a physical blocker: the captures cannot be produced by any means tried, Codex cannot run after a retry (auth, quota, a broken CLI), the repository is mid-merge or mid-rebase or on a detached HEAD, or the theme or subject does not exist.
            - The last message ends with RDI_AWAITING_APPROVAL at a gate the caller asked for with --approve (or in words), and the answer has not arrived yet.

            Otherwise keep Claude working and say what is missing:
            - RDI_COMPLETE without the score table (or without the score tree at kit or theme scope): re-emit the whole Final summary, built from the ledger.
            - Stopped after preflight, a brief, captures or one review without --dry-run: that is the start of the run; act on the review and continue the rounds.
            - Rounds done but no final re-score: run it. No Builder check on the final tree: run it. No commit: land it. No PR without --no-pr: open it. PR but its tests not run: run them.
            - Stopped to ask the user something, or to present a plan, a finding or a score for approval nobody asked for: the run is unattended; decide, record the decision and its price in the ledger, and continue.
            - Stopped to wait for Codex or a capture: never end a turn to wait; wait in the foreground with codex-review.sh wait.
            - A failed gate, a wrong reviewer claim, a score drop, or a child left under the bar is normal work, never a reason to stop.
            - Lost its place: read the ledger at .tmp/rdi/<slug>/ledger.md and resume from the recorded step.

            Hook input: $ARGUMENTS
          timeout: 30
---

# recursive-design-improvement

You take **one theme subject** and drive it from competent to crafted. Each round, Codex scores real rendered captures
out of 10 against `docs/DESIGN.md` §7, on every theme the subject can be placed on, and ranks what is wrong; you check
each finding against the pixels and the code, fix the real ones, recapture, and go again. At kit and theme scope the
subject is a tree: you diagnose it top-down, fix theme-level faults first, then descend into the weakest components
and re-score the parent as they improve.

**Captures are not the Builder.** They render components and pages through the pinned Builder's generator; they never
make a project in the editor, export a website or open it in a browser. So the run ends with the **Builder check**
(Step 4g): the subject's theme, built from this tree, loaded by a real SiteOrigin Builder as a development theme,
made into projects, exported and opened page by page. A subject that scores 9 and fails there does not land.

**The score is the engine.** A number out of 10 forces the reviewer to commit and to rank, makes progress legible
without reading a diff, and gives the loop a stop condition.

**You are the designer and the implementer; Codex is the adversarial reviewer.** It sees the pixels (attached PNGs) and
reads the code. It proposes; you rule. Its tone tells you nothing about which of its claims are right.

**The run is unattended.** It decides its own open questions, records each decision and its price in the ledger, and
never stops to ask, except at a gate the caller asked for with `--approve`.

**Everything the run needs is in this repository**: `npm run capture` (through `scripts/capture-matrix.sh`), Node and
the repository's own `sharp`, `ajv` and Playwright's Chromium (`npx playwright install chromium`), and a signed-in Codex
CLI (`codex login`). The Builder check needs a checkout of siteorigin/builder with its dependencies (`SITEORIGIN_BUILDER`,
or `../builder`; `docs/BUILDER.md`); without one the run records `builder check: skipped (no checkout)` and goes on. A standalone run also needs `git` push access and `gh` signed in, for its pull request; `--no-pr`
needs neither. Never write a per-run Playwright spec, and never fork `scripts/capture.ts` here: what the captures can't
do is changed in `scripts/capture.ts` through its own issue.

**Start with the work.** Your first tool call reads the arguments' theme. Open each step with a short line
(`Step 2 — Brief.`), and each round with `Round N/{budget} — {substate}.`, so your last message always says where the
run is.

## Input

$ARGUMENTS

```
/recursive-design-improvement <theme> --component <componentId>
/recursive-design-improvement <theme> --family <prefix>          # hero, pricing, block, shop …: every <prefix>.* component
/recursive-design-improvement <theme> --kit <kitId>
/recursive-design-improvement <theme> --theme
  [--rounds N]          round budget per component or family (default 3, ceiling 5), plus the final re-score
  [--bar 8]             the score a subject must reach on every host, with every gate clear ("crafted")
  [--effort high|max]   Codex effort for rounds 2+ (round 1 is always max)
  [--no-pr]             one commit on the current branch, nothing pushed: for when /new-theme or a person drives a
                        larger branch
  [--dry-run]           preflight, captures, gates and round 1's review; change nothing, commit nothing
  [--approve <gate>]    pause at that gate and nowhere else: commit (before the commit), push (before the push and
                        pull request), descent (before each child loop at kit or theme scope). Repeatable.
```

State the goal as soon as the arguments are read:

```
Goal: {theme} {scope} {id} scored by Codex against DESIGN.md §7 round by round to the bar of {bar} on every host,
landed as one commit{ and a pull request into develop | on {branch} (--no-pr)}, with its score table.
```

## Rules that hold for the whole run

- **DESIGN.md is the standard, verbatim.** `scripts/design-standard.sh` cuts §2 House taste, §5, §6, §7 and the
  theme-level/component-level rules out of the document at run time, and the brief pastes them, with the Decisions of the
  theme's `REVIEW.md` when it has one.
- **Values are settled by reference synthesis, not opinion.** When a finding turns on a value nothing settles yet (a
  measure, a size, a gap, how a pattern is usually built), measure at least five comparable live pages with
  `scripts/measure.mjs` and synthesize a range, as `.claude/skills/new-theme/references/owner-review.md` step 4 says.
  The range and the kind of pages go in the ledger and, when it becomes a decision, beside it in `REVIEW.md`; the pages and where
  they were found stay in `.tmp/`, never in a commit or pull request. For an interactive widget's keyboard or role
  behavior, the WAI-ARIA Authoring Practices pattern page settles a dispute.
- **The author's decisions outrank the reviewer.** `REVIEW.md`'s Decisions and House taste (DESIGN.md §2) come from the
  author; where they differ, `REVIEW.md` wins for its theme. Decline a more distinctive structure, removing an element
  the brief gives a job to, or tightening a hero's air, and say so in the next round's notes. The owner's words beat
  the reviewer's lists.
- **Fixes go where they belong** (DESIGN.md "Theme-level and component-level rules"): a token, a contrast pair, a font
  or the base stylesheet for a theme finding; the component's markup, scoped styles, variants or defaults for a
  component finding; a kit, layout or pattern file for a content finding. A component never hard-codes a colour, a
  font, a type size or tracking to dodge a token; a theme's base stylesheet never reaches into one component's private
  classes; a component relies only on the theme contract (`AGENTS.md`). Follow `docs/SVELTE.md` for every component
  edit and `docs/CONTENT.md` for content. A fix that changes a foundation file the theme's Gate A2 approved, or a decision
  in `REVIEW.md`, is recorded in the ledger as `reopens A2` with before and after, so the next gate shows it first.
- **No fabricated proof**, ever: no invented testimonials, ratings, client logos, counts or scarcity, whatever a
  reviewer asks for (`AGENTS.md`).
- **Mechanical gates run before every review** (Step 4b). Codex is never spent on captures that fail them.
- **At most 30 images a Codex call**, chosen by you and held steady across rounds (`references/matrix.md`).
- **Verify before you concede.** Every finding is checked against the capture and the source before it is acted on;
  wrong ones are recorded as wrong, with what the code or pixels actually show.
- **Checkpoints, not commits, between rounds**; one commit per subject at the end, staged by name, never `git add -A`;
  screenshots are never committed.
- **Never end a turn to wait.** Wait in the foreground with `codex-review.sh wait` (it returns within nine minutes)
  and call it again while it says pending.
- **Never `pkill` or `killall` by pattern**: other sessions run Codex on the same machine.
- **Run files live in `.tmp/rdi/<slug>/`** (ignored by git): the ledger, the standard, prompts, round captures,
  sheets and reviews. Nothing the run makes may show in `git status` unless it is part of the change.

## Step 0 — Preflight

1. **Read the subject.** The theme must be in `themes/index.ts` (`THEMES`). Resolve the subject to component IDs:
   `--component` one; `--family <prefix>` every ID in `themes/<theme>/components/order.json` starting with
   `<prefix>.` (a theme that adopts another's components, like `foundation-alt`, has none of its own: its components and
   fixtures are the adopted theme's, `ADOPTED_COMPONENTS` in `themes/index.ts`); `--kit` one kit in `themes/<theme>/kits/`; `--theme` the theme. A subject that does not exist is
   `RDI_BLOCKED`.
2. **The ledger.** `<slug>` is `<theme>-<scope>[-<id>]`. If `.tmp/rdi/<slug>/ledger.md` exists with an unfinished run,
   **resume it** (`references/ledger.md`, Resume) instead of starting over. Otherwise create the folder, print its
   absolute path, and write the skeleton from `references/ledger.md`.
3. **Orient.**

   ```bash
   git rev-parse --abbrev-ref HEAD; git rev-parse --short HEAD; git status --porcelain=v1 -uall; uptime
   ```

   A mid-merge, mid-rebase or detached HEAD is `RDI_BLOCKED`. Load average above 8 makes captures flaky: note it.
   Uncommitted edits to the subject's own files are **carried edits**: keep them and record them. Anything else
   uncommitted is set aside **by path**, so the carried edits stay in place:
   `git stash push -u -m "rdi-<slug>-<timestamp>" -- <each unrelated path>` (never a bare `git stash`, never without the
   paths). Record the tag and the stash's sha (`git stash list --format='%H %gs'`) in the ledger. Put it back only when
   the run is over (Final, after the commit; `RDI_PLANNED`), never at an `--approve` pause or on `RDI_BLOCKED`, both of
   which a later session resumes from the ledger (`RDI_BLOCKED` names the stash and how to put it back by hand):
   `git stash apply --index <sha>` (so what was staged stays staged; if that fails because a carried edit is now
   committed, `git stash apply <sha>` and name the paths that had been staged), then drop that entry, found again by its
   tag.
4. **The branch.** With `--no-pr` (or `--dry-run`), stay on the current branch. Standalone: the base is `develop`;
   reuse the current branch if it is this subject's (its name carries the subject, or its open PR is this work),
   otherwise `git fetch origin && git checkout -b design/<theme>-<id-or-scope> origin/develop`.
5. **Checkpoint the baseline**: `bash "${CLAUDE_SKILL_DIR}/scripts/checkpoint.sh" save <slug> baseline`; record the sha.
6. **Hosts and distinctness** (`references/matrix.md`): list the hosts, decide distinctness, find the move (BRIEF.md or
   derived). Record all three.
7. **Dependencies.** `node_modules` must exist (`npm run setup` once, otherwise). Playwright's Chromium must be
   installed (`npx playwright install chromium`). `codex --version` must work; if Codex is missing or signed out, that
   is `RDI_BLOCKED` with `codex login` as the fix. The Builder: `ls "${SITEORIGIN_BUILDER:-../builder}/tests/e2e/theme-check.mjs"`;
   record its path and commit (`git -C <builder> log --oneline -1`), or `builder check: skipped (no checkout)`.
8. **The standard**: `bash "${CLAUDE_SKILL_DIR}/scripts/design-standard.sh" .tmp/rdi/<slug>/standard.md`. Record the
   `design_md` blob sha.
9. **Fixtures.** A component under review needs a filled-in case: its defaults leave pictures unset and actions empty,
   so on their own they show the reviewer an Insert state and nothing else. When the component has no `fixtures.json`
   (or none with its pictures set), write one before the baseline capture, in the shape its siblings use: one filled
   case on the theme's own sample pictures (`@media:<id>`), then the stress cases (long copy, the most items, `rtl`,
   `cjk`, another tone or layout). No invented proof in them. They are part of the subject's commit. With `--dry-run`,
   write none: round 1 reviews the defaults, and the plan says which fixtures a full run would add.

Print:

```
🎨 Subject: {theme} --{scope} {id} — {N} components{, K pages}
🏠 Hosts: native {theme}{, on {host} …}{; foreign {from} (theme scope)} · distinctness {applied | n/a}
🌿 Branch: {branch} from {base} | current branch (--no-pr) · baseline {sha}
🔁 Budget: {rounds} rounds + final re-score · bar {bar} · round 1 at max, then {effort}{ · 2 outer passes × 8 descents}
🧪 Builder check: {builder path @ commit | skipped: no checkout}
🔀 Ends with: one commit{ + PR into develop | on {branch}} | nothing (--dry-run)
🗂️ Ledger: {absolute path}
```

## Step 1 — Vision probe

Once per run, before the first review, unless the ledger already says `codex_vision: confirmed`. Capture first
(Step 4a gives you round 1's images), pick one PNG you have read yourself, and ask three or four questions whose answers
you know (the heading verbatim, a button's label, light or dark ground), ending with: *If you are NOT able to view the
image at all, say exactly CANNOT VIEW IMAGE and do not guess at any of the answers.*

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/codex-review.sh" probe <png> <run>/probe.md <run>/probe.out
```

The script copies the image alone into an empty folder, so a blind model has no source to read instead. All answers
right: `confirmed`. Anything invented, or the escape phrase: retry once; still wrong is `RDI_BLOCKED` (a score without
pixels is not this skill's score).

## Step 2 — The brief

Write the brief once into the ledger from `references/brief-template.md`: the subject and who places it, its move, the
hosts and the weakest-host rule, distinctness when it applies, the standard pasted from `standard.md` (with the
Decisions of `themes/<theme>/REVIEW.md` when the theme has one), what the gates
already checked, the image list, the file map, and what to return. At kit and theme scope use the page brief
(`references/recursion.md`). Then keep going: the brief is not presented for approval.

## Step 3 — Budget

Default: **3 rounds**, then the **final re-score**. `--rounds N` sets it (ceiling 5). The loop for a component or family
stops early, after the round's fixes, when any of these holds:

- the round scored **at or above the bar on every host** with no gate failing (then the final re-score confirms it);
- the score has reached **7.5** and the round gained **less than 0.3** over the last: the plateau;
- the reviewer set `nothing_left` and named no gate failure;
- the budget is spent.

A kit or theme stops when every page and every child is at the bar, or after **2 outer passes**
(`references/recursion.md`).

## Step 4 — The round loop

```
checkpoint → capture → gate → review → verify → fix → (next round | final re-score → Builder check)
```

Every round acts on its review; only `--dry-run` stops after round 1's. Write each substate into the ledger as you
enter it.

### 4a — Capture (`capturing`)

Checkpoint first, so the round's captures show exactly this tree:
`checkpoint.sh save <slug> round-<N>`. Then capture into a new round folder; the script refuses one that exists:

```bash
S="${CLAUDE_SKILL_DIR}/scripts"
bash "$S/capture-matrix.sh" component <theme> <id> .tmp/rdi/<slug>/r<N>/<id> --hosts <host,…> --states
bash "$S/capture-matrix.sh" kit <theme> <kit> .tmp/rdi/<slug>/r<N> --variations <variation>
bash "$S/capture-matrix.sh" showcase <theme> .tmp/rdi/<slug>/r<N>
bash "$S/capture-matrix.sh" foreign <theme> .tmp/rdi/<slug>/r<N>
```

Each prints a `CAPTURED` line per capture with its case and PNG count, which it verifies against `measurements.json`.
A `stood in as no-ops` note means a runtime helper the pinned Builder does not generate was replaced by a no-op: what
it would have drawn is missing from those captures. Record it in the ledger, and never score its absence as a design
defect.

Then build the round's attachment set with the run's `attach.sh <N>` (`references/matrix.md`: the same files every
round; `sheet.sh` tiles, `slice.mjs` cuts a long page into parts), and **read the images yourself** before the review:
you are the one who implements.

### 4b — Gate (`gating`)

The capture already printed its `GATE` line (overflow at any width, a target under 44 px at 360 px). Then:

```bash
npx vitest run tests/portability.test.ts > .tmp/rdi/<slug>/r<N>/portability.log 2>&1; echo "portability=$?"
npm run --if-present lint:design > .tmp/rdi/<slug>/r<N>/lint.log 2>&1; echo "lint=$?"
```

`lint:design` is the design lint once it exists (builder-themes#66); until then it prints nothing and the ledger says
`lint: none`. A failing gate is fixed **before** the review: it is the round's first work, and the round recaptures
after it. A failure outside the subject that the run can't fix (another theme's component, a base-level failure on the
base branch) may be accepted with `capture-matrix.sh check --allow '<regex>' …`, only with its reason written in the
ledger's Decisions and in the brief's "What is already checked". With `--dry-run` a failing gate is reported, not
fixed: round 1 is reviewed with it named in the brief.

### 4c — Review (`reviewing`)

Write `<run>/r<N>/prompt.md` (round 1: the brief; later rounds: the brief plus "Since the last round"), list the
attachment set in it with labels, and launch in the background (Claude Code: `run_in_background: true`):

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/codex-review.sh" run .tmp/rdi/<slug>/r<N>/review.json <effort> .tmp/rdi/<slug>/r<N>/prompt.md <png> …
```

Effort: `max` for round 1 (the discovery pass, where visual reasoning still gains past `high`), then `high` (or
`--effort`). Record the `.json` path in the round's row **before** waiting. While Codex reads, read the captures and do
anything that does not depend on its answer. Then wait in the foreground, again and again while it is pending:

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/codex-review.sh" wait .tmp/rdi/<slug>/r<N>/review.json
```

`REVIEW_DONE exit=0 score=…` is an answer checked against `references/review.schema.json`; `REVIEW_PENDING` means wait
again; `REVIEW_DEAD` means the call ended without a status (launch it again). Any other exit: read the
log, launch once more with the same files (as `review-2.json`); a second failure on a quota, auth or CLI error is
`RDI_BLOCKED`, any other gap is recorded and the run carries on with the captures and your own reading.

Write the score, the dimensions, the per-host scores and the gates into the round's row now.

### 4d — Verify (`verifying`)

For every finding, before you touch code:

- **Look at the pixels it cites.** A finding about something not visible in the named image is checked in the source
  first. Measure what can be measured (`measurements.json`, the source's tokens) instead of believing it.
- **Read the code it names.** A claim that a value is literal when it is a token, that a state is missing when it is
  handled, or that a rule is broken when DESIGN.md says otherwise is **wrong**: record what is actually there,
  `file:line`. For several claims about code, a read-only `Agent` (general-purpose) can test them in parallel; give it
  the claims verbatim and ask for a table of TRUE / FALSE / PARTLY with `file:line`.
- **Hold the reviewer to House taste** (DESIGN.md §2). A finding that asks for a less conventional structure, removes
  an element, tightens a hero's air, adds a resting underline or a rule between things space separates, or invents
  proof is **declined**, with the rule named, and told to the reviewer next round.
- **A finding that faults the whole theme is traced, not dismissed.** When a reading of a rule would fault every
  component, the cause is usually shared: a token, the base stylesheet or the usage map. Trace it with
  `scripts/measure.mjs` and fix it at that layer (recording `reopens A2`), or show from the rule's text and the
  measurement that the reading is wrong.

Then triage into three: **fix** (most findings, and every gate failure), **decline** (the reviewer is wrong, or it
breaks House taste or a settled decision: the argument goes into the next round's notes so the reviewer adjudicates
it), **defer** (a real fix too big for the round, or one that belongs to another theme or the Builder:
`docs/builder-gaps.md` lists what the Builder can't do yet). Record every finding in the ledger with its verdict and
evidence, the declined and deferred ones with their price in points.

### 4e — Fix (`implementing`)

Fix everything in the fix bucket, at the layer it belongs to, consistently with the rest of the theme: before a fix
introduces a treatment (a tone, a spacing value, a weight), look at how the theme's tokens and base stylesheet already
do it, and use that or change it at the theme level so every component moves together. Read a file before editing it.
Grep what you just said you changed. A fix that changes a contract (a property, a part, a variant option) follows
`docs/SVELTE.md` and keeps `component.json` in step; `foundation-alt` adopts Foundation's contracts
(`tests/themes.test.ts`).

At kit and theme scope, follow `references/recursion.md`: theme findings first (checkpoint `theme-<pass>` before,
recapture the showcase's Home after), then content, then the descents.

Log the round's row: what landed, three to five concrete changes named so a reader recognises them ("the eyebrow sits
`space.xs` above the heading"), never categories ("spacing fixes"). Then decide (Step 3): another round, or the final
re-score.

**A score drop is a signal, not noise.** When round N scores below round N−1, the cause is among round N−1's fixes:
`git diff refs/rdi/<slug>/round-<N-1> refs/rdi/<slug>/round-<N>`. Find it, then redo it or put its paths back with
`checkpoint.sh restore <slug> round-<N-1> <paths>`, and recapture before going on. Undo with checkpoints only: never
`git stash`, `git reset` or `git checkout -- <path>`.

### 4f — Final re-score

After the last round's fixes, capture once more (`r<N+1>`, same attachment set), run the gates, and send the final
re-score (`references/brief-template.md`) at `high`. Its score is the run's final score; the fixes it was asked about
are verified in the pixels, and any regression it names is fixed (or restored) and recorded. Do not start another
round from it: a regression gets one fix, one more capture and one more re-score on that capture (at `high`), whose
score is then the final score, so the score always describes the tree that lands. Nothing more after that.

### 4g — Builder check (`builder-check`)

On the tree the final re-score scored, check the subject's theme in SiteOrigin Builder itself (`docs/BUILDER.md`):

```bash
npm run builder:check -- <theme> --starters <cases> --variations <mode> > .tmp/rdi/<slug>/builder-check.log 2>&1; echo "builder_check=$?"; tail -n 30 .tmp/rdi/<slug>/builder-check.log
```

- **Cases by scope**, recorded in the ledger so a resumed run repeats them: a component or family, `--starters
  showcase --variations none` (the showcase places the theme's components on one page per category; confirm the
  subject is among them in its screenshots, and when it is not, name the kit that places it as well); a kit,
  `--starters <kit> --variations all`; a theme, `--variations all` (every kit and the showcase).
- Read `.tmp/theme-check/<theme>/report.json` and the screenshots of the subject's pages (`/builder-test`, Step 2, says
  what is and is not a finding). A refused release, an export that failed, a page error or a failed request caused by
  the subject is fixed like a gate failure: fix, recapture, and if the fix changed what was scored, one more re-score
  at `high` whose score becomes the final score. A fault that is the Builder's (Foundation from `develop` shows it too)
  is filed on siteorigin/builder (`/builder-test`, Step 3) and recorded, not fixed here.
- After every fix it called for, run the same check again on the new tree.
- Record the result in the ledger (`builder check: passed | failed: … | skipped: <why>`) and in Final. Nothing lands
  while the check fails on the subject. A check that cannot run at all (no checkout, or the Builder's own build or
  launch fails for reasons that are not the subject's) is recorded as `skipped: <why>` with the log's lines, and the
  run goes on: that is the Builder's setup, not the subject's design.

## Step 5 — Land

One commit per subject (a family, a kit or a theme is one subject; its descents land in it).

1. `checkpoint.sh diff <slug> baseline --stat` names every path the run changed; read the whole diff once. An empty diff
   (no fix held, or the subject met the bar as it was, and it needed no fixtures) lands nothing but the carried edits: with none, record
   "no change", drop the checkpoints and go to Final with no commit and no pull request; with some, they are the
   subject's commit.
2. **Stage by name**: those paths and the carried edits, never `git add -A`, `git add .` or `git commit -a`. Then
   `git status --porcelain=v1 -uall`: nothing staged that the list did not name, and no capture, sheet or ledger
   anywhere in the tree.
3. With `--approve commit`, pause here (§Approval). Otherwise commit, in the project's convention
   (`feat(<theme>): …` or `fix(<theme>): …`, see `git log`): a subject that names the change on its own terms and three
   to six bullets of what changed. No round numbers, scores or reviewer in the commit, and no AI attribution.
4. `checkpoint.sh drop <slug>` after the commit, never before it. Record the sha.

`--dry-run` changes nothing and commits nothing: drop the checkpoints and go to Final.

## Step 6 — Ship (standalone only)

Skipped with `--no-pr`: the commit stays on the current branch for whoever drives it.

1. `git fetch origin` and `git rebase origin/develop` if it moved; resolve conflicts with the run's context.
2. **Tests, before the push** (4 below), on the rebased tree.
3. With `--approve push`, pause here. Otherwise `git push -u origin <branch>`.
4. Open the pull request into `develop`: a title in the commit convention under 72 characters, and a body with what
   changed and why, the score table (Final's), the score tree at kit or theme scope, what was declined and what stays
   under the bar, and the path of the kept before-and-after image. **Images**: a PR may embed screenshots only through an
   image host the repository names (it names none yet, so none are embedded). No AI attribution anywhere.
5. **Tests, not CI** (run at 2, before the push). GitHub CI is never waited on. Run what it would have run, for this
   change only: the tests the changed files reach (`npx vitest related --run <changed files>`, plus the tests that read
   theme files from disk rather than importing them: `tests/portability.test.ts`, `tests/content.test.ts`,
   `tests/themes.test.ts` and `tests/scaffold.test.ts` for any change under `themes/`), through spotexec when
   `spotexec supported` prints `true`, locally otherwise; `npm run typecheck`; and `npm run build:fast -- --only
   <theme>`. Never the whole suite. Fix what the change broke (a test that pinned the old markup or contract, a type
   error in a changed file), amend the subject's commit, and rerun those tests by path; three fix attempts, then name
   what is still red. A rebase or test fix that changes what the review scored (a component's markup or styles, a
   kit's content) is recaptured, gated, re-scored at `high` and Builder-checked again before the push; that score
   replaces the final score in the PR.

## Step 7 — Before and after, then clear

Pick the pair that shows the most of the run: normally the subject's primary state at 1280 px on its native host,
from round 1's folder and the final re-score's. Read both first. Then:

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/keep-and-clear.sh" .tmp/rdi/<slug> <round-1 png> <final png>
```

It writes `before-after.png` beside the ledger and deletes everything else in the run folder; it refuses anything that
is not a run folder directly under `.tmp/rdi/`. Record its `KEPT` line. A run that changed nothing keeps one capture
(`keep-and-clear.sh <run> <png>`). A blocked or paused run clears nothing: it is resumed from what is there.

## §Approval

Only a gate the caller named with `--approve` (or asked for in words) pauses the run: `commit`, `push`, `descent`.
Do everything that does not depend on the answer first, write `approval: pending — {action}` into the ledger, and end the
turn with:

```
⏸️ Approval needed — {subject}
Where: {step}
Action: {the exact command or change}
On yes: {what the run does next} · On no: {the alternative}

RDI_AWAITING_APPROVAL
```

Anything else is the run's own decision: which host is the weakest, whether a finding is right, which child to descend
into, whether to accept a gate exception. Decide, record it with its price under Decisions, and continue.

## Final

Emitted once, at the end. **The score table is mandatory**, one row per round, built from the ledger:

```
✅ Design improvement complete — {theme} {scope} {id}

📈 Score: {first} → {final} (final re-score) · bar {bar}: {met on every host | not met: {why}}
🏠 Hosts: {host: first → final, …} · weakest: {host}
🔀 {Commit {sha} on {branch} (--no-pr) | PR {url} into develop · tests: {passed | what is red}}
🧪 Builder check: {passed on {builder commit}: {cases} | failed: {what} | skipped: no checkout}

| Round | Score | Δ | Per host | What the review found | What landed |
|---|---|---|---|---|---|
| 1 | {x.x} | — | {native x.x · on-foundation-alt x.x} | {ranked findings, a phrase each} | {concrete changes} |
| 2 | … |
| Final | {x.x} | {+d} | … | {regressions, or none} | {—} |

{Kit and theme scope: the score tree from the ledger.}

Fixed: {N} · Declined: {N}, each with its reason · Deferred: {N}, each with its price
Left under the bar: {child or host, score, what holds it, what it would take | none}
Decisions made without you: {each, with its alternative and price}
⚠️ Notes: {stood-in runtime helpers, gate exceptions, stash tag, load, Codex retries | none}
🔎 Before/after: {absolute path of before-after.png} — {state}
🗂️ Ledger: {absolute path}

RDI_COMPLETE
```

`--dry-run` ends with round 1's one-row table, its findings, what a full run would do, and `RDI_PLANNED (--dry-run)`.
A physical blocker ends with where, what, what landed so far (uncommitted, checkpoints kept), and `RDI_BLOCKED`.

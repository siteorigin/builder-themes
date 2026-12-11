# The ledger

`.tmp/rdi/<slug>/ledger.md`, where `<slug>` is `<theme>-<scope>[-<id>]` (`foundation-component-hero.split`,
`foundation-family-pricing`, `foundation-kit-studio`, `harbour-theme`). `.tmp/` is ignored by git. It is the source of
truth: a run that loses its context reads it and continues from the recorded step. Update it **as you cross each
boundary**, never at the end: a step recorded only on success says nothing about the interruption it was meant to
survive.

Create it from this skeleton at preflight:

```markdown
# rdi: {theme} {scope} {id}

## Header
- goal: {the Goal line}
- subject: {theme} --{scope} {id} · flags: {as passed}
- mode: standalone | --no-pr | --dry-run · approve: {gates or none} · approval: {none | pending — {action} | yes/no — {action}}
- branch: {branch} · base: {base} · baseline HEAD: {sha} · carried edits: {none | paths}
- hosts: {native: theme; on-…} · distinctness: {applied | not applicable (why)} · move: {sentence} ({BRIEF.md | derived})
- codex_vision: {confirmed | unavailable} · model: gpt-6.2-sol · effort: r1 max, later {high|max}
- bar: {8} · budget: {3 rounds + final re-score | N} · outer passes: {0/2} (kit, theme)
- standard: {.tmp/rdi/<slug>/standard.md} (DESIGN.md blob {sha})
- attachment set: {label → path → why}, left out: {…}
- step: {preflight | round N/{budget} {substate} | final-rescore | builder-check | land | ship | final} · child: {id or none}
- builder: {checkout path @ commit | none} · builder check cases: {--starters … --variations …} · builder check: {passed | failed: … | skipped: why}
- commit: {sha} · PR: {url} · tests: {passed | what is red}
- kept: {KEPT line}

## Checkpoints
| label | sha | taken before |

## Brief
{verbatim, written once}

## Score tree            (kit and theme scope)
{references/recursion.md format}

## Rounds
| round | subject | effort | score | Δ | per host | dimensions | gates | review .json | what landed |

## Findings
| id | round | subject | layer | finding | verdict | evidence | price |
verdict: fixed | declined — {reason} | deferred — {price} | wrong — {what the code or pixels show}

## Decisions
{each open question the run closed itself, the choice, the alternative, and its price}

## Must not change
{accumulated}
```

## Round substates

`capturing` → `gating` → `reviewing` → `verifying` → `implementing` → `scored`.

## Resume

Read the ledger, then reconcile with reality before doing anything:

```bash
git rev-parse --abbrev-ref HEAD; git log --oneline -5; git status --porcelain=v1 -uall
bash "${CLAUDE_SKILL_DIR}/scripts/checkpoint.sh" list <slug>
```

- `capturing`: the round folder may be partial. Captures are cheap: move it aside as `r<N>-partial` and capture again
  (capture-matrix refuses a folder that exists).
- `gating`: run the gates again.
- `reviewing`: the call's `.json` path is in the round row. Ask `codex-review.sh wait <out> 1`: `REVIEW_DONE` means
  the answer is there; `REVIEW_PENDING` means the call is still running (its `<out>.pid` is alive), so wait on it
  rather than start a second writer; `REVIEW_DEAD` (it died with the session) or `REVIEW_MISSING` (it never started):
  launch it again on the same captures and prompt.
- `verifying` or `implementing`: `checkpoint.sh diff <slug> round-<N> --stat` shows how far the fixes got. Finish the
  findings not yet marked in the Findings table.
- `scored`: start the next round, or the final re-score; after the final re-score, the Builder check.
- step `builder-check`: run the check again with the Builder, theme, starters and variations the header records (it
  starts from a clean build each time); the last report is in `.tmp/theme-check/<theme>/report.json`. Go on to `land`
  only once the header records its verdict (or `skipped: <why>`) for the tree as it is.
- a `child:` in the header: resume that child's loop from its own rows, then return to the parent at step 5 of the
  outer pass (references/recursion.md).
- step `land` with no commit from this run (`git log {baseline}..HEAD`): commit. A commit but checkpoints still listed:
  drop them.
- step `ship`: `gh pr list --head {branch}` before opening a PR; an interrupted run may already have pushed.
- a `KEPT` line: the captures are gone. Write the final summary from the ledger; never recapture.

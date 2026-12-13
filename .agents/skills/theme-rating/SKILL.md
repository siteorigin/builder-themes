---
name: theme-rating
description: >-
  Rate, compare or re-rate a SiteOrigin Studio theme or one complete site kit out of 10.
  Use for gallery recommendations, a new theme's handover, business fit, flexibility and
  adaptation. Collect comparable evidence and calculate a v1 score without editing rankings.
---

# Rate a theme or site kit

Read [the v1 rubric](../../../docs/RATING.md) and [calibration cases](references/calibration.md).
Use `/theme-rating <id>` for the pack or `/theme-rating <id> --kit <kit>` for one starter website.
For a comparison repeat the same scope, tasks and rubric on each. The default is a read-only assessment
with local evidence. A request to **improve** a surface belongs to [theme-design](../theme-design/SKILL.md).
Keep the global reviewer’s round score and the local component score separate from these marks.

## 1. Set the scope and create a working card

Read [AGENTS](../../../AGENTS.md), the actual offer, `BRIEF.md` and `REVIEW.md` where available.
Translate the promise into a visitor path, an owner edit for each kit and an adjacent use for the theme.
Fix these before judging. Use the committed revision that produced the evidence. Check the tree for
uncommitted changes affecting rendering. If present, report a working assessment until verified on a
committed snapshot. Never commit someone else's edits to obtain a mark.

```sh
node --import tsx .agents/skills/theme-design/scripts/examples.mjs --theme pavilion
rate=.agents/skills/theme-rating/scripts/rate.mjs
mkdir -p .tmp
work=$(mktemp -d .tmp/rating-XXXXXX)
node --import tsx "$rate" init pavilion > "$work/theme.json"
# For a kit-only request, use this instead.
node --import tsx "$rate" init pavilion conference > "$work/kit.json"
```

Run from the repository root after setup. The script reads published and
in-progress themes, excludes the development fixture and prints JSON. Use a new file for each assessment.
It never writes to the catalogue.

## 2. Observe before scoring

1. Follow the [common evidence plan](../../../docs/RATING.md#collect-comparable-evidence). Use
   [capture recipes](../theme-design/references/captures.md), the [browser audit](../theme-audit/SKILL.md)
   and [builder-test](../builder-test/SKILL.md) in assessment mode. Retain reports before rerunning.
   Record what was inspected, interacted with and actually edited. Do not repair the subject mid-rating.
2. Fill `goal` for each kit. Give each check `pass` or `blocked` and a short evidence trail covering the
   whole scope. Leave untested fields null. For each mark supply an integer and evidence, including
   the limiting case. Put full observations in a companion report. No credit for counts, intent or
   untried capabilities. No deduction just because the business is specialised.
3. Complete each kit first. For the whole theme complete `system` and the five `breadth` trials too.
   Compare any disputed rows using [the same inputs](../../../docs/RATING.md#keep-judgements-comparable).
   Only after locking the observations look at an old rating or gallery order.

## 3. Calculate and report

```sh
node --import tsx "$rate" score "$work/theme.json"
# Or, for the kit-only file
node --import tsx "$rate" score "$work/kit.json"
```

A blank, blocked, stale or incomplete card cannot yield a final mark. Report what is known and the exact
recheck needed. The [calculator](scripts/scorecard.ts) checks the revision, roster and shape of the
evidence. The reviewer must verify that the evidence supports the judgement. Never edit the revision
to bypass a stale card. Reassess the changed scope using a fresh card.

Return the following compact report. For a kit omit the theme-only lines.

- **Scope and verdict.** Theme, version, commit, Studio pin, rubric version, assessment date, reviewers,
  sites tested, who it suits and the most important limitation.
- **Checks and evidence.** State what passed, was blocked or remains untested. Give reproducible paths.
- **Kit table.** One row per kit with goal, five marks, result, strongest choice and most limiting case.
- **Theme.** Identity, flexibility, adaptability, business types demonstrated and count, five task marks,
  default, mean, weakest, blend and final recommendation. Distinguish a single kit from a one-kit theme.
- **Next decision.** What to keep, the first changes worth making and where to recheck. On re-rating
  show the old and new evidence for every changed mark and explain changes in coverage.

Return the recommendation to the requester. For a new theme include it in handover or flag missing
evidence. Apply only a separately authorised [editorial change](../../../docs/RATING.md#record-and-publish-separately).
Keep `launchedAt` unchanged when re-rating. Only whole-theme values go in `catalogue/editorial.json`.
A rating alone never requests a deploy, PR, review run or release.

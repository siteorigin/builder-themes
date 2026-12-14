---
name: new-theme
description: >-
  Start, resume, check status or run one stage of a whole new SiteOrigin Studio theme. Turn a goal
  and vision into a spec, scaffold, foundations, components, working site kits, reviewed design and
  handover, with author decisions at the brief, foundations and finished sites. For an existing
  component or page use theme-component or theme-page.
---

# Create a whole theme

Use [CREATION](../../../docs/CREATION.md) as the manual and [theme-design](../theme-design/SKILL.md)
for specialist judgement. The stages below own the branch, decisions and progress. Use
[theme-component](../theme-component/SKILL.md) and [theme-page](../theme-page/SKILL.md) within them.
One theme can have many reviewed surfaces without opening a PR for each.

```text
/new-theme <id> "<Name>"                           start or resume
/new-theme <id> --status                           read only
/new-theme <id> --stage brief|scaffold|foundations|components|content|review|handover
/new-theme <id> --stage components --family <prefix>
  [--bar 8]                                        local DESIGN §7 target when scored
```

## Start or resume

- **Status** reads the available brief and branch without switching, creating files, installing packages
  or starting a review. For another branch use `git show theme/<id>:themes/<id>/BRIEF.md`. Report the
  last evidenced stage, outstanding decisions and next step. Distinguish a missing record from pending work.
- **Otherwise** read [AGENTS](../../../AGENTS.md), [DESIGN](../../../docs/DESIGN.md) §§2, 4, 5 and 7,
  [THEMES](../../../docs/THEMES.md), existing brief, review decisions and supplied spec. Check the tree,
  current branch, base and commits. Use the assigned worktree or the theme's existing branch. For new work
  create `theme/<id>` from current `develop` unless the user supplies a branch. Preserve unrelated edits.
  Check for new Studio pins and shared fixes before final verification. Never edit the submodule in place.
- **Resume from evidence.** Committed Progress travels with the theme. The [local ledger](references/ledger.md)
  in `.tmp/new-theme/<id>/` stores working paths, choices, rejected findings and unfinished steps. If they
  disagree, inspect the diff and correct the ledger. Keep earlier gate decisions. For an interrupted
  family, recapture current source and reuse verdicts only for unchanged inputs. Never infer an approval
  from the fact that a file exists. Report where you are and continue.
- **Single stage** runs only that stage or family. Check its prerequisites against the actual branch.
  Name a missing prerequisite if it blocks the stage. A pre-existing approved spec can supply A1.
  Do not manufacture missing records or silently redo accepted work.

## Author decisions

The normal sequence is **A1** for the brief, **A2** for materials on a real page, **B** for the finished
sites and showcase. Honour the user's explicit approvals, changes to the process and scope. Never approve
on their behalf or treat silence as consent. Resolve routine implementation choices between gates.

At a gate commit the work being shown, present the artifacts, images, viewing route, trade-offs and open
questions, then ask the author to approve, change or stop. Record their actual decision, date and the
revision reviewed in Progress. Keep private wording out of committed files. Process every change request
through [owner review](references/owner-review.md). Before the scaffold, keep findings in the brief or
local notes and transfer the decisions to `REVIEW.md` once the folder can hold it.

For a choice dialog use **Approve**, **Change**, **Stop here** and accept written feedback. If the
author dismisses it or the answer is ambiguous, leave the decision open. The [Claude Code gate study](references/gate-answers.md)
documents a [diagnostic probe](scripts/gate-answer-probe.mjs) and a proposed recorder. The probe is
optional research tooling. It grants no approval and is separate from running a theme.

**An approval covers what it showed.** Compare the approved revision to the current tree, including
uncommitted changes, before later gates. A changed purpose or family structure reopens A1. Changed
foundations, motion or usage rules reopen A2. Show the difference beside the earlier approved rendering
at the next gate. After B take changed visible work back to B before handover. Changes to Progress alone
leave the design approval intact.

## 1. Brief

1. Draft the [spec](references/brief.md) from the goal and vision. Ask only for material missing context.
   Work out a visitor journey, owner edit, phone and desktop compositions, data ownership, a distinguishing
   choice by family, first kit and a contrasting second use. Plan the [pictures](../../../docs/IMAGES.md)
   including the hardest replacement. Record the [tasks used at rating](../../../docs/RATING.md#fix-the-test-before-seeing-the-result).
   For each distinctive section name the visitor task, the edit its owner needs and what supports it:
   a control, a slot for blocks, a data binding or a design deliberately left fixed. Match scope to the brief.
2. Compare against every existing design. Use the [research](../../../docs/research/README.md) and
   [decision method](../../../docs/research/decisions.md) to say why each choice belongs here. The new
   theme owns its differentiation. Leave the neighbours unchanged. Test the closest comparisons with
   neutral colours and without photos. Keep a real rejection condition for each.
3. Save `themes/<id>/BRIEF.md`. An independent [overlap check](references/codex.md#overlap-stage-1) can
   challenge the draft. Address high overlaps and disclose any still open at A1. On approval record it
   and add a short planned entry to `docs/THEMES.md`. Keep the theme directory clear except for the brief.

## 2. Scaffold

- Follow [setup](../../../AGENTS.md#commands) and use the
  [affected checks](../../../docs/CREATION.md#choose-the-checks) throughout. Note the separate
  [Studio checkout](../../../docs/STUDIO.md) needed for real project checks. If missing, record the
  unverified steps while continuing independent work.
- Run `npm run new-theme -- <id> "<Name>"` once. Use the agreed licence (scaffold default MIT-0).
  Verify `IN_PROGRESS_THEMES`, empty content wiring and the plain contracts for every current Foundation
  ID in `components/order.json`. Test scaffold and portability and run the fast build.
- Run `npm run studio:check -- <id> --starters blank,showcase`. Confirm load and export. Keep design
  judgement for the authored components. Record and commit the scaffold.

## 3. Foundations

Follow the [foundations reference](references/foundations.md). Make the tokens, fonts, base CSS, contrast
pairs, description, guidance and motion default. Draw the sheet and focus views. Compare them against
Foundation and the closest peer. Check contrast on every ground and actual widths on a page with the
shell. Use the [independent sheet review](references/codex.md#foundations-stage-3) where available.
Re-render after changes. Create `REVIEW.md` from [the template](references/review-template.md) and write
the usage map. Bring that page, measurements, contrast summary and sheet to A2.

## 4. Components

Start with the shell and [one journey](../../../docs/CREATION.md#make-one-journey-work-first). Prove an
opening, facts or list, inner page and next action with the intended artwork, an ordinary replacement and
no pictures. Use the smallest real kit content needed to see these together. Record it for stage 5.
Then cover the remaining families from the actual order file. Respect `--family` when supplied.

For each family mark it designing, run [theme-component](../theme-component/SKILL.md), then the
[review brief and evidence](../theme-design/SKILL.md#supply-the-specialist-review). Check all its IDs.
Compare native peers by structure and reflow. Use the [distinctness check](references/codex.md#distinctness-stage-4)
where available. If it is a restyle, change the composition and recapture. After a second restyle verdict
show the two results and let the author direct a change, keep it or defer the choice to B. Preserve the
send-back count on resume.

Then check its editing. Compare the IDs reviewed with `order.json`, adding any the brief did not plan.
Make the owner edit named in the brief through the support it names. Check the declarations Studio
relies on and the rebuild result with the [owner editing checks](../../../docs/CREATION.md#check-what-the-owner-can-change).
Record each family's result once in Progress, splitting out any ID that differs, and give a shared
decision one line in `REVIEW.md`.

Commit the family and record evidence against the revision. Show any below-target result with its
reason. Mark unavailable independent reviews unjudged. The optional local bar never changes the global
workflow's own score or stopping conditions.

## 5. Content

Run [theme-page](../theme-page/SKILL.md) across the planned sites. Complete their distinct journeys,
pictures and notices, collection and page layouts, reusable patterns, variations, defaults and metadata.
Check all [Studio-required IDs](../../../shared/builder-requirements.ts). Keep unsupported integrations
honest. Reconcile the actual components and sites against `aiProfile.guidance` and `ai-examples.ts`.
Give every kit in the pack a row in Progress, including kits added after the brief. Check that Studio
returns each assistant example in a kit that offers what it needs, and record the kit.

Exercise each kit, not just the default. Run the relevant content, names, media and portability checks.
Capture every kit with the shell. Use [theme-audit](../theme-audit/SKILL.md) on built routes and
[studio-test](../studio-test/SKILL.md) for real projects, including the picture-free and sample imports.
Record any inaccessible states, unsupported interactions or pending fixes before committing.

## 6. Review

1. Review the [whole result](../../../docs/CREATION.md#review-what-people-get). Walk Home to the key
   decision and back in each kit, read the full pages against the usage map, check the showcase and the
   reverse hosting sweep. Review the weakest real journey as one named surface. Use the global
   `/design-review` workflow where available, respecting its branch and PR scope. Within this branch
   use its diagnostic mode or an in-place critique as [theme-design](../theme-design/SKILL.md) describes.
2. Recheck corrections in the original case and on affected pages and hosts. Record the result and
   anything still unjudged. Keep the actual scored revision distinct from later unscored changes.
3. At B, first show revisions to earlier decisions. Present the showcase, kits and real viewing routes.
   Use `npm run studio -- <id> --watch` after the author has quit any existing instance, and
   `npm run showcase -- --theme <id> --starter <kit> --watch --port <n>` with distinct ports for live
   kits. Include a change to try, the approved and revised evidence, remaining risks and under-bar
   items. Process notes through [owner review](references/owner-review.md).

## 7. Handover

Follow the [handover checklist](../../../docs/CREATION.md#hand-it-over). Record the actual design in
`docs/THEMES.md`, run the thumbnail build, review Insert and recheck the final sites. Use
`npm run studio:check -- <id> --variations all` with and without `--sample-images`. Preserve each report
before the next run. State explicitly if real Studio checks are still outstanding.

Bring the [owner edit evidence](../../../docs/CREATION.md#hand-it-over) together in Progress: an edit
that survives save, reopen and export at phone and desktop widths, and a placement on another theme.
Reuse earlier runs that still match the revision. Keep checks performed, intentional exclusions and
unresolved Studio limitations apart.

Use [theme-rating](../theme-rating/SKILL.md) on the final committed design. Return kit marks, the whole
theme result and evidence, or identify the missing checks. Reuse verified evidence for that revision.
If a consequential finding leads to changes, recheck them and revisit B for visible changes.

When a completed theme is approved for the published list, include its registration, README and
[editorial rating and launch date](../../../docs/RATING.md#record-and-publish-separately). Check
ship readiness and inspect the reproducible test-signed package, covers and captures. Keep an unfinished
theme in progress. Neither path dispatches a production release.

Summarise branch, commits, gate dates, family and kit coverage, changed contracts, failed or unverified
checks, reasons and how to try the theme. Stage only intended files. Open or update the PR into `develop`
when requested. Never include private notes, raw captures, generated build output or attribution in commits.

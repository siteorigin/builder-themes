# Working in the theme worktree

Run the assigned pass only. The coordinator handles worker launches and author decisions.
Start with `AGENTS.md` and `.agents/skills/theme-design/SKILL.md`.
Paths below start at the assigned tree. Read the theme's `BRIEF.md` and `REVIEW.md` when present.
Keep everything local. No issues, PRs, pushes, branch changes, signing, catalogue changes or release.
Never patch `studio/`, edit another theme, change the shared scaffold or start the global review workflow.

Use a fresh directory in `.tmp/new-theme/<id>/` for each pass, e.g. `design-01/`, `repair-01/`,
`use-01/` and `verify-01/`. Save `report.md` there. Identify the branch, HEAD, any uncommitted
inputs, Studio pin, app revision, cases, commands, exit status, images and paths. Preserve results
before another command replaces them. Return the revision, report path, findings, gaps and next step.

**Reviewers** may write only scratch evidence, builds and disposable projects. Report unexpected
source changes. **The writer** owns source edits, scoped local commits, Progress, `REVIEW.md` and the
ledger described in `.agents/skills/new-theme/references/ledger.md`. Keep private material, raw
reviews, screenshots and machine paths out of commits. Recheck the revision at every handoff.

### Studio in a fresh worktree

Use the app checkout selected in `docs/STUDIO.md`. Resolve its absolute path once, record the revision
in the ledger and pass `SITEORIGIN_STUDIO` to each worker process. A new worktree may have no sibling
checkout. If none was specified or found, after `npm run setup` make an isolated local copy at the
pin. Reuse this path for subsequent passes on the same pin.

```sh
mkdir -p .tmp
app=$(mktemp -d "$PWD/.tmp/theme-studio-XXXXXXXX")
git clone --local --no-hardlinks studio "$app" &&
  git -C "$app" checkout --detach "$(git rev-parse HEAD:studio)" &&
  (cd "$app" && npm ci && npx playwright install chromium && npm run build) &&
  export SITEORIGIN_STUDIO="$app"
```

If the app is unavailable, continue independent checks and identify exactly what remains unverified.

## Build

Follow stages 1–5 in `.agents/skills/new-theme/SKILL.md` and `docs/CREATION.md`. Use the repository's
`theme-component` and `theme-page` skills for implementation. Stop at any undecided author gate
and send the evidence to the coordinator. For a delegated choice record **delegated**, scope, date,
revision, rationale and alternative considered. Never record that as author approval.

1. **Define the test before designing.** Follow `new-theme/references/brief.md` under the repository
   skills. For each kit name the visitor question, route to an answer and next action, a single
   consequential edit the owner makes, and every place that should reflect it. Include empty data,
   replacement art, mobile composition and a contrasting second use. Check `docs/THEMES.md`,
   `docs/research/README.md` and `node --import tsx .agents/skills/theme-design/scripts/examples.mjs`.
   Compare all current designs. Give each close neighbour a concrete reason to reject a lookalike.
   At A1 keep only `BRIEF.md` in the new theme folder.
2. **Create the draft once.** Run `npm run setup`, ensure Playwright Chromium is installed and run
   `npm run new-theme -- <id> "<Name>"` with the agreed licence. Confirm `IN_PROGRESS_THEMES`,
   preserved brief, empty content lists and the actual `components/order.json`. Keep the initial
   draft check below. Run scaffold and portability tests, the fast build and
   `npm run studio:check -- <id> --starters blank,showcase`. Open both exports. Log failures and
   fix them in the new theme as the work proceeds.
3. **Make the starting point usable.** Design the shell, foundations, opening, decision, detail
   and next action together. Build a small default kit with a real Home, inner destination,
   purposeful navigation, `sampleSiteName`, site types, tags and defaults. Give it one reusable
   pattern and a second look to stress the token choices. Where data repeats, use a single source
   with entry, archive and empty states. Never invent proof. Plan pictures and rights under
   `docs/IMAGES.md`. Try intended art, an ordinary substitute and no image. Show a working page
   beside `npm run foundations -- --theme <id>`. At A2 record what the type, colour, spacing,
   motion and actions mean in `REVIEW.md`. Prove the first owner edit before repeating the design.
4. **Finish the system.** Give Studio the six page layouts `intro`, `services`, `about`, `contact`,
   `pricing` and `faq`. Keep `intro` a single `intro.page` using the page title. Work family by
   family through the actual order. Resolve every starter component through a deliberate design or
   a justified contract decision. Honour `shared/builder-requirements.ts` and portability. Capture
   variants, adverse fixtures, Insert, editor changes, host swaps and phone reflow. Finish each
   promised kit, layouts, patterns, variations, media notices, defaults, guidance and examples.
   Exercise all sites as stage 5 specifies. Report the build for independent critique. Leave B open.

### Check the draft itself

From the worktree run the bundled helper, saving stdout as JSON in the pass directory. Substitute
the actual ID. First run after scaffolding, again while resolving findings and before presentation.

```sh
id=pressroom
node --import tsx ".tmp/new-theme/$id/workflow/check-draft.mjs" "$id"
```

Some repository checks select only published themes. This check uses the current draft directly.
A plain scaffold is expected to fail. Sort the findings by family. For example, check for a sticky
header depending on a peer's private class, fixtures named `default` colliding with generated
captures, or a gap control whose target has no grid or flex layout. Use a local hook, meaningful
distinct cases and working controls. Confirm by capturing, dragging and resetting. Never work
around an unchanged template warning with a cosmetic edit. Resolve the cause and rerun.

## Design

Use `.agents/skills/theme-design/references/review-brief.md` and `captures.md` beside it. Review
the named journey in place. Inspect the current rendering before previous verdicts.

- Start with a contact sheet of all kits. Open full-size captures at reading scale. Compare Home,
  decisive inner page, generated route and ending in their shell at 360, 768 and 1280 px. Look at
  the first fold, intermediate breakpoints and transitions between sections.
- Round one tests the concept, hierarchy, first action and phone composition against the brief,
  Foundation and the closest designs. Strip colour and photos. Try a replacement. Identify what
  should survive repairs and what feels borrowed.
- Round two starts from the revised build. Find the weakest kit and inner page. Stress long copy,
  sparse data, named looks, focus and empty states. Inspect Insert and the showcase. Place a
  foreign component here and use this theme's components on other hosts. Focus later rounds on
  unresolved decisions and the consumers of earlier fixes.
- Rank by harm to visitors and owners. For each stable finding ID give the affected cases, visible
  evidence, likely shared cause, preferred change and acceptance test. Name strengths, trade-offs
  and anything unjudged. Tie any score to the captured revision and rubric.

## Use

Be a first-time visitor and then the person maintaining **each kit**. Try the brief's tasks before
reading implementation or earlier reports. Use a real browser and a disposable Studio project.
Never submit real enquiries, place orders, connect providers or change the author's projects.

1. Start at Home. Use visible controls to find the answer, visit a detail or generated entry, take
   the next step and return. Try a deep link, Back and an empty state. Use phone touch and desktop
   keyboard. Test menu, focus order and return, Escape, active links, scrolling and each distinctive
   interaction. Check actual changes in content, movement, edge taps and reversibility. Explain
   hesitation, dead ends, misleading promises and what was easy.
2. Follow `.agents/skills/theme-audit/SKILL.md`. Run
   `npm run audit -- --theme <id> --all-variations --widths 360,768,1280`. Include the showcase.
   For a kit shipping in a named look also run with `--starter <kit> --no-variation` in place of
   `--all-variations`. Exercise shops with and without `--shop-samples`. Preserve `.tmp/audit/`
   results per invocation. Compare expected routes including entries and taxonomy with distinct
   routes actually opened, separately from page-width and interaction counts. Inspect warnings
   and full-size screenshots, including open states. A scripted pass can miss the entire task.
3. Follow `.agents/skills/studio-test/SKILL.md` and `docs/STUDIO.md`. Run
   `npm run studio:check -- <id> --variations all` without and then with `--sample-images`.
   Save `.tmp/theme-check/<id>/` before each rerun. Verify development source, `loaded`, `refused`,
   cases, warnings and exports. Inspect editor, desktop and phone images. Raise `--max-pages` above
   the default 40 if the route inventory needs it. Here `none` means the shipping look.
4. **Drive the editor separately.** Run `npm run studio -- <id> --no-launch`. Start the Studio
   driver with `SITEORIGIN_DRIVER_DEV_PACKS` pointing to the absolute development packs directory
   it printed. Without a configured MCP server, use the checkout's `tests/driver/client.ts` from
   a scratch Node script. Use `connect({ contained: true, env: { SITEORIGIN_DRIVER_DEV_PACKS } })`,
   request `session.start` with the kit project and scripted provider, check `result.session.themes`
   for source `dev`, inspect `ui.snapshot` and use the driver's UI operations. Check each reply's
   `ok`, request `session.close` and disconnect in cleanup. Keep user settings unchanged.

   Change the brief's key fact once. Leave the field or close Content, wait for a saved revision,
   reopen and confirm it persisted. Export
   locally, open the result and check every dependent page, card, label and link for stale promises.
   See the Conference time change in `docs/research/places.md`. Try a long name, insert a section,
   change a variant, drag and reset a handle, replace a picture or reorder a list. Confirm the
   export reflects the edits. Close disposable sessions. Untouched imports cannot prove editing.

### The full report

Give a short narrative for each kit even on a clean run. Include the quickest successful path,
where a person could get stuck, what an owner can safely change and which checks remain. Link
the evidence. Prioritise fixes across kits and keep IDs stable through retests.

| Kit, look and media | Task, viewport and input | Route and controls used | Outcome and evidence | Coverage gaps |
| --- | --- | --- | --- | --- |

| ID and impact | Steps and observed result | Expected result and reason | Likely source and affected sites | Acceptance test and before image |
| --- | --- | --- | --- | --- |

Separate defects, design judgements, normal owner setup and upstream limitations. Include counts,
warnings and skipped paths. A refused import, missing route or untested owner task stays open.

## Repair

Read the named report. Reproduce each finding and group repeated symptoms by cause. Fix the
owning layer inside the theme and inspect all consumers. Keep the usage map current. Add focused
regression coverage where repeatable. Rerun affected checks per `docs/CREATION.md`. For every ID
record the disposition, files, affected kits and hosts, exact replay, before/after images and
remaining risk. Explain any disputed finding with evidence. Return the revised tree for verification.

## Verify

Independently rebuild and replay every original failure with the same route, viewport, look,
media and input. Repeat the affected full journeys, editor changes and exports. Inspect shared
consumers and rendered differences. Rerun affected design, audit and Studio cases. Only carry
evidence forward for unchanged inputs. Report regressions and missed fixes.

| ID | Retested revision and route | Evidence after repair | Resolved, open, blocked or disputed, with reason |
| --- | --- | --- | --- |

## Present B and hand over

The writer reconciles every kit and finding against the brief. Run the draft check with
`--pictures` to require a clean result and draw unsigned previews, covers and captures for the
in-progress theme. Inspect the named images in `pictures.directory` using `covers.json` and
`captures.json`. Check small sizes and any cut pages. Run `npm run build -- --only <id> --require-previews`
and inspect Insert. Run `npm run lint:design -- --theme <id>`, affected Vitest files,
`npm run typecheck` and `npm run build:fast`.
Give the coordinator one report linking the original findings, fixes and independent retests.
Identify any blocker, unverifiable claim or remaining author decision.

Serve the showcase and each kit via `npm run showcase -- --theme <id> --watch --port <n>`,
adding `--starter <kit>` per kit on distinct free ports. Verify the URLs and provide an edit to
try in Studio. Keep previews available for review. Await B. After explicit approval follow stage 7
of `new-theme` for the local handover and `theme-rating` on the final committed design, including
every kit. Return visible changes for review. Keep `IN_PROGRESS_THEMES` and stop before publication.

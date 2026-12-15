# Getting review evidence

First decide the question. A fast rendered fixture can expose a broken crop. A static picture cannot prove
a working menu, the result of moving an editor handle or a connection to a new record. Pair the appropriate
tools. Commands run from the repository root after setup and installing Playwright Chromium.

## Pick the cases

| Subject | Capture | Add when checking the work |
| --- | --- | --- |
| One component | Default, every non-default option individually, authored fixtures, consequential combinations, native and foreign hosts | Insert from blank, move, drag, reset, long copy, no link or picture, one and many items, other scripts and RTL |
| Family | Every ID from `components/order.json` for the prefix, all the above, plus native peers from other themes | Compare the most similar two at the same width. Explain the different jobs or combine them |
| Page or kit | Shell on, every declared route, shipping look, most different look and unvaried base when applicable | Direct arrival, first screen, below the fold, footer, generated pages, no pictures, open and failure states. For [pictures that depend on each other](../../../../docs/IMAGES.md#when-the-pictures-tell-one-story), ordinary photos with a portrait and no pictures with a longer heading |
| Theme | Real kit journeys, showcase, each kit in every look for the final pass, foreign components hosted on this theme | Mixed page, collection routes, Insert, author edits, fresh project and website export |

List **source**, **host**, **look**, **state** and **width** separately. For a full component review
include its own site, switch family and every published host. Foundation's switching fixture is useful
here. Omit the fixture as a design peer because it adopts Foundation's components. Sweep the other direction
when changing a host. A targeted diagnostic can start with the native case and an unlike host. Say which
matrix is outstanding. Compare other themes' own designs in separate native captures.

## Global design review

For Steps 3 and 4, reuse [capture](../../../../scripts/capture.ts) as the opt-in harness for fixture and
kit states. Use the global skill's own run directory, fresh round or final directory and cleanup rules.
It supplies an absolute `DESIGN_CAPTURE_DIR` under the system temporary `design-review/<run>/<round>/`.
Create that round directory as the workflow specifies, then use **`--review-out <name>`** for each subject.
The name is one plain directory name. It writes only to a new or empty child. An unset variable, a linked
folder or an existing set of shots should stop the capture.

```sh
npm run capture -- --theme pavilion --starter conference --shell --review-out conference
npm run capture -- --theme pavilion --starter conference --shell --no-variation --review-out conference-base
```

For a component, repeat `--theme <source> --component <id> --site <host> --review-out on-<host>` for the
host list in the brief. Keep labels, input data, widths and cases the same in each new round and the final
capture. Keep the absolute round path in the ledger. With `DESIGN_CAPTURE_DIR` still set, run the following.

```sh
round=${DESIGN_CAPTURE_DIR:?set the absolute review directory}
bash .agents/skills/theme-design/scripts/capture-matrix.sh check "$round/conference/measurements.json" "$round/conference-base/measurements.json"
node .agents/skills/theme-design/scripts/sheet.mjs "$round/conference.png" --cols 2 --max-height 900 "$round/conference/home--1280.png" "$round/conference/home--360.png"
```

The global comparison pairs PNGs **in the top level** by name. Put the selected full-size frames or sheets
there with stable, descriptive filenames each round. Keep all source cases in the named child directories.
Use the workflow's live browser harness for interactive states the static captures cannot reach. Check the
current installed skill if its flags or directory conventions have changed.

A normal global run owns its checkpoints, visual rounds, verification and PR. Do the local preflight before
it. During the visual rounds render and inspect. Run affected tests and type checking at the global
workflow's verification step. Never start one PR workflow inside another. For a diagnostic with existing
evidence, `/design-review Pavilion conference Home --medium ui --shots <dir> --dry-run` scores once.
Select a directory of relevant images and verify the current branch and working tree first.

## Local authoring and diagnosis

The [matrix helper](../scripts/capture-matrix.sh) runs ordinary `npm run capture` commands into fresh
folders in the checkout. Use a new path per run in `.tmp/`. Keep any design-review artifacts in the global
run directory as above. Local examples follow.

```sh
tools=.agents/skills/theme-design/scripts
bash "$tools/capture-matrix.sh" component foundation hero.split .tmp/review/hero-1 --hosts broadsheet --states
bash "$tools/capture-matrix.sh" kit pavilion conference .tmp/review/event-1 --variations civic,none
bash "$tools/capture-matrix.sh" foreign pavilion .tmp/review/guest-1 --from foundation --widths 360,1280 hero.split
bash "$tools/capture-matrix.sh" showcase pavilion .tmp/review/showcase-1
```

- Component output is `native/` and `on-<host>/`. The following builds a full host list from the current
  registry, including the switch fixture for Foundation. The helper skips the native ID.
  ```sh
  hosts=$(node --import tsx --input-type=module -e "import { PUBLISHED_THEMES as p } from './themes/index.ts'; console.log([...p.map(t => t.id), 'foundation-alt'].join(','))")
  bash .agents/skills/theme-design/scripts/capture-matrix.sh component foundation hero.split .tmp/review/hero-all --hosts "$hosts"
  ```
- A kit's `default/` is the shipping look. `none` requests the base. A look identical to the shipping one
  is skipped. In the example Conference ships in Civic. The reverse `foreign` sweep uses all non-shell IDs
  from the source when none are named. These commands can generate many files.
- `--starter showcase` uses Studio showcase starter. `npm run showcase -- --theme <id>` builds
  [this repository's showcase](../../../../scripts/showcase-state.ts) with fixture selection. Verify which
  cases a showcase actually includes. `--mix foundation,<id>` adds a mixed page.
- Plain `npm run capture` replaces its default subject folder. Use `--out .tmp/<new-path>` for preserved
  local comparisons. Always specify `--theme`. A source kit stays on its own theme.

## Check line length by role

For a type decision, add **390** to the usual widths. Use the same widths again in every round.
For example, run the following locally. In a global review add `--review-out letters`.

```sh
npm run foundations -- --theme broadsheet
npm run capture -- --theme broadsheet --starter review --shell --widths 360,390,768,1280
```

1. Read `.tmp/foundations/broadsheet/type.json`. Check the intended body face actually loaded.
   The sheet estimates measure from its average advance, target characters and line fill.
   It uses 76 characters for prose and 60 for a lead. These are starting widths. Apply the
   [house rule](../../../../docs/DESIGN.md#7-measuring-it-the-review-rubric) to the **actual** median
   and longest lines at 1280, by role. An estimated measure can still land outside its role's range.
2. In `measurements.json` open `cases["letters--1280"].paragraphs` and find the lead beginning
   “Agree, disagree”. Compare the same text at 390. Verify the [role](../../../../docs/DESIGN.md#31-typography)
   and `roleFrom` first. Use `data-measure-role` only to correct a wrong classification.
   Fewer than three lines generate no record. Read those on screen as well.
3. In the [study follow-up](../../../../docs/research/publications.md#measure-the-rendered-lead) the
   lead wrapped onto three lines at desktop and four on the phone. Inspect `lineChars` including the
   last line, `medianFullLine` excluding the last line, `longestLine` and the content width. Look for
   a short isolated ending, a cramped label or a new overflow after changing the font or the owner’s
   copy. The matrix helper leaves this judgement to the reviewer.

## Read the results before scoring

1. Verify `sourceTheme`, `siteTheme`, `subject`, `shell`, `variation`, `widths` and `caseNames`. Reconcile the
   expected fixtures or routes with the names. Verify one `<case>--<width>.png` per measured case and
   the planned additional states. Open the pictures. A missing case, wrong subject or blank state needs
   a corrected capture.
2. The matrix also checks for missing files, missing measures, `notServed`, broken pictures, document
   overflow and non-prose rectangles under 44 px on widths below 600. Inspect `measurements.json` for
   offenders. Verify a measured target in the built page by touching its edges and neighbour and tracing
   focus. [The Purlin example](../../../../docs/research/services.md#purlin) shows why. If verified,
   document the exception by file, case, width and observed hit area. Use `check --allow` only on the
   affected file with a narrowly anchored case and finding. A passing measurement cannot prove legibility.
3. The static renderer waits for fonts, requests image decoding, uses reduced motion and emulates touch
   below 600 px. `--states` adds hover and focus only where it finds a first visible link, button or
   summary under `#main`. Look for runtime helpers reported as no-ops. Use
   [theme-audit](../../theme-audit/SKILL.md) and actual input for the shell, menus, other controls,
   keyboard paths, open, active, error and loading states. Verify normal motion separately.
4. [Slice](../scripts/slice.mjs) long pages at reading size. [Tile](../scripts/sheet.mjs) up to 12 frames
   per sheet for comparison. It labels by basename and flags a cut, so give identical filenames distinct
   labels or separate sheets by host. A cut tile says nothing about the unseen footer. Respect the global
   30-image limit per reviewer call and any smaller reviewer limits. Keep the selection stable. Include
   the adverse state and the previously weakest host at full size.
5. Record the viewing route, expected and seen cases, missing coverage, preserved strengths, changes and
   rechecks. Confirm the final pictures come from the version delivered. A score from an earlier revision
   stays attached to it.

```sh
node .agents/skills/theme-design/scripts/slice.mjs .tmp/review/event-1/default/home--360.png .tmp/review/parts
node .agents/skills/theme-design/scripts/sheet.mjs .tmp/review/event.png --cols 2 --max-height 900 .tmp/review/event-1/default/home--1280.png .tmp/review/event-1/default/home--360.png
```

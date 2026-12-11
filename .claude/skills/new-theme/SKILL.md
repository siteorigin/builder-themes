---
name: new-theme
description: Build a new SiteOrigin Builder theme from a brief to a reviewed theme on its own branch, in stages with author gates (brief, foundations, showcase and kits). Use when a theme author wants to start, resume or drive one stage of a new theme.
---

# /new-theme

Takes a theme from a conversation with its author to a reviewed theme on its own branch: a brief, the scaffold, the
foundations, Foundation's component IDs redesigned in the theme's own language plus components of its own, content,
a theme-level review, and a handover the author can try and open a pull request from. The author steers at three
gates; between them the skill works on its own.

```
/new-theme <id> "<Name>"                  start a theme, or resume it where it stopped
/new-theme <id> --stage <stage>           run one stage and stop (brief, scaffold, foundations, components,
                                          content, review, handover)
/new-theme <id> --stage components --family <prefix>   one component family
/new-theme <id> --status                  say where the theme is and what comes next, and change nothing
  [--bar 8]                               the score a family must reach (DESIGN.md §7 "crafted")
```

Read first, every run: `AGENTS.md`, `docs/DESIGN.md` (§2, §4, §5, §7 in full), `docs/THEMES.md`, and the theme's
`themes/<id>/BRIEF.md` if it exists. Each stage names the other documents it needs.

## Stages and gates

| # | Stage | What it makes | Ends at |
| --- | --- | --- | --- |
| 1 | `brief` | `themes/<id>/BRIEF.md`, checked against every other theme | **Gate A1**: the author approves the brief |
| 2 | `scaffold` | `themes/<id>/` with every Foundation component ID as a plain contract (#73) | builds and tests green |
| 3 | `foundations` | tokens, base stylesheet, fonts, contrast pairs, motion, AI guidance | **Gate A2**: the author approves the foundations sheet |
| 4 | `components` | every family redesigned from the brief, each through `/recursive-design-improvement` | every family at the bar, or recorded under it |
| 5 | `content` | layouts, patterns, kits, variations, collection layouts, defaults | content tests green |
| 6 | `review` | `/recursive-design-improvement <id> --theme` | **Gate B**: the author signs off the showcase and kits |
| 7 | `handover` | `docs/THEMES.md` updated, every check green, the summary | the author tries it and opens the pull request |

A1 and A2 together are the issue's "gate A": nothing is designed until the author has agreed what the theme is and
what it is made of.

**At a gate**, commit first, then show the author what they are approving (the files' paths, the images read into the
conversation, the open questions) and ask with `AskUserQuestion`: **Approve**, **Change** (their notes), or **Stop
here**. Never approve on the author's behalf, and never pass a gate on silence. **Change** notes, at any gate, go
through [references/owner-review.md](references/owner-review.md): written up into `themes/<id>/REVIEW.md` (their meaning kept, their wording cleaned), split
into observations, traced to their source, grouped by cause, routed to the gate whose decision they change, settled
by reference synthesis where nothing settles them yet, and written as design decisions where they govern. The work goes round the stage
it belongs to and comes back to the gate with the round's findings table. An approval is recorded in the brief's Progress section with the date and the commit it
approved.

**An approval covers what it showed.** Later work that changes what a gate approved reopens it: the brief after A1
(`themes/<id>/BRIEF.md`'s sections above Progress; edits to Progress itself do not count), the foundations after A2 (`tokens.ts`, `base.css.ts`,
`fonts.ts`, `contrast.ts`, `pack.ts`, the motion default, and the usage map in `REVIEW.md`'s Decisions), the theme after B.
The design loop may change an approved file when a finding needs it, but never quietly: it records the change in the
run ledger as reopening the gate, and the next gate shows it first. Check with `git diff <approved
commit>..HEAD -- <those files>` before each later gate: a changed brief or foundations go back in front of the author
at the next gate (the new sheet beside the approved one), and any change after Gate B goes back to Gate B before the
handover.

**Between gates**, decide open questions yourself, record each decision and its price in the run ledger, and keep
going. Ask only at a gate, or when the brief cannot settle something the author would mind (a font they named that
the Builder does not ship, a kit that needs a feature the Builder lacks).

## Run state and resuming

Two records, so a run survives a lost context, a restart or another machine:

- **`themes/<id>/BRIEF.md`, committed:** the approved brief and its **Progress** section: the bar, each gate with its
  date and commit, each family's status (`pending`, `designing`, `at bar <score>`, `under bar <score>: <reason>`,
  `sent back`) with its send-backs and the commit its score was recorded against, the distinctness verdicts, content
  and review status, and the theme review's score tree. It is the source of truth: it travels with the branch, so
  everything a later gate or a resumed run needs is written here, not only in the ledger.
- **`.tmp/new-theme/<id>/ledger.md`, not committed:** the working log: decisions taken with their price, Codex calls
  (their `.out` paths and verdicts), the `/recursive-design-improvement` ledgers each family used
  (`.tmp/rdi/<id>-<scope>/`), findings declined and why. `references/ledger.md` is its shape.

**`--status`** changes nothing: it reads the brief from the theme's branch without switching to it (`git show
theme/<id>:themes/<id>/BRIEF.md`) and the ledger if there is one, and says where the theme is and what comes next.

**On every other start**, before doing anything else:

1. `git status`, the branch, and `git log --oneline develop..HEAD`. The theme lives on `theme/<id>`, branched from
   `develop`; create it if this is a new theme, switch to it if it exists. Uncommitted work in the theme's folder is
   this run's own: keep it, and say so. When `develop` has moved since the branch last took it in, merge it
   (`git merge develop`), so the repository's own fixes (a Builder submodule moved forward, a test corrected) reach
   the theme before its checks run.
2. Read the brief's Progress and the ledger. Where they disagree, the committed Progress wins, and the ledger is
   corrected.
3. A family marked `designing` was interrupted. If its `/recursive-design-improvement` ledger exists, resume that run
   (it is resumable from its own ledger). If not, recapture the family and start its loop again from its current
   source; never trust a score that was not recorded against the current commit. A send-back already counted in
   Progress is not given again.
4. Report in two lines where the theme is and what this run will do, then do it.

`--stage <stage>` runs that stage only, then stops, even when it ends at no gate. A stage whose prerequisites are
missing (an unapproved gate before it, a stage before it not done) says what is missing and stops.

## Prerequisites

- **The scaffold (#73).** Stage 2 needs `npm run new-theme` to create every one of Foundation's component IDs as a
  plain contract. Check after scaffolding: every ID in `themes/foundation/components/order.json` is in the new theme's
  `components/order.json`. If only the header and footer are there, the scaffold predates #73: stop before stage 4 and
  say so. Do not write the missing contracts by copying Foundation's components; that is the restyle this skill exists
  to avoid.
- **The design loop (#74).** Stages 4 and 6 need `.claude/skills/recursive-design-improvement/SKILL.md`. Without it,
  stop before stage 4 and say so. Stages 1 to 3 run without either.
- **A green `develop`.** Before stage 2, `npx vitest run tests/content.test.ts tests/portability.test.ts` on
  `develop`. If they fail there (for example, the pinned Builder submodule behind a field Foundation's pack already
  uses), the repository needs that fixed first, through its own pull request: every stage's checks would fail for
  reasons that are not the theme's. Say so and stop.
- **A SiteOrigin Builder checkout** for the Builder checks (`docs/BUILDER.md`): `SITEORIGIN_BUILDER`, or `../builder`,
  with `npm ci` run in it. The theme is checked inside the Builder itself at the scaffold, the content and the handover
  (`npm run builder:check`, the `/builder-test` skill), and the author tries it there at Gate B (`npm run builder`).
  Without a checkout, say so at the start and record each Builder check as skipped; the handover needs one.
- Node with this repository's dependencies (`npm run setup`), Playwright's Chromium (`npx playwright install
  chromium`), and a signed-in Codex CLI (`codex exec`). Codex calls go through `scripts/codex.sh` in this skill
  (`references/codex.md`).

## Stage 1: brief

The brief is what every later stage designs from and is reviewed against, so it is specific: a reviewer must be able
to say whether a capture keeps it.

1. **Talk to the author.** A few questions at a time, with `AskUserQuestion` where there are sensible options and
   free text where there are not: who the sites are for (the kinds of business, their visitors), the mood in their
   words and sites or objects they admire or dislike, and anything already decided (a name, a font, a colour). Then draft the rest yourself and propose it; the author reacts better to a
   draft than to a blank form.
2. **Write `themes/<id>/BRIEF.md`** from `references/brief.md`: audience, mood, materials (faces, colour, surfaces,
   shape, motion, imagery, voice), a named structural move for every component family (the families are the prefixes
   in Foundation's `components/order.json`), the theme's own new components, its kits, and how it differs from every
   theme in `docs/THEMES.md`. Moves follow DESIGN.md §4 and House taste (§2): conventional structures made the
   theme's own by one strong move, never novelty for its own sake. Say what each recurring element is for and when it
   appears: a label over a heading, an action in the masthead, a note beside running text, a quote. An element the
   brief cannot give a job to is left out.
3. **Check it against the other themes.** One Codex call (`references/codex.md`, "Overlap") with `docs/THEMES.md` and
   the brief, which flags every overlap by theme and family. Revise every `high` overlap, then check once more.
   Anything still flagged goes to the gate as an open question, not hidden.
4. **Gate A1.** On approval: add the theme to `docs/THEMES.md` as planned (its intent, marked `Planned`), record the
   gate in Progress, and commit the brief, its ledger entry and `docs/THEMES.md` together.

## Stage 2: scaffold

1. `npm run new-theme -- <id> "<Name>"`. The theme's folder already holds `BRIEF.md`; the scaffold keeps it. Leave
   the licence as the scaffold sets it (MIT-0) unless the brief names another open one. The theme starts in progress
   (`IN_PROGRESS_THEMES`): built and tested, never published, until the handover.
2. Check the scaffold (Prerequisites above), then `npm run build:fast -- --only <id>` and `npx vitest run
   tests/portability.test.ts`.
3. **It loads in the Builder**: `npm run builder:check -- <id> --starters blank,showcase`. The scaffold has no kits
   yet, so this makes a blank site and the showcase (the theme's components on one page per category), exports both
   and opens their pages. The components are plain, so
   judge only that it loads, exports and opens with no errors; a refused release or an export error is fixed now,
   before anything is designed on top of it. Record it in Progress and commit.

## Stage 3: foundations

`references/foundations.md` is the stage: what each file decides, the contract it keeps, and what the sheet must show.

1. Design `tokens.ts`, `base.css.ts`, `fonts.ts`, `contrast.ts`, the pack's description, tags (factual aesthetic/structural
   words, see `docs/CONTENT.md` "Descriptions and tags for the theme finder") and AI guidance in `pack.ts`, and the
   motion default in `content.ts`, from the brief's materials.
2. `npm run foundations -- --theme <id>`, then read `sheet--1280.png`, `sheet--360.png` and the four `focus--*.png`
   yourself. Fix every failing contrast pair, every overflow and every missing core token before anyone else looks.
3. One Codex review of the sheet against the brief and DESIGN.md §3 (`references/codex.md`, "Foundations"), with
   Foundation's sheet beside it (`npm run foundations -- --theme foundation`) so a theme that is Foundation in other
   colours is caught now. Fix what holds, then draw the sheet again: the author approves the sheet of the committed
   foundations, never one drawn before the last fix.
4. **The usage map** (`references/foundations.md`, "The usage map"): write `themes/<id>/REVIEW.md` from
   `references/review-template.md` with its first Decisions, which value each role uses and what the reader gains:
   the rhythm tier between items, sections and the major break; the measure of each text role in characters; how a
   heading pairs with its standfirst; the size of each role; where hairlines are drawn. Each sits inside DESIGN.md
   §3's ranges or the range a reference synthesis found (`references/owner-review.md`, step 4), or says why it
   departs.
5. **The page slice**: `npm run showcase -- --theme <id>` renders the scaffold's plain components on the new
   foundations under the site's header and footer, so values are seen together, not as specimens. Measure it with
   `node scripts/measure.mjs http://localhost:4173/ --width <w>` at 1280, 768 and 360 and fix every break of the usage
   map before the gate.
6. `npm run build:fast -- --only <id>` and `npx vitest run tests/portability.test.ts tests/content.test.ts`.
7. **Gate A2.** Show the sheet, the focus captures, the contrast summary, the usage map and the page slice (its
   address and the measurements). The author approves the values and how they are used together. A value that changes
   what the author sees (a size, a measure, a gap) is shown as page slices on a real page at 1280 and 390, beside the
   approved value when it revises one, never as numbers alone: the author judges what they can see. On approval, record it and
   commit.

## Stage 4: components

Every family is redesigned from the brief and the contracts, never from Foundation's or another theme's markup. Do
not open another theme's `.svelte` files for a family you are designing; its captures are shown to the reviewers, to
keep the designs apart.

**Order:** `shell` first (every page and kit capture has it), then the families a visitor meets first (`hero`,
`intro`, `features`, `content`, `cta`), then the rest, `block` and `shop` last. The theme's own new components join
the family they belong to (`npm run new-component -- <id> <componentId>`).

For each family, `designing` in Progress before you start:

1. **Read the family's contracts**: each component's `component.json` in the theme (properties, parts, slots, variant
   axes, bindings) and its fixtures, and the family's move in the brief. The contract stays as the scaffold made it
   (theme switching and the Builder's features find components by ID and properties); change it only where the
   brief's design needs it, and say why in the commit.
2. **Write each component** to `docs/SVELTE.md` and `docs/PLAYBOOK.md` steps 3 to 8: defaults in the theme's voice,
   fixtures with stress cases, every state, right-to-left, 360 px. No sample pictures yet: image fields stay empty, and
   the empty state is designed.
3. **Mechanical checks** before any review: `npm run build:fast -- --only <id>`, `npx vitest run
   tests/portability.test.ts`, and `npm run capture -- --component <componentId> --theme <id>` for each, with its
   `measurements.json` clear (no overflow at 360 px, no target under 44 px).
4. **The design loop:** `/recursive-design-improvement <id> --family <prefix> --no-pr --bar <bar>`. It scores, fixes
   and commits the family on this branch.
5. **Distinctness.** Recapture the family as the loop committed it, then one Codex call per family
   (`references/codex.md`, "Distinctness"): each component's capture beside the same component ID's capture in every
   other theme that has that ID (`npm run capture -- --component <componentId> --theme <other>`; never the
   development fixture, `foundation-alt`). A component of the theme's own, which no other theme has, is compared with
   the components the brief names as closest to it. A component judged a restyle (another theme's structure with
   different materials) is **sent back**: redesign its composition from the brief's move (new structure, not new
   values; familiar interaction stays, House taste still holds), count the send-back in Progress, then run
   `/recursive-design-improvement <id> --component <componentId> --no-pr` and the distinctness call again.
6. **Still a restyle after one send-back: ask now.** Do not carry it into the families and kits that build on it. Ask
   the author with `AskUserQuestion`, showing both captures and the reviewer's evidence: **Redesign with my
   direction** (their notes), **Keep it** (recorded as their decision), or **Decide at Gate B** (recorded
   `under bar: restyle of <theme>'s <componentId>`, and the run moves on). A distinctness call that fails twice is
   recorded as unjudged and shown at Gate B.
7. **Record** the family's status, score, send-backs, verdicts and commit in Progress, and commit.

`--family <prefix>` runs only that family. A family's loop that ends under the bar is recorded with the reason the
loop gave, and the run moves on: the author sees every one at Gate B.

## Stage 5: content

`docs/CONTENT.md` is the stage. Write the theme's content in its own folders, gathered in its `content.ts` and spread
into `createPack` the way Foundation's is:

- **Kits** from the brief, each a complete site with its header and footer; **layouts** for the page categories the
  kits use (more where the theme's audience needs them); **patterns** for the theme's strongest arrangements;
  **variations** (two or three, each keeping every contrast pair); the **collection layouts** a blog starts with; the
  **defaults** (`siteKit`, `entryLayout`, `motion`) and `switchFamily: '<id>'`; the AI examples.
- **Finder-ready metadata** (`docs/CONTENT.md`, "Descriptions and tags for the theme finder"): give every kit a
  concrete, non-generic `description`, accurate `siteTypes`, and 5–10 specific lowercase `tags` for the niches and
  capabilities it covers; give every style variation a concrete `description` naming light/dark ground, palette mood,
  and any font change.
- **No sample pictures for now**: no `media/index.ts` entries, and every image field empty.
- **No fabricated proof**: no invented testimonials, ratings, client logos, counts or scarcity.
- `tests/content.test.ts` runs every theme with kits through its own layouts, patterns, variations and kits, with no
  leftovers and no link to a missing page; the checks that name Foundation's own layouts and kits stay with
  Foundation and its fixture. Add checks of the same kind for what the theme's content promises (a kit's pages, a
  layout's links).
- `npm run build:fast -- --only <id>`, `npx vitest run tests/content.test.ts tests/portability.test.ts`, and `npm run
  capture -- --starter <kit> --theme <id>` for every kit.
- **Every kit in the Builder, in every style**: `/builder-test <id> --variations all` (`npm run builder:check -- <id>
  --variations all`, read and triaged). Every kit, in its own style and in every variation, is made into a project,
  exported and opened page by page at 1280 and 390; fix what is the theme's until it is clean. Record and commit.

## Stage 6: review

1. `/recursive-design-improvement <id> --theme --no-pr --bar <bar>`: it diagnoses the whole theme, fixes theme-level
   faults first, descends into the weakest children and re-scores.
2. `npm run showcase -- --theme <id>` (served at http://localhost:4173: every component under the site header and
   footer) and `npm run capture -- --starter <kit> --theme <id>` for every kit (its pages, without the header and
   footer). Collection entries and archives are not captured by either yet: list the collection layouts as unseen.
3. **Gate B.** Start the theme in SiteOrigin Builder for the author (`npm run builder -- <id> --watch`, after they
   quit any Builder they have open): they make a site from each kit in New project, insert components, switch style
   variations in Site styles, and see fixes land after App settings → Themes → Reload development themes. Beside it,
   start every kit as a live preview (`npm run showcase -- --theme <id> --starter <kit> --watch --port
   <n>`, one port each) beside the showcase, so the author clicks through the real sites and sees each fix land. Show
   those addresses, the score tree from the theme run (written into Progress), everything under the bar, sent back or
   unjudged, with reasons. Any change to the brief, the foundations or the usage map since their gates comes first,
   beside what was approved. Before showing, read every kit's home page top to bottom as a list of ground, alignment
   and heading size, and bring each to the usage map's Composition line, as the author will read it.
4. **Owner review.** The author's **Change** notes go through
   [references/owner-review.md](references/owner-review.md). A finding that changes the brief or the usage map is
   settled there and the gate it belongs to is reopened; the rest are fixed at the layer that owns them, measured on
   every kit and the showcase, and brought back to Gate B with the round's findings table. A note is never fixed only
   where it was seen.

## Stage 7: handover

1. Update the theme's entry in `docs/THEMES.md` to what was built (no longer `Planned`): its moves as built, not as
   briefed.
2. Publish it: move its line from `IN_PROGRESS_THEMES` to `PUBLISHED_THEMES` (`themes/index.ts`), so `npm test` holds
   it to everything the Builder requires of a theme it offers (`AGENTS.md`, "What the Builder requires").
3. `npm run typecheck`, `npm test`, `npm run build -- --only <id>` and `npm run sopack -- --only <id> --reproducible`
   (its signed `.sopack`, kit covers and release record, signed here with the test key), and `npm run builder:check --
   <id> --variations all` on the current Builder `develop` (`--build-builder` after pulling it), all green. Fix what
   fails; never weaken a test.
4. Commit, and end with the summary:
   - the branch and its commits since `develop`;
   - a table of every family: score, rounds, status;
   - **what is under the bar and why**, and what was sent back;
   - the gates with their dates;
   - how to try it: in SiteOrigin Builder with `npm run builder -- <id>` (`docs/BUILDER.md`), the Builder check's
     report (`.tmp/theme-check/<id>/report.json`), the showcase, the release in `dist/packs/<id>/`, and the covers of
     its kits' pages in `dist/sopack/<id>/covers/`. The app installs a published theme from the catalogue once CI has signed it
     with SiteOrigin's release key and it is in the catalogue's index and uploaded, which are steps of their own
     (`AGENTS.md`, "Publishing a theme");
   - the pull request is the author's to open, into `develop`. Offer to open it.

## Rules

- **The contract holds throughout.** Every component relies only on the core tokens and classes
  (`shared/core-contract.ts`); `tests/portability.test.ts` must pass after every family.
- **A theme stays self-contained**: no other theme's files, fonts or photos. Captures go to the Codex reviews
  (the same reviewer `/recursive-design-improvement` uses), and may go in the theme's pull request.
- **One theme, one branch.** Never commit theme work to `develop` directly. Stage files by name; never `git add -A`.
  Captures and sheets stay in `.tmp/`.
- **No fabricated proof** and **no AI attribution** anywhere (`AGENTS.md`).
- **Never edit `builder/` or `reference/`.** A Builder gap goes in `docs/builder-gaps.md` with an issue on
  `siteorigin/builder`.

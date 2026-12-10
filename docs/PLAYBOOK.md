# Component build playbook

The order to make, port or refine one component in, for any theme, so the design review starts
from a good component instead of spending its rounds on things we already know. `docs/DESIGN.md`
is the standard; this file is the sequence. It is adapted from PageSugar's
`reference/pagesugar/catalogue/PLAYBOOK.md` and `AUTHORING.md` beside it, and keeps their
lessons: each step lists what reviews kept catching when it was skipped.
`catalogue/port-plan.json` is history: the plan Foundation's first ports were made from.

Keep the mission in view the whole way: a person who is not a designer will insert this
section, type their own copy into it and publish, and their site might be a clinic, a bakery,
a charity or a studio. Build something familiar, then make it clearly better than a page
builder's default.

## Before you start

- **Name the theme.** Every component belongs to one theme (`themes/<theme>/components/`), and
  the issue says which. Two themes can each have a `hero.split` of their own design.
- **One issue per target.** Several references often land on one component (the port plan put
  five PageSugar footers onto Foundation's `shell.footer`). Work a target as one issue with
  every source listed, so it gets one design, not five patches.
- **Branch** from `develop`; open the pull request against `develop`. Do not edit `builder/`
  (the pinned Builder submodule) or `reference/` (PageSugar, kept as it was).
- **Tooling** is `npm run typecheck`, `npm test` (every theme builds into a release Builder
  loads, and the fixture shares every contract), `npm run build` (releases and
  Insert thumbnails in `dist/`; `-- --only <theme>` for one) and `npm run capture` (design
  review captures, step 10).

## Step 1: Read the reference

When the component ports or draws on a PageSugar component, everything about it is under
`reference/pagesugar/catalogue/components/<category>/<slug>/` (`reference/pagesugar/README.md`
maps the rest). A component with no PageSugar reference starts from DESIGN §4's family notes and
the theme's own sections instead.

- `component.json`: the description, props, states, `knownLimitations` and the customisation
  guide. The props are a list of what a real use needs, not a contract to copy.
- `source/`: read it for the decisions, not the syntax. Note each structural choice (rail,
  subgrid, one control row), each state, each RTL and CJK rule, and each comment explaining
  why. Comments that record an owner override are House taste: carry them over.
- `preview/fixtures.json` and `preview/Preview.svelte`: the default content, the stress cases
  and how the preview puts them together. Its Halcyon copy is PageSugar's house product; the
  target theme has its own house business (DESIGN §3.9), so translate the content, do not copy
  it. The pictures it shows are in `reference/pagesugar/preview-media/<slug>/`.
- `usage.md`: what the component deliberately does not do.
- The thumbnail, `reference/pagesugar/thumbnails/<slug>.webp`, is the reviewed result at
  1100 px. It is the only capture there is: PageSugar's capture harness stayed behind. Other
  widths and states are seen once the port exists, with this repository's capture (step 10).

Write down, in the issue, the component's strong move in one sentence and the list of
techniques it uses. For each technique, find the Builder equivalent now (DESIGN §3.10), or mark
it as a gap (see "When the editor can't do something").

_Skipped, this cost:_ PageSugar's reviews repeatedly spent their first round on things the
reference already solved.

## Step 2: Decide upgrade or new, and the contract

Decide inside the target theme, against its code.

- **Upgrade** when one of the theme's components already has the anatomy: same kind of content,
  same author-facing properties. Read it (`themes/<theme>/components/<id>/`) in full: its
  `component.json` (properties, parts, slots, variant axes, examples) and its Svelte.
- **New** only when no component of the theme can carry the structure without becoming two
  components in one. A theme does not need every job another theme covers, and a component it
  copies from another theme becomes its own (AGENTS.md) and is redesigned for it. Name it
  in the dotted style (`hero.screenshot`, `features.bento`); a compact block that goes inside a
  column or slot is `block.*` with `insertAs: 'element'`.
- **Contract.** The contract (ID, properties, parts, slots, variant axes and options, UI state,
  examples) is the theme's own, and may differ from another theme's component with the same ID.
  Prefer a refinement that keeps it as it is, so the change is to the component's Svelte alone.
  When it needs a contract change (a new property, part or layout option), make it in
  `component.json` and the source together, with the fixtures and examples. Themes in one
  `switchFamily` keep the same contracts, so a project can switch between them in place: change
  every theme in the family together (for Foundation, `foundation-alt` adopts its components,
  and `tests/themes.test.ts` checks the pair). Nothing has shipped, so change the contract
  directly, with no migration or compatibility shim, but say why in the pull request.
- **Every component is Svelte** (`docs/SVELTE.md`). A new one is a new folder with its
  `.svelte` file and `component.json`, and an entry in `components/order.json`.

_Skipped, this cost:_ PageSugar's full-width header sheet, built to escape a "generic" cap and
reverted (DESIGN §2 House taste).

## Step 3: Write the defaults before the markup

The property defaults are the Insert thumbnail, the pitch and what the reviewer scores first.

- Write the defaults in the theme's house voice (DESIGN §3.9): its own fictional business
  (Foundation's is a small interior design studio), real specifics, no promise the section
  cannot show. Reuse facts the theme already ships.
- Mark illustrative copy, seeded sample items and new-item field stubs with `"sampleDefault": true`
  in `component.json` (`docs/SVELTE.md`), leaving reusable UI labels and control wording unmarked.
- Write at least one entry in the component's `examples`, and one theme assistant example, from
  another kind of business (a trade, a clinic, a charity, a course).
- Write the stress cases now, as fixtures in the component's own `fixtures.json`
  (`{ "<name>": { "props": {...}, "variants": {...} } }`): long copy, one
  item, the list's `max`, a missing image, another kind of business, and Japanese for
  type-heavy sections. Fixtures may show the theme's sample pictures as `@media:<id>`
  (`@media:hero`, `@media:studio`, ...). Decide what an empty list renders.

_Skipped, this cost:_ every one of PageSugar's first seven components lost at least one review
round to copy.

## Step 4: Name the structure and the refinement

- Pick a structure a visitor already understands (DESIGN §4 family notes).
- Make it the theme's own. A main section (a hero, features, a showcase) that keeps another
  independent theme's layout and only swaps its faces, colours and pictures is a review finding (DESIGN §4,
  "Made for this theme"). Forms, footers, FAQ lists and small blocks may stay conventional.
- Name, in one sentence, the refinement that lifts it above a page builder's version: the price
  set large on a shared baseline, the questions as one hairline list beside a heading rail, the
  tab panel holding a framed picture. That sentence goes in the pull request.
- Check it against the theme's mood and §2 House taste before writing markup.

## Step 5: Write the Svelte, on the foundations

Write the component to `docs/SVELTE.md`: the manifest and source in step, real class names, scoped styles that weigh
one class with every context in `:where()`, the runtime helpers for links, images, rich text and icons.

- **Tokens only.** Every colour, type style, space, radius, shadow and container is a `var(--so-*)` token or a
  `color-mix()` of them. No hex, no literal font sizes, no literal `letter-spacing`.
- **Type from text tokens** (`--so-text-<style>-*`), weights per DESIGN §3.1, measure bounded in `em` and counted on
  rendered lines.
- **Spacing:** five values at most inside the section, grouped by proximity (eyebrow to title `--so-space-xs`, title to
  lead `--so-space-sm`/`--so-space-md`, text to action `--so-space-lg`/`--so-space-xl`).
- **Logical properties only:** `padding-inline-start`, `border-inline-start`, `text-align: start`.
- **Surfaces:** hairlines first, at most one elevation, shadow tokens only.
- **Parts:** expose what an author would reasonably restyle (heading, cards, the featured item), each with a short
  `styleControls` list, and put `so_o?.<part>` on its element. Parts are contract.
- **Handles:** a part's size and spacing controls are what the canvas lets an owner drag (`docs/SVELTE.md`, "What
  the canvas lets an owner drag"). Give the root `paddingBlock` and `minHeight` (content centred when it is taller),
  measures `maxWidth`, picture frames `aspectRatio`, buttons, cards and panels their padding, stacks, rows and grids
  their gap (only `rowGap` where the column gap is the site grid's gutter), and the items of a taller-card grid
  their row spans. Two parts side by side in proportions are a split: a variable on the part that lays them out (an
  ID for its meaning, its `css` the custom property it reads) and a `split` handle between them that says how it sizes
  them (`tracks` on a grid, `space` sharing what the gap leaves; `docs/SVELTE.md`, "Splits"), never a proportions
  option or a column span on each, and neither side a width of its own; where the two repeat for each item of a list,
  the variable alone, on the list's part.
- **Variant options** for alternatives an author chooses (tone, layout), as `<block>--<axis>-<option>` classes.
- **Comments** explain each non-obvious decision and record any owner override.

_Skipped, this cost:_ PageSugar's first forty components solved hover, reduced motion and RTL
two ways each and needed a cleanup pass across the whole catalogue.

## Step 6: Design every state

- **Hover** changes tone, never opacity, only on what a click lands on (a link, a button, a linked card), under
  `@media (hover: hover)`. 120 to 150 ms, `transition: 'colors'`
  or `'shadow'`, `transitionEasing: 'smooth'`.
- **Focus** is the theme's (DESIGN §3.8). Check it on every tone, including inside cards.
- **Pressed** is the theme's `.so-btn` rule for buttons. Other elements cannot move in their own
  state (`docs/builder-gaps.md` §4); do not fake it.
- **UI state** (tabs, steps, disclosures, billing period) in the component, with `$state`
  (`docs/SVELTE.md`). Give tab and step media a fixed `aspectRatio` so switching does not move
  the page.
- **Tones and layouts:** every option of every axis is a state. Check the dark tone's ink on
  every part, including icons and eyebrows.
- **Reduced motion** is the generator's; check the section still reads with no transitions.

_Skipped, this cost:_ PageSugar's site header needed seven commits for press, close timing and
reduced motion; four components shipped a layout shift to review.

## Step 7: Make it work in other languages

- Read type only from text tokens, so the theme's right-to-left reset (no tracking, no capitals)
  reaches every element. Foundation's baseCss has one; a new theme starts with a copy.
- Check a right-to-left page: the start edge flips, directional icons point the way the text
  runs (the theme's baseCss flips `.so-btn--text` arrows and carousel steps), and phone numbers
  and emails keep their own order.
- Check Japanese or Chinese headings for mid-word breaks.
- Tighten the measure for Arabic, which runs wider.

_Skipped, this cost:_ six of PageSugar's first seven components.

## Step 8: Make it work at 360 px

- No horizontal overflow with any stress case. The shared baseCss breaks long words; check that
  nothing sets a minimum width that defeats it.
- Touch targets of 44 px wherever a coarse pointer is likely.
- Buttons with long labels go full width; the refinement from step 4 survives in some form.
- Marks sit level with the first line; rows that compare share their lines.
- Use the `phone` scope for what changes on a phone, and container ranges for a block whose
  column width is unknown.

_Skipped, this cost:_ five rounds of 360 px crowding on PageSugar's site header, and overflow
fixes on its FAQ and pricing grid.

## Step 9: Tests

- `npm run typecheck` and `npm test` pass: every theme builds into a release Builder loads,
  every component keeps the theme contract, and the fixture implements Foundation's contracts
  both ways.
- A new component has its entry in `themes/<theme>/components/order.json`, in catalogue order.
- Add a test for behaviour that can break: a contract change, a
  dependency between components, a property default that another part of the theme reads.
- `npm run build -- --only <theme>` draws the Insert thumbnails; look at every one.

## Step 10: Lint, capture, check, then review

1. `npm run lint:design -- --component <componentId> --theme <theme>` runs DESIGN §7's checks
   that can be read from the source: literal colours, type sizes and tracking, heavy selectors,
   hover outside `@media (hover: hover)`, movement without a reduced-motion guard, physical
   directions, and the counts (space values, weights, radii, and primaries written in the
   source, which the review still checks state by state). Fix every error, or, where the
   exception is deliberate, record it in the component's styles with its reason
   (`/* design-lint-allow <rule>: <reason> */` before the declaration or rule it is for, or
   `/* design-lint-allow-component <rule>: <reason> */` anywhere in the styles for a count that
   belongs to no one declaration), so the review reads why rather than filing it again. Read
   the warnings: they are the review's first questions, and each one fixed or explained saves
   it a round. `npm test` holds every theme to no errors.
2. `npm run capture -- --component <componentId> --theme <theme> --states` renders the
   defaults, every variant option and every fixture through Builder's real generator, at 360,
   768 and 1280 px with hover and keyboard focus on the first visible link or button, into
   `.tmp/captures/<theme>/<componentId>/`. Read its `measurements.json` (horizontal overflow,
   touch targets under 44 px, page height) before claiming any of those from a screenshot.
   States it does not capture (pressed, every tab or step open, reduced motion) are checked in
   the built app.
3. Run the rest of DESIGN §7's measurable checks, the ones that need the captures (squint,
   measure, edge lines, contrast, states, stability), and fix what they find, or write down why
   it stays.
   Check the handles too: capture a case whose `overrides` set every size and spacing control the
   parts declare (a tall root, a wide gap, a card's padding, a square picture) and see each one
   show, the content still centred in a taller section and no column pulled off the site grid.
   A capture proves the rendering; that the handle appears and writes that style is seen in the
   Builder's canvas. A split (SVELTE.md, "Splits") gets a case at each end of its range, in each
   layout that mirrors it: both parts still read, and their edges still meet the grid's lines.
4. Then the design review against DESIGN §7, with §2 House taste as constraints, the captures
   and, for a port, the PageSugar thumbnail as the bar to meet or beat. Re-score the final
   round's fixes before ending. `/recursive-design-improvement <theme> --component <componentId>`
   (`.claude/skills/recursive-design-improvement/`) runs this step: it captures the component on its own theme
   and on the other themes' sites (`npm run capture -- --site <theme>`), runs the measurable gates, has Codex
   score each round, and lands one commit.
5. Pull request into `develop` with the strong move, the before and after captures at 360 and
   1280 px, the PageSugar sources it draws on, any contract change, and any gap filed.

## When the editor can't do something

A component can do anything Svelte and CSS can. What may lag is the editor's handle on it: inline text editing, styling
one list item, the assistant changing the source (`docs/builder-gaps.md` lists what is open). Build the component
right anyway, and when it needs something new from the Builder, check it is really missing, open an issue on
`siteorigin/builder` under #1071 (the `github-create-issue` skill), and add it to `docs/builder-gaps.md`.

A rule in the theme's stylesheet that reaches into one component by its class names is never the answer: that rule
belongs in the component.

## When a reviewer and the owner disagree

The owner's words win (DESIGN §2 House taste). Decline structural novelty, keep the elements
and air the owner asked for, and record any deliberate override in a comment in the component
so the next review does not file it as drift.

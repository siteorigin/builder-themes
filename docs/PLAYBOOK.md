# Component build playbook

The order to port or refine one component in, so the design review starts from a good
component instead of spending its rounds on things we already know. `docs/DESIGN.md` is the
standard; `catalogue/port-plan.json` says what to port and where it lands; this file is the
sequence in between. It is adapted from PageSugar's `catalogue/PLAYBOOK.md` and
`catalogue/AUTHORING.md`, and keeps their lessons: each step lists what reviews kept catching
when it was skipped.

Keep the mission in view the whole way: a person who is not a designer will insert this
section, type their own copy into it and publish, and their site might be a clinic, a bakery,
a charity or a studio. Build something familiar, then make it clearly better than a page
builder's default.

## Before you start

- **One issue per target.** The port plan maps several PageSugar components onto one target
  (five footers onto `shell.footer`, six form controls onto `contact.form`). Work a target as
  one issue with every source listed, so it gets one design, not five patches.
- **Branch** from `develop`; open the pull request against `develop`. Do not edit `builder/`
  or `reference/` (pinned submodules).
- **Parity with Builder.** Until siteorigin/builder#163 lands, `tests/builder-parity.test.ts`
  requires the themes here to equal the pinned Builder's copy. The first pull request that
  changes a theme on purpose deletes that test and says so on #163.
- **Tooling** is `npm run typecheck`, `npm test` (every theme builds into a release Builder
  loads, and the fixture shares every contract), `npm run build` (releases and
  Insert thumbnails in `dist/`; `-- --only <theme>` for one) and `npm run capture` (design
  review captures, step 10).

## Step 1: Read the PageSugar component

Everything is under `reference/pagesugar/catalogue/components/<category>/<slug>/`.

- `component.json`: the description, props, states, `knownLimitations` and the customisation
  guide. The props are a list of what a real use needs, not a contract to copy.
- `source/`: read it for the decisions, not the syntax. Note each structural choice (rail,
  subgrid, one control row), each state, each RTL and CJK rule, and each comment explaining
  why. Comments that record an owner override are House taste: carry them over.
- `preview/fixtures.json`: the default content and the stress cases. Its Halcyon copy is
  PageSugar's house product; ours is Foundation's studio (DESIGN §3.9), so translate the
  content, do not copy it.
- `usage.md`: what the component deliberately does not do.
- The thumbnail, `reference/pagesugar/src/lib/assets/thumbnails/<slug>.webp`, is the reviewed
  result at 1100 px. For other widths and states, PageSugar's capture harness
  (`scripts/design-capture/component-preview.ts`) renders every fixture at 360, 768 and 1280 px
  with hover, focus and pressed states; it needs that repository's own install, so run it
  there if the thumbnail is not enough.

Write down, in the issue, the component's strong move in one sentence and the list of
techniques it uses. For each technique, find the Builder equivalent now (DESIGN §3.10), or mark
it as a gap (see "When the style system can't express it").

_Skipped, this cost:_ PageSugar's reviews repeatedly spent their first round on things the
reference already solved.

## Step 2: Decide upgrade or new, and the contract

The port plan has a decision; confirm it against the code before building.

- **Upgrade** when an existing component already has the anatomy: same kind of content, same
  author-facing properties. Read the Foundation component (`themes/foundation/components/<id>/`) in full:
  its `component.json` (properties, parts, slots, variant axes, examples) and its Svelte.
- **New** only when no existing component can carry the structure without becoming two
  components in one. A new section must be worth carrying into every future theme. Name it
  in the dotted style (`hero.screenshot`, `features.bento`); a compact block that goes inside a
  column or slot is `block.*` with `insertAs: 'element'`.
- **Contract.** Prefer a port that keeps the contract (IDs, properties, parts, slots, variant
  axes and options, UI state, examples) exactly as it is, so the port is a change to the
  component's Svelte alone. When it needs a contract change (a new property, part or layout option), make it in
  `component.json` and the source together, with the fixtures and examples. Nothing has shipped, so change the contract
  directly, with no migration or compatibility shim, but say why in the pull request.
- **Every component is Svelte** (`docs/SVELTE.md`). A new one is a new folder with its
  `.svelte` file and `component.json`, and an entry in `components/order.json`.

_Skipped, this cost:_ PageSugar's full-width header sheet, built to escape a "generic" cap and
reverted (DESIGN §2 House taste).

## Step 3: Write the defaults before the markup

The property defaults are the Insert thumbnail, the pitch and what the reviewer scores first.

- Write the defaults in the house voice (DESIGN §3.9): a small interior design studio, real
  specifics, no promise the section cannot show. Reuse facts Foundation already ships.
- Mark illustrative copy, seeded sample items and new-item field stubs with `"sampleDefault": true`
  in `component.json` (`docs/SVELTE.md`), leaving reusable UI labels and control wording unmarked.
- Write at least one entry in the component's `examples`, and one theme assistant example, from
  another kind of business (a trade, a clinic, a charity, a course).
- Write the stress cases now, as fixtures in `catalogue/fixtures/<componentId>.json`
  (`{ "<name>": { "props": {...}, "variants": {...} } }`, theme-independent): long copy, one
  item, the list's `max`, a missing image, another kind of business, and Japanese for
  type-heavy sections. Fixtures may use Builder's sample photos by asset ID (`a_hero`,
  `a_studio`, ...). Decide what an empty list renders.

_Skipped, this cost:_ every one of PageSugar's first seven components lost at least one review
round to copy.

## Step 4: Name the structure and the refinement

- Pick the **conventional** structure a visitor already understands (DESIGN §4 family notes).
- Name, in one sentence, the refinement that lifts it above a page builder's version: the price
  set large on a shared baseline, the questions as one hairline list beside a heading rail, the
  tab panel holding a framed picture. That sentence goes in the pull request.
- Check it against §2 House taste before writing markup.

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
- **UI state** (tabs, steps, disclosures, billing period) through the definition's `state` and
  `when` conditions. Give tab and step media a fixed `aspectRatio` so switching does not move
  the page.
- **Tones and layouts:** every option of every axis is a state. Check the dark tone's ink on
  every part, including icons and eyebrows.
- **Reduced motion** is the generator's; check the section still reads with no transitions.

_Skipped, this cost:_ PageSugar's site header needed seven commits for press, close timing and
reduced motion; four components shipped a layout shift to review.

## Step 7: Make it work in other languages

- Read type only from text tokens, so the theme's right-to-left reset (no tracking, no capitals)
  reaches every element. Foundation's baseCss already has it.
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

- `npm run typecheck` and `npm test` pass: every theme builds into a release Builder loads, and
  the fixture implements Foundation's contracts both ways.
- A new component has its entry in `themes/foundation/components/order.json`, in catalogue order.
- Add a test for behaviour that can break: a contract change, a
  dependency between components, a property default that another part of the theme reads.
- `npm run build -- --only foundation` draws the Insert thumbnails; look at every one.

## Step 10: Capture, check, then review

1. `npm run capture -- --component <componentId> --states` renders the defaults, every variant
   option and every fixture through Builder's real generator, at 360,
   768 and 1280 px with hover and focus of the first link, into
   `.tmp/captures/<theme>/<componentId>/`. Read its `measurements.json` (horizontal overflow,
   touch targets under 44 px, page height) before claiming any of those from a screenshot.
   States it does not capture (pressed, every tab or step open, reduced motion) are checked in
   the built app.
2. Run DESIGN §7's measurable checks by hand and fix what they find, or write down why it
   stays.
3. Then the design review against DESIGN §7, with §2 House taste as constraints, the captures
   and the PageSugar thumbnail as the bar to meet or beat. Re-score the final
   round's fixes before ending.
4. Pull request into `develop` with the strong move, the before and after captures at 360 and
   1280 px, the PageSugar sources ported, any contract change, and any gap filed.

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

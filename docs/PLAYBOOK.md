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
  loads, and every shipped theme has the same contracts), `npm run build` (releases and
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
  author-facing properties. Read the Foundation definition (`themes/foundation/*.ts`) in full:
  name, description, properties, parts, slots, variant axes, UI state and examples.
- **New** only when no existing component can carry the structure without becoming two
  components in one. A new section must be worth implementing in every shipped theme. Name it
  in the dotted style (`hero.screenshot`, `features.bento`); a compact block that goes inside a
  column or slot is `block.*` with `insertAs: 'element'`.
- **Contract.** Prefer a port that keeps the contract (IDs, properties, parts, slots, variant
  axes and options, UI state, examples) exactly as it is, so it is a restyle of Foundation's
  tree that Editorial and Signal inherit by adoption. When the port needs a contract change (a
  new property, part or layout option), make it in every shipped theme in the same pull
  request: `tests/themes.test.ts` fails otherwise. Nothing has shipped, so change the contract
  directly, with no migration or compatibility shim, but say why in the pull request.
- **Code components.** `shell.header`, `contact.form`, `block.signup`, `site.search`,
  `data.table`, `media.video` and `block.video` are `kind: 'code'`. Their craft goes into
  Foundation's source, which Builder ships and reviews; other themes restyle them through
  baseCss on their `.so-*` classes. Never write a new code component for a port.

_Skipped, this cost:_ PageSugar's full-width header sheet, built to escape a "generic" cap and
reverted (DESIGN §2 House taste).

## Step 3: Write the defaults before the nodes

The property defaults are the Insert thumbnail, the pitch and what the reviewer scores first.

- Write the defaults in the house voice (DESIGN §3.9): a small interior design studio, real
  specifics, no promise the section cannot show. Reuse facts Foundation already ships.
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
- Check it against §2 House taste before writing nodes.

## Step 5: Author with the DSL, on the foundations

Use `createPack(...).managed()` and `TreeBuilder` (`builder/src/catalogue/dsl.ts`), the shared
helpers in `themes/foundation/common.ts` (`sectionShell`, `headingBlock`, `headingLevel`,
`toneAxis`, `layoutAxis`), and the `P.*` property helpers.

- **Tokens only.** Every colour, type style, space, radius, shadow and container is `tok(...)`,
  a token at part strength, or a `color-mix()` of `var(--so-*)` values. No hex, no literal font
  sizes, no literal `letterSpacing`.
- **Type from text tokens**, weights per DESIGN §3.1, measure bounded in `em` and counted on
  rendered lines.
- **Spacing:** five values at most inside the section, grouped by proximity (eyebrow to title
  `space.xs`, title to lead `space.sm`/`space.md`, text to action `space.lg`/`space.xl`).
- **Logical properties only:** `paddingInlineStart`, `borderInlineStart`, `textAlign: 'start'`.
- **Surfaces:** hairlines first, at most one elevation, shadow tokens only.
- **Parts:** expose what an author would reasonably restyle (heading, cards, the featured
  item), each with a short `styleControls` list. Parts are contract.
- **Variant options** for alternatives an author chooses (tone, layout). Each option's styles
  name only nodes the definition has; shared helpers may style more, and `managed()` drops the
  rest.
- **Comments** explain each non-obvious decision and record any owner override, as Foundation's
  definitions already do.

_Skipped, this cost:_ PageSugar's first forty components solved hover, reduced motion and RTL
two ways each and needed a cleanup pass across the whole catalogue.

## Step 6: Design every state

- **Hover** changes tone, never opacity, only on link nodes, linked elements or a linked card's
  parts through `interactionGroup` and `base:groupHover`. 120 to 150 ms, `transition: 'colors'`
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
  reaches every node. If the theme has no such reset yet, add it to its baseCss in the same
  pull request (`docs/THEMES.md`).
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
  every shipped theme implements the same contracts both ways.
- A new component is registered in `themes/index.ts` in Foundation's catalogue order and in
  every shipped theme. An Editorial or Signal restyle names nodes that exist; a renamed node
  stops their build, which is the point.
- Add a test for behaviour that can break: a contract change carried into every theme, a
  dependency between components, a property default that another part of the theme reads.
- `npm run build -- --only <theme>` for each shipped theme draws the Insert thumbnails; look at
  every one.

## Step 10: Capture, check, then review

1. `npm run capture -- --component <componentId> --states` renders the defaults, every variant
   option and every fixture through Builder's real generator in every shipped theme, at 360,
   768 and 1280 px with hover and focus of the first link, into
   `.tmp/captures/<theme>/<componentId>/`. Read its `measurements.json` (horizontal overflow,
   touch targets under 44 px, page height) before claiming any of those from a screenshot.
   States it does not capture (pressed, every tab or step open, reduced motion) are checked in
   the built app.
2. Run DESIGN §7's measurable checks by hand and fix what they find, or write down why it
   stays.
3. Then the design review against DESIGN §7, with §2 House taste as constraints, the captures
   for every theme and the PageSugar thumbnail as the bar to meet or beat. Re-score the final
   round's fixes before ending.
4. Pull request into `develop` with the strong move, the before and after captures at 360 and
   1280 px in every theme, the PageSugar sources ported, any contract change, and any gap filed.

## When the style system can't express it

Some PageSugar techniques have no Builder spelling yet. The rule is simple: **record it, file
it, ship without it.** Never work around a gap with code: an installed pack may not bring code
(`builder/src/main/packs/loader.ts:323`), so a free theme that does is one a paid theme can
never match, and the workaround outlives the fix.

1. **Check it is really missing.** Read the style properties (`builder/src/shared/styles.ts`,
   `STYLE_PROPS`), the scopes and states (`builder/src/shared/types.ts`), the Custom CSS
   allowlist and the generator (`builder/src/generator/`). Builder has more than it seems:
   group states, container ranges, gradients, `color-mix()`, part-strength tokens, backdrop
   blur, entrance presets.
2. **Look for the theme-level answer.** Some things are a theme's job and belong in its baseCss
   as a primitive for every component (right-to-left resets, CJK breaking, forced-colours
   repairs, button press). That is not a workaround.
3. **Use Custom CSS only for an allowlisted single declaration** the vocabulary lacks (tabular
   numerals, subgrid rows, an `lh` height, a cubic-bézier), and list it in the pull request.
4. **Otherwise it is a gap.** Add an entry to `docs/builder-gaps.md`: what is missing with
   `path:line` in the pinned Builder, the PageSugar evidence with `path:line`, and what the
   component does meanwhile. File it against siteorigin/builder (the `github-create-issue`
   skill, with the same evidence) and link the issue from the entry.
5. **Ship the component without the effect**, choosing the plainer design that will still be
   right once the gap closes. When Builder closes it, move the entry to Closed and port the
   effect in its own pull request.

Not a workaround either: a class-suffix selector in a theme's baseCss that reaches into one
component. It is a last resort for a theme's own look (Signal's bento), never for porting a
technique, and it must say why in a comment.

## When a reviewer and the owner disagree

The owner's words win (DESIGN §2 House taste). Decline structural novelty, keep the elements
and air the owner asked for, and record any deliberate override in a comment on the definition
so the next review does not file it as drift.

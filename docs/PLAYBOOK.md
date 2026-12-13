# Component build playbook

Use [theme-component](../.agents/skills/theme-component/SKILL.md) and this sequence to build, port or
refine a component. Read [DESIGN](DESIGN.md) for judgement and [SVELTE](SVELTE.md) for implementation.
The [case studies](research/README.md) let you trace an idea through actual changes and see its limits.

Keep the mission in view the whole way: a person who is not a designer will insert this
section, type their own copy into it and publish, and their site might be a clinic, a bakery,
a charity or a studio. Build something familiar, then make it clearly better than a page
builder's default.

## Before you start

- Name the theme, component ID, visitor task, owner edit and existing placements to protect. Use the
  current issue or brief if one exists. Collect references that solve the same problem differently.
- Keep work inside the assigned branch. For standalone implementation branch from `develop`. Make
  Builder changes upstream and update the submodule once they land.
- Capture the existing result before editing. Record the source, host, viewports, variation, fixtures and
  actual pages affected, including generated ones. Use the [capture recipes](../.agents/skills/theme-design/references/captures.md).

## Step 1: Read the brief and relevant components

Start with the family notes in DESIGN §4, the theme's brief and the closest sections in the theme. When a
change draws on an existing component, read its manifest, Svelte source and review fixtures together.
Review its captures if they are available, especially at a phone width and with its interactive states open.

- In the manifest, look for the author-facing properties, parts, layout options and known limits.
- In the source, look for the decisions behind the structure, states, text direction and writing-system
  rules. Carry forward deliberate owner decisions and their reasons.
- In the fixtures, look for the sample and stress cases. Give the new design content from its own theme
  and exercise the same kinds of edge cases.

Find the places a change reaches. For example, run the following from the repository root.

```sh
node --import tsx .agents/skills/theme-design/scripts/examples.mjs --component hero.split
npm run capture -- --component hero.split --theme foundation --site broadsheet --out .tmp/hero-before
```

The second command renders Foundation's contract on Broadsheet's site. To see Broadsheet's own design
use `--theme broadsheet` without `--site`. Compare actual [compositions](research/decisions.md) at the
same width. Inspect the source of any helper or runtime state the placement list cannot describe.

Record the component's strong move in one sentence and list the techniques that create it. Find the Builder
equivalent for each technique (DESIGN §3.10) and record gaps under “When the editor can't do something”.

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
  `.svelte` file, `component.json` and `fixtures.json`, plus an entry in `components/order.json`.
  `npm run new-component -- <theme> <componentId>` creates them. If Foundation gains an ID or changes
  its contract, update [its plain template](../scaffold/README.md) in the same change.

**Try the boundary.** Foundation's [Business layout](../themes/foundation/kits/business.ts) needed
controls for the model's position, type and margins ([`23a29ea6a`](https://github.com/siteorigin/builder-themes/commit/23a29ea6a474dd74e6a0df6c4bce60eada90b81e)). Change a proportion in the
inspector. If the need belongs to one arrangement, try a placement override before adding an axis.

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

**Try an imported caption.** Mullion needed different treatment for short labels and imported
captions ([`dac1a0ac5`](https://github.com/siteorigin/builder-themes/commit/dac1a0ac58f39a2cbb493447cc2e6881e667c93e)). Carry both through an edit. A writer should be able to replace the sample
with a real credit without losing its final words.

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

**Check the same role on two grounds.** Cruet revisited focus, control edges and type across looks
([`9616cfb96`](https://github.com/siteorigin/builder-themes/commit/9616cfb9658fc8292c24606d357222fed8c97cbd)). If several controls lose the same edge, inspect the host style before adding
component-specific CSS.

## Step 6: Design every state

- **Hover** changes tone, never opacity, only on what a click lands on (a link, a button, a linked card), under
  `@media (hover: hover)`. Transition the properties that change over 120 to 150 ms, with the easing
  and motion guard in [DESIGN §3.6](DESIGN.md#36-motion).
- **Focus** is the theme's (DESIGN §3.8). Check it on every tone, including inside cards.
- **Pressed** uses the theme's `.so-btn` rule for buttons. Keep the target stable under the pointer
  and check that disabled or unlinked states do not suggest a working action.
- **UI state** (tabs, steps, disclosures, billing period) in the component, with `$state`
  (`docs/SVELTE.md`). Give tab and step media a fixed `aspectRatio` so switching does not move
  the page.
- **Tones and layouts:** every option of every axis is a state. Check the dark tone's ink on
  every part, including icons and eyebrows.
- **Reduced motion.** Guard local motion and check the state is legible with no transition.

**Move focus into the last column.** [Solway's comparison](../themes/solway/components/pricing.compare/)
needed to keep both the column and keyboard focus in view ([`f89298e3c`](https://github.com/siteorigin/builder-themes/commit/f89298e3cb6a8e5663a325c16c5c3eb660b1b27d)). Reach the last choice,
change it and return to the first without a pointer.

## Step 7: Make it work in other languages

- Read type only from text tokens, so the theme's right-to-left reset (no tracking, no capitals)
  reaches every element. Foundation's baseCss has one; a new theme starts with a copy.
- Check a right-to-left page: the start edge flips, directional icons point the way the text
  runs (the theme's baseCss flips `.so-btn--text` arrows and carousel steps), and phone numbers
  and emails keep their own order.
- Check Japanese or Chinese headings for mid-word breaks.
- Set `lang` on the fixture as Bramwell did ([`12ddbfaa5`](https://github.com/siteorigin/builder-themes/commit/12ddbfaa5dbffd1b10908a58f976ab33b359e973)). A translated string in an English page
  will not exercise the language rules. Check the measure with the rendered face.

**Read the numbers aloud.** [Cruet's stat card](../themes/cruet/components/block.stat/) needed to
preserve the order of a price range in RTL ([`b5e6f7e8b`](https://github.com/siteorigin/builder-themes/commit/b5e6f7e8b332c6d58a9f7b5ac39eb55ab6808af0)). Verify both ends, currency and separator.

**Keep the arrow with the last word.** A text button can pass at one and three lines while its
arrow falls alone at an intermediate width. The [shared correction](https://github.com/siteorigin/builder-themes/commit/96bcb3c2e2cb6706696af7b684b8081b45a7a310)
keeps the arrow out of the underline and leaves room for its glyph. Try the component's own spacing
over that base. Sweep the widths in [the browser test](../tests/text-button-arrow.test.ts) both ways,
hover the label and include [a phone number in a right-to-left link](https://github.com/siteorigin/builder-themes/commit/572bffeeb90ab61752dcfb8c872fe9479591c554).
When a component removes the arrow, give back the reserved room too.

## Step 8: Make it work at 360 px

- No horizontal overflow with any stress case. The shared baseCss breaks long words; check that
  nothing sets a minimum width that defeats it.
- Touch targets of 44 px wherever a coarse pointer is likely.
- Buttons with long labels go full width; the refinement from step 4 survives in some form.
- Marks sit level with the first line; rows that compare share their lines.
- Use the `phone` scope for what changes on a phone, and container ranges for a block whose
  column width is unknown.

**Try the long address.** Foundation made contact methods fit beneath a narrow introduction and
extended the target across the linked row ([`15c93ea8e`](https://github.com/siteorigin/builder-themes/commit/15c93ea8e89f6f7af24334c3e4efd78440791ae0)). Tap the row edges and the gap between
two methods. Verify the [active area](research/README.md#which-small-boxes-actually-take-a-tap) on a working site.

## Step 9: Tests

- Use [the repository checks](CREATION.md#choose-the-checks). Select affected tests against the merge
  base, then run them (`npx vitest run <files>`), `npm run typecheck` and `npm run build:fast`. Cover the manifest, portability,
  default content and every kit the change affects. Within the global design review run these at its
  verification stage.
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
2. `npm run capture -- --component <componentId> --theme <theme> --states` renders the default, each
   non-default option in isolation and every fixture at 360, 768 and 1280 px. It requests reduced motion.
   It can add hover and focus on the first visible link, button or summary in `#main`. Read
   `.tmp/captures/<theme>/<componentId>/measurements.json` for overflow, target rectangles, failed
   pictures and height. Inspect flagged controls on the built site. Check real keyboard order, pressed
   states, every panel, normal motion and runtime transitions with [a browser audit](../.agents/skills/theme-audit/SKILL.md)
   and manual input. A static case cannot exercise those controls.
3. Run the rest of DESIGN §7's measurable checks, the ones that need the captures (squint,
   measure, edge lines, contrast, states, stability), and fix what they find, or write down why
   it stays.
   Check the handles too: capture a case whose `overrides` set every size and spacing control the
   parts declare (a tall root, a wide gap, a card's padding, a square picture) and see each one
   show, the content still centred in a taller section and no column pulled off the site grid.
   A capture proves the rendering; that the handle appears and writes that style is seen in the
   Builder's canvas. A split (SVELTE.md, "Splits") gets a case at each end of its range, in each
   layout that mirrors it: both parts still read, and their edges still meet the grid's lines.
4. Use [theme-design](../.agents/skills/theme-design/SKILL.md) to frame the global `/design-review`
   or a scoped in-place critique. Carry forward house taste, the author's decisions, the contract,
   foreign hosts, worst stress case and a real page. Ask what breaks for the owner as well as the reader.
   Reproduce each accepted finding, correct its source, then compare the same cases and consumers. Name
   the last revision scored and the final revision verified.
5. Report what improved, the host and cases checked at 360 and 1280 px, the viewing route, any contract
   change or open gap and a meaningful edit to try. For a requested PR use `develop`. Inside whole-theme
   work hand the evidence back to the parent workflow.

## When the editor can't do something

Show a minimal case in the [editor](BUILDER.md#agents-driving-the-editor) on the pinned Builder.
Separate the component's own rendering from an editing capability the app lacks. Check
[builder-gaps](builder-gaps.md), record the missing operation, effect on owners and any working
alternative. When issue filing is authorised, include the reproducer and link the upstream issue.

A rule in the theme's stylesheet that reaches into one component by its class names is never the answer: that rule
belongs in the component.

## When a reviewer and the owner disagree

The owner's words win (DESIGN §2 House taste). Decline structural novelty, keep the elements
and air the owner asked for, and record any deliberate override in a comment in the component
so the next review does not file it as drift.

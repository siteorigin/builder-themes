# Plain templates

What a new theme's components start from. `npm run new-theme` copies `components/<componentId>/` into the new theme
for every component ID in Foundation's `components/order.json`, in that order, and refuses to scaffold while one of them
has no template here.

Each template is Foundation's component **contract** with a **plain rendering**:

- `component.json`: Foundation's manifest, kept to the letter in everything a placement or the Builder relies on
  (properties and their options, parts, slots, variant axes, `insertAs`, form and shop bindings), with neutral sample
  text in place of Foundation's copy, its option defaults unchanged, no examples, and a description of the
  component's job rather than of Foundation's design.
- `<Name>.svelte`: the contract rendered plainly. Semantic markup in document order, every property shown, every part
  on its element, every option a modifier class on the root, the behaviour the contract needs (tabs, a disclosure, the
  forms' services, the store, search, the header's menu) and nothing else: no wrapper that is only Foundation's design
  (the elements its parts name, such as a container, an intro or a button row, stay), no picture-frame or motion of
  its own, and only the grounds and structural rules described below. What must stay out of sight, such as the
  forms' trap field, uses the core `so-visually-hidden`. The theme's base stylesheet still draws the core
  classes (buttons, links, rich text, images, forms, the header's hooks), so the page reads, but it carries none of
  Foundation's design.
- `fixtures.json`: review cases with neutral sample text (long copy, one item, a full list, empty values), so
  `npm run capture` has something to show from the start. No sample pictures: a new theme has none.

A new theme redesigns every one of them in its own language (docs/SVELTE.md, docs/DESIGN.md, docs/PLAYBOOK.md),
keeping the contract or changing it deliberately, and writes its own defaults, fixtures and examples as it goes.

## Writing a template

- **The contract is Foundation's.** A template's manifest matches Foundation's in everything but default copy, help
  text, examples, description, its outline's nodes, and its paint model and clipped pictures (which describe Foundation's
  own markup and stylesheet); `tests/scaffold.test.ts` holds every template to it, so a
  change to a Foundation contract changes its template in the same pull request.
- **Props.** Every property is taken from `$props()` with its manifest default (an empty list as `[]`, links as
  `null`, images as `{ src: null, alt: '' }`; a list whose manifest default has items takes none, as the Builder's code
  check asks for the manifest's own default or none), then each axis's `variant_<axis>` prop, then the editor's props
  the component uses:
  `so_text`, `so_o`, `so_oi` (a part repeated per item), `so_px` (a part with parallax), `so_id`, `so_appear` and
  `so_stagger` (a section), `so_eager` (an opening picture), and `class`.
- **Root.** A section is a `<section>` with its block name, `so-section`, `<block>--<axis>-<option>` for every axis,
  `so_o?.root` and `class`, `id={so_id}`, and `data-appear={so_appear} data-appear-stagger={so_stagger}`. A block
  (`insertAs: "element"`) is a `<div>` (or the element it is) with the same classes, no `so-section`.
- **Parts.** `so_o?.<part>` on the element each part names; a part repeated per item also takes
  `so_oi?.[item.id]?.<part>`, inside `{#each <list> as item (item.id)}`. Runtime helpers take a part's class through
  their own props (`SoTable`'s `tableClass`, the shop pieces' `imageClass`).
- **Outline.** Where Foundation's component declares an `outline` (docs/SVELTE.md), the template declares one for its
  own markup: Foundation's, wherever the template shows the same words in the same order inside the same parts, and
  its own where it doesn't (the download row, the stat without a label, the billing toggle's prices).
- **Text.** Each text property carries `data-so-text={so_text?.('<prop>')}`, a list item's field
  `so_text?.('<list>.<field>', item.id)`. Empty values render nothing (`has()`), never an empty wrapper.
- **Tone grounds.** The base stylesheet gives every `--tone-*` root the link and button colours of its own ground (the
  light ground's unless it is inverse or brand), even inside a darker section, so a template paints each tone's ground
  itself, and nothing more: one rule a tone option, `:where(.<block>--tone-<option>)` with `background-color` and
  `color` from the core tokens: default on `color.background`, card on `color.surface`, muted and light on
  `color.surface-alt` (all with `color.text`), inverse and brand on their own colours. A block with nothing to load
  (Compact map, video, embed) marks its root
  `<block>--empty` and hides it outside Edit, `:global(:where(html:not([data-so-editing]))) .<block>--empty` with
  `display: none !important`. A plain card paints no surface
  of its own, so it takes no `so-surface` either; a redesign that paints one adds it.
- **Comparison slider.** On screen with scripts, `media.compare` puts the two pictures in the same grid cell
  and clips the first at the value of a native range input. In print or without scripts it shows two pictures in
  document order and hides the range. The scaffold test checks these structural rules exactly.
- **Runtime only.** Links and buttons through `SoLink`, pictures `SoImage`, rich text `SoRichText`, tables `SoTable`,
  icons `SoIcon`; the forms, search and store through the runtime as Foundation's do. Nothing from another theme.
- **No copy, no proof.** Neutral sample text that says what goes there, clearly illustrative and marked
  `sampleDefault`; no invented testimonials, ratings, client logos, counts or scarcity; generic labels a real site can
  publish ("Search", "Send message") stay unmarked.

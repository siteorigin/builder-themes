# When Studio seems to lack something

First check the [pinned Studio](https://github.com/siteorigin/studio/commit/d6683c3866f420a073e36719e361e7354dc57ea5)
and the app build actually being used. A historical limitation may already have a solution. The entries
below were checked against that revision and their linked issues. **All the issues previously listed here
are closed.** Keep this page current when a Studio pin or the publishing pipeline changes.

## Separate the layers

1. Find a minimal example in a [component fixture](SVELTE.md#write-a-fixture-that-would-catch-the-regression)
   or a single kit. Name the control, input, expected outcome and what the person saw. Record both commits.
2. Compare the static rendering, an actual [editor action](STUDIO.md#agents-driving-the-editor) and
   its saved export. A valid placement can render before the canvas exposes a way to make it. A stale
   app build can also reject a valid field. Rebuild the matching external checkout and try another theme.
3. Check the target manifest, source, generated runtime and pinned schema or editor operation. If supported,
   correct the theme and retest. For a new upstream capability, record the evidence, what it blocks and
   the smallest useful operation. Check for an existing upstream issue. File one when authorised and link
   it here. Leave `studio/` unchanged until the upstream change lands and the pin is updated.

## Boundaries that still matter

- **Line breaks and typing on the canvas.** A component keeps the breaks of a multiline field with
  `white-space: pre-line` ([Foundation's Split hero](../themes/foundation/components/hero.split/HeroSplit.svelte)).
  Editing that text on the canvas still joins it into one line: the pinned Studio's
  [inline editor](https://github.com/siteorigin/studio/blob/d6683c3866f420a073e36719e361e7354dc57ea5/src/runtime/bridge/inline-text.js)
  collapses all whitespace in a plain-text field when it commits, and in pasted text. Edit such a field in
  the Inspector.
- **Help for an image field.** A `description` on a text, choice, link or switch property shows as an
  info button beside its label. On an image property, and on a collection's image field, the image card
  in the Inspector and the entry editor leaves it off: the pinned Studio's
  [`ScalarField`](https://github.com/siteorigin/studio/blob/d6683c3866f420a073e36719e361e7354dc57ea5/src/renderer/src/panels/prop-editors/scalar-field.tsx#L70)
  works it out but passes
  [neither image card](https://github.com/siteorigin/studio/blob/d6683c3866f420a073e36719e361e7354dc57ea5/src/renderer/src/panels/prop-editors/scalar-field.tsx#L84-L111)
  the `info` that
  [`ImageEditor`](https://github.com/siteorigin/studio/blob/d6683c3866f420a073e36719e361e7354dc57ea5/src/renderer/src/panels/prop-editors/image-editor.tsx#L394-L406)
  can already show. It surfaces only in developer mode's **View source → Properties**, and in
  **Collection settings**, whose **Hint (optional)** says “Shown under the field”, which an image field's
  is not. Foundation's Split hero writes image help (“Set the focal point on the detail to keep…”) that no
  owner sees. The smallest change upstream is to pass `info` to both cards. A plain picture placed with
  `b.image` has no help channel at all; its layer name is the only label. Until then, put picture advice
  in a visible choice's description and in the handover
  ([IMAGES](IMAGES.md#when-the-pictures-tell-one-story)). Read from the pinned source, not yet seen in a
  running app; no upstream issue is filed yet.
- **Catalogue ordering.** [Studio's priority rules](https://github.com/siteorigin/studio/blob/d6683c3866f420a073e36719e361e7354dc57ea5/src/catalogue/design-priority.ts)
  support an optional theme rating ([#5566](https://github.com/siteorigin/studio/issues/5566)).
  The [publisher](../scripts/catalogue-run.ts) and [index builder](../shared/catalogue.ts) apply
  [editorial entries](../catalogue/editorial.json) to the signed index at publication and renewal.
  Both Studio and the [web gallery](../catalogue/site/page.ts) read the resulting priority: the gallery orders by
  rating, as Studio's Top picks does, and Studio's default, Hot, lifts a rating for a few weeks after the theme's
  launch (`firstPublishedAt`).
  See [rating and publication](RATING.md#record-and-publish-separately).
- **A component's declared outline.** Studio's
  [shipped outlines](https://github.com/siteorigin/studio/blob/d6683c3866f420a073e36719e361e7354dc57ea5/src/generator/shipped-outlines.ts)
  distinguish first-party release content from development or changed code. Markdown can read more
  themes than search and button checks. Keep labels and destinations together in every kit. Test
  missing targets by looking at the real page even when the automated check passes.
- **A front page's own selection of entries.** An entry feed's query is its collection, category, tag, count and an
  optional pinned entry
  ([`ENTRY_QUERY_PROPS`](https://github.com/siteorigin/studio/blob/d6683c3866f420a073e36719e361e7354dc57ea5/src/shared/entry-feed.ts#L25)),
  with no offset. A connected list's query applies its category clause before its offset
  ([`collection-query.ts`](https://github.com/siteorigin/studio/blob/d6683c3866f420a073e36719e361e7354dc57ea5/src/shared/collection-query.ts#L520-L547)).
  So neither can list "this topic's stories after the lead group". Octavo's `blog.posts` does it in its code: a skip,
  then a topic by its label (`topic`) ([Octavo's front pages](../themes/octavo/BRIEF.md#front-pages)). That costs four
  things:
  - The lead group's count is restated as each section's skip.
  - Studio keeps a feed's own `category` choice through a rename. `topic` is outside that.
  - Content mode treats `topic` as editable text, not a query setting.
  - The Markdown copy reads the outline over the feed's rows before Octavo's own selection, so it can't show the
    selection. Octavo's outline leaves out a list with a `topic` or a `skip`, keeping its heading and links.

  A list that leaves an entry out by its link (`leaveOut`) or caps what it shows (`limit`) is still listed as fetched.
  Author's Also by names the featured book in the Markdown. An Octavo entry page's related list can name its previous
  or next entry. Leaving those lists out would cost the related reading of the entry pages that have them. The same
  gap means Author's featured book is chosen in two places, `book.feature` and Also by's leave-out.

  Content has no control for a collection's own order. The assistant's `reorder_collection_entries` sets it, as a
  synced source's own order does. Without one, while the collection keeps date order, an owner changes dates. The
  smallest change upstream is a feed that leaves out entries another placement shows, then filters by category ID,
  applied alike in the page, the Markdown and the editor's previews. No upstream issue is filed yet.
- **Source and site responsibilities.** The component ships its own Svelte. Its host supplies core
  classes, fonts and tokens. The editor supplies part styles. A theme-wide CSS selector that reaches
  into one component breaks this division. See [portability](SVELTE.md#portability-the-theme-contract).
  A release must define even the custom `--so-*` variables its own code reads with fallbacks.

## Resolved limitations and what to use now

| Former limitation | Current action |
| --- | --- |
| [Move to Svelte](https://github.com/siteorigin/studio/issues/1071) and [the component spec](https://github.com/siteorigin/studio/issues/1072) | Use [the Svelte contract](SVELTE.md) and Studio's `docs/themes.md`. Keep source and manifest together. |
| [Slot loss on switching](https://github.com/siteorigin/studio/issues/1077) | Test a populated slot before switching between Foundation and its fixture. Keep contracts compatible within a switch family. |
| [Editor markers](https://github.com/siteorigin/studio/issues/1076) and [editing placed code](https://github.com/siteorigin/studio/issues/1078) | Compare the editor with the export. A change to a project copy is distinct from an update to the authored pack. Check both versions when investigating drift. |
| [Unknown tokens](https://github.com/siteorigin/studio/issues/1079) and [manifest drift](https://github.com/siteorigin/studio/issues/1080) | Check [release requirements](../shared/builder-requirements.ts), [portability](../tests/portability.test.ts) and [ship readiness](../tests/ship-readiness.test.ts). In-progress themes need attention before entering the published list. |
| [Italics](https://github.com/siteorigin/studio/issues/1006) | Check the family's actual `italicCss` and exported faces. Some families offer upright styles only. [Foundation](../themes/foundation/fonts.ts) shows a family with the files. |
| [Grid controls](https://github.com/siteorigin/studio/issues/4899) | The pinned core includes `grid.columns` and `grid.gutter`. Try Site styles → Layout, narrower parents and a wide gutter. Check [the grid tests](../tests/site-grid.test.ts). |
| [Carousel count](https://github.com/siteorigin/studio/issues/5490) | A sliver of the next slide should not add a slide to the visible count. Check first, intermediate and last positions, including after resizing. |
| [Audio labels](https://github.com/siteorigin/studio/issues/5548) | The pinned `src/shared/visitor-text.ts` supplies `audioPlay`, `audioPause` and `audioSeek`. Check the control's name as playback changes and provide track context. |

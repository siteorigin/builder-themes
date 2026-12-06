## Using the accordion

Copy `Accordion.svelte` into `src/lib/components/accordion-group-01/`. It is a control, not a section: it fills the width of whatever column you put it in and brings no heading or padding of its own. Put the heading that introduces the group beside or above it, and set `headingLevel` one level below that heading.

### Writing the rows

Each row reads best as a noun phrase ("Plan and billing", "Allergens") with an optional `meta` value that says where things stand: the current setting, a price, a duration. With every panel closed, the rows then work as a summary on their own, and people open only the one they need. Keep `meta` short; from the `sm` breakpoint it sits at the end of the row in tabular numerals, and on phones it drops under the title.

Content is plain text or a snippet. Text keeps its line breaks and is capped at about 65 characters a line. For lists, links or controls, pass a snippet:

```svelte
{#snippet exportPanel()}
	<p>Download the workspace as <a href="/export.json">JSON</a> or <a href="/export.csv">CSV</a>.</p>
{/snippet}

<Accordion items={[{ id: 'export', title: 'Export and backups', content: exportPanel }]} />
```

### Open state

`value` is the list of open ids, and you can bind it. In `single` mode only the first id counts. `onValueChange` fires after the visitor opens or closes a panel, with the new list. Setting `value` yourself opens and closes panels without animation; only visitor actions animate.

With `collapsible={false}` in single mode, the open panel stays open until another is chosen. Its trigger is marked `aria-disabled` so assistive technology says it cannot be closed, and it loses its hover fill.

`disabled` items stay visible and focusable with Tab, so the title and `meta` can say why they are unavailable ("Business plan"). The arrow keys skip them. A disabled item listed in `value` is shown open and cannot be closed.

### Variants

`bordered` sets the items as rows in one hairline frame, which suits settings groups and specs. `separated` gives each item its own card and lifts the open one with a soft shadow, which suits a handful of longer questions on a marketing or information page. `icon="plus"` swaps the chevron for a plus that becomes a minus.

### Motion

Panels grow to their height over 220 ms and close over 160 ms, and a reversed click starts from wherever the panel is. Under `prefers-reduced-motion: reduce`, panels fade in instead, close at once, and the mark turns without animating.

### Retoning

Set the five variables on the component or any ancestor. For a cream bakery page:

```css
.cakes {
	--accordion-group-surface: #fffdf8;
	--accordion-group-hairline: rgb(68 40 20 / 0.12);
	--accordion-group-ink: #2b1d14;
	--accordion-group-muted: #6b5344;
	--accordion-group-accent: #b4532a;
}
```

The hover and press fills are mixed from `ink`, so they follow a retone without their own variables. Keep the accent at 3:1 against the surface and muted at 4.5:1.

### Right to left

Spacing and alignment use logical properties, so under `dir="rtl"` titles start on the right and the mark moves to the left with no changes. Title tracking resets to zero for Arabic and Hebrew.

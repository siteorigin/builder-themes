# Inline cluster

A layout primitive: it lays its children out in a row that wraps onto more lines when it runs
out of room, and paints nothing itself.

## Picking a gap

Each preset is sized for what it usually holds, and the space between lines is never larger
than the space that separates items, so a wrapped cluster still reads as one set:

| Preset | Across | Down  | For                                  |
| ------ | ------ | ----- | ------------------------------------ |
| `xs`   | 4 px   | 4 px  | avatars, icon buttons, swatches      |
| `sm`   | 8 px   | 8 px  | tags, chips, filter pills            |
| `md`   | 12 px  | 12 px | buttons (the default)                |
| `lg`   | 24 px  | 12 px | text links, meta lines, price detail |

Text items need air between them on a line but only a line's worth between lines, which is why
`lg` is wider than it is tall.

## Justify and wrapping

`start`, `center` and `end` behave the same on every line. `start` and `end` follow the page
direction, so a right-to-left page starts at the right edge.

`between` spreads each line to both edges, the last line included. A line with a single item
starts at the start edge, so a heading with one link beside it degrades cleanly: on a phone the
link drops below the heading and lines up with it. With three or more items, a short last line
spreads out awkwardly, and CSS has no way to tell a wrapped line from the first. Keep `start`
and push the last item over with `ms-auto` instead; it sits at the end edge of whichever line
it lands on:

```svelte
<Cluster gap="md">
	<button type="button">Back</button>
	<button type="button">Save draft</button>
	<button type="submit" class="ms-auto">Publish</button>
</Cluster>
```

## Baseline

`align="baseline"` sets the first line of text in every item on one baseline. Use it when the
items are different sizes: a large price beside its unit, a heading beside a link, a status
beside a date. Give links vertical padding rather than a fixed height to reach a 44 px target;
padding keeps the baseline where the text is.

## Long items

Every direct child can shrink to the width of the line, and the cluster sets
`overflow-wrap: break-word`, which its items inherit, so a filename or URL wraps inside its tag
instead of pushing past the edge at 360 px. Text that is itself a flex or grid item inside the
child (a name beside an icon, say) needs its own `min-w-0`, because `break-word` does not lower a
flex item's minimum width. An item with `white-space: nowrap` or a fixed width still overflows.

## No separators

Dots or slashes between items end up at the start of a wrapped line. Let the gap separate
items; if a separator is essential, keep the row to one line in a different layout and mark the
separator `aria-hidden`.

## Empty

An empty cluster renders an empty element. Render your own empty state in its place.

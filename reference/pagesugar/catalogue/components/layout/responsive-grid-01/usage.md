# Responsive grid

A layout primitive: it places its children in columns and paints nothing itself.

## Auto or columns

- **Auto** (`mode="auto"`, the default) fits as many columns as `minItemWidth` allows. The
  minimum is wrapped in `min(100%, …)`, so a 24rem minimum inside a 320 px column becomes one
  full-width column instead of overflowing.
- **Columns** (`mode="columns"`) takes counts per step: `base`, `sm` (640 px), `md` (768 px)
  and `lg` (1024 px). A step you leave out inherits the one below.

`repeat="fit"` collapses columns that no item occupies, so one or two items widen to fill the
row. Once a row is full, a short last row keeps the column width. Use `repeat="fill"` when
items should stay one column wide, for example a gallery that usually holds one or two items.

## Container mode

With `container`, breakpoints and gap steps are measured against the grid's own width, at the
same 40, 48 and 64rem thresholds as the viewport steps. The grid is wrapped in a `div` with
`container-type: inline-size`, because an element cannot query itself, and `class` lands on
that wrapper, so `max-w-md` or `flex-1` sizes the width being measured. Inside a flex row the
wrapper has no intrinsic width until you give it one.

## Aligned card parts

Set `itemRows` to the number of parts each item has. Every item then spans that many rows as
a subgrid, so the second part of each card starts on the same line as the second part of its
neighbour, whatever the copy length above it:

```svelte
<ResponsiveGrid as="ul" itemRows={3} aria-label="Treatments">
	{#each treatments as t (t.title)}
		<li class="gap-y-2 rounded-xl p-5 ring-1 ring-black/8">
			<h3>{t.title}</h3>
			<p>{t.body}</p>
			<p class="self-end">{t.price}</p>
		</li>
	{/each}
</ResponsiveGrid>
```

Give each item its own `gap-y-*`; without it the rows inside an item are as far apart as the
items themselves. Every item needs exactly `itemRows` direct children: a subgrid cannot add
rows, so an extra child overlaps the last one. `itemRows` also sets each item's `display` to
`grid`, so wrap an item that needs its own flex layout in a plain element.

Subgrid shipped in Chrome 117, Safari 16 and Firefox 71. Older browsers keep the layout but
lose the shared lines.

## Empty

The grid renders an empty element when it has no children. Render your own empty state in
its place.

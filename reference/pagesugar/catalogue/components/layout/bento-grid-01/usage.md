# Bento grid

A grid of feature cards in which you choose how much room each card gets. One card usually
leads at 2x2 and carries the strongest image; the rest sit around it at 1x1, 2x1 or 1x2.

## Authoring spans

The grid places cards in the order you give them and never repacks them, so on desktop what a
visitor sees, what a screen reader reads and where the Tab key goes all agree (on phones too,
unless you set `mobileOrder`). Each card's `id` must be unique within `items`. The cost is that the
spans have to add up. In three columns these fill whole rows:

| Rows | Cards                                                           |
| ---- | --------------------------------------------------------------- |
| 2    | `2x2`, `1x1`, `1x1` (the lead with two cards stacked beside it) |
| 1    | `1x1`, `1x1`, `1x1`, or `2x1`, `1x1`, or `1x1`, `2x1`           |
| 2    | `1x2`, `2x1`, `2x1` (a tall card beside two wide ones)          |

In four columns each row adds up to four. Between 768 and 1024 px a four-column grid shows two
columns, so a `2x2` or `2x1` card takes the full width there.

## Media

```svelte
{#snippet roadmap()}
	<img src="/images/roadmap.png" alt="" />
{/snippet}
```

An `img`, `picture`, `video` or `svg` placed directly in the snippet fills the media area with
`object-fit: cover`. Anything else is laid out inside a positioned box at least 144 px tall
that stretches to the foot of the card, so an illustration can fill it with `absolute inset-0`.
Your media can read the grid's `--_accent`, `--_ink` and `--_hairline` to match a retone.

## Phone order

Below 768 px the grid is one column. By default it follows `items`. Give a card `mobileOrder`
to move it up: cards with a `mobileOrder` come first, lowest number first, and the rest follow
in their given order. This is CSS `order`, so assistive technology and keyboard focus still
follow `items`; only use it where the visual change does not alter what the content means.

## Custom cards

```svelte
<BentoGrid {items}>
	{#snippet card(item)}
		<article class="h-full rounded-2xl bg-zinc-950 p-6 text-white">
			<h3>{item.title}</h3>
		</article>
	{/snippet}
</BentoGrid>
```

The grid still applies the span and the phone order, and the cell stretches the card to the
row's height.

## Dark page retone

```css
.dark-band {
	--bento-grid-surface: #18181b;
	--bento-grid-raised: #27272a;
	--bento-grid-ink: #fafafa;
	--bento-grid-muted: #a1a1aa;
	--bento-grid-hairline: rgb(255 255 255 / 0.1);
	--bento-grid-accent: #fafafa;
}
```

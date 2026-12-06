# Card shell

A frame for one piece of content: optional media, a header, a body and a footer. It does not lay
cards out; put them in your own list or grid.

## A linked card

Set `href` and render the title through the `link` snippet the header receives. The title becomes
the card's only link, and its hit area covers the whole card. Footer links and buttons stay
clickable above it.

```svelte
<Card href="/classes/sourdough" as="li">
	{#snippet header(link)}
		<p>Saturday class</p>
		<h3>{@render link('Sourdough at home')}</h3>
	{/snippet}
	<p>Feed a starter, shape two loaves and bake one in class.</p>
	{#snippet footer()}
		<span>£65 · 3 hours</span>
		<a href="/classes/sourdough/book">Book</a>
	{/snippet}
</Card>
```

## Lining up a row

Grid items stretch to the row's height and the card fills its cell, so the footer's auto margin
puts every footer in a row on the same line:

```svelte
<ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="list">
	{#each items as item (item.href)}
		<Card as="li" href={item.href}>...</Card>
	{/each}
</ul>
```

## Retoning for a dark page

```css
.dark-band {
	--card-shell-surface: #18181b;
	--card-shell-raised: #27272a;
	--card-shell-ink: #fafafa;
	--card-shell-muted: #a1a1aa;
	--card-shell-meta: #a1a1aa;
	--card-shell-hairline: rgb(255 255 255 / 0.1);
	--card-shell-accent: #fafafa;
}
```

Use the outline or muted variant there; a black shadow does not show on a dark page.

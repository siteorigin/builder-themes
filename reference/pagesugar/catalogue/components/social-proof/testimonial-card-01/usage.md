# Testimonial card

One quote, one speaker. Use `size="lg"` with `variant="plain"` for a featured quote between
sections, and the default `md` card inside your own grid, row or carousel.

## Honest content

The component renders whatever you pass it and checks none of it. Before publishing:

- Use the speaker's words as approved. Blank lines become paragraphs; nothing is shortened, so
  edit length with the speaker, not with CSS.
- If the speaker received anything for the quote (a discount, a free plan, payment), say so in
  `disclosure`. It renders small and muted under the attribution.
- Link `source` to where the quote first appeared when there is such a place. An absolute URL is
  also written to the blockquote's `cite` attribute.

## A grid of cards

```svelte
<ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="list">
	{#each testimonials as t, i (i)}
		<li class="flex">
			<TestimonialCard quote={t.quote} author={t.author} source={t.source} />
		</li>
	{/each}
</ul>
```

Cards in a row keep their own height. To make a row of cards equal in height, give the list items
`flex` as above and the card stretches; the attribution then sits under its own quote, not at the
bottom of the cell.

## Dark or tinted page

```css
.testimonials-on-dark {
	--testimonial-card-surface: #18181b;
	--testimonial-card-ink: #fafafa;
	--testimonial-card-muted: #a1a1aa;
	--testimonial-card-hairline: rgb(255 255 255 / 0.1);
	--testimonial-card-accent: #fafafa;
}
```

## Quotation marks

The marks come from CSS `open-quote` and `close-quote`, so they follow the page's `lang`: “ ” in
English, « » in French, 「 」 in Japanese. The opening mark hangs just outside the text's start
edge, so leave that much room at the start of a plain quote (the page gutter is enough).

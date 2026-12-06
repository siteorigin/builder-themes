# Testimonial grid

Several customer quotes shown at once. Use the default `rows` layout when reading order
matters: quotes read left to right, row by row, and the attributions in a row share a line.
Switch to `layout="masonry"` when quotes vary a lot in length and order does not matter;
masonry reads down each column.

## Only publish quotes you can stand behind

The component shows whatever you pass. It does not collect, verify or moderate
testimonials. Use quotes you have permission to publish, attribute them the way the person
agreed, and fill in `source` ("Customer interview, May 2026") so readers can tell a real
quote from marketing copy. Portraits need permission too; without one, initials stand in.

## Featured quote

Mark one testimonial `featured: true` to set it large across two columns (rows) or across
the top (masonry). It moves to the front so it never leaves a hole in the grid.

## Dark page

```svelte
<div
	class="bg-zinc-950"
	style="--testimonial-grid-ink: #fafafa; --testimonial-grid-muted: #a1a1aa; --testimonial-grid-hairline: rgb(255 255 255 / 0.12); --testimonial-grid-accent: #fafafa;"
>
	<TestimonialGrid title="What teams say" {testimonials} />
</div>
```

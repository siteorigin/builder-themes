## Using the hero

Copy `TextFirstHero.svelte` into `src/lib/components/hero-text-first-01/`. Replace the example copy and links with your own. Both actions are ordinary links; the hero does not track clicks.

`HeroAction` is exported from the component's module script. Its shape is `{ label, href }`.

Keep the headline to two short lines where you can. The heading is held to `max-w-[12em]`, which sets a headline of about 30 characters as a balanced two-line block at every size. A headline over 60 characters (`LONG_TITLE` at the top of the script) steps down one size, to 30, 48 and 60 px, on `max-w-[18em]`, so a sentence-long headline reads as three or four lines rather than a slab.

## Alignment

`align="start"` (the default) puts every element on one left edge, which reads best for most copy. `align="center"` centres the headline, paragraph, actions and note; use it only when the paragraph is two or three lines.

## The footer note

`footer` is a snippet rendered under the actions in small muted text:

```svelte
<TextFirstHero
	title="A dentist that runs on time"
	primaryAction={{ label: 'Book an appointment', href: '/book' }}
>
	{#snippet footer()}
		<p>New patients welcome. Open until 8 pm on weekdays.</p>
	{/snippet}
</TextFirstHero>
```

Links inside the note are yours to style; an underline is right there, because the note is prose.

## Retoning

| Variable                      | Default            | Draws                          |
| ----------------------------- | ------------------ | ------------------------------ |
| `--hero-text-first-accent`    | `#18181b`          | Primary link fill, focus rings |
| `--hero-text-first-on-accent` | `#ffffff`          | Text on the primary link       |
| `--hero-text-first-ink`       | `#18181b`          | Headline, secondary link       |
| `--hero-text-first-muted`     | `#52525b`          | Paragraph, footer note         |
| `--hero-text-first-eyebrow`   | `#52525b`          | Eyebrow                        |
| `--hero-text-first-hairline`  | `rgb(0 0 0 / 0.1)` | Secondary link ring on hover   |

A worked retone for a dark page:

```svelte
<div
	class="bg-zinc-950"
	style="
		--hero-text-first-ink: #fafafa;
		--hero-text-first-muted: #a1a1aa;
		--hero-text-first-eyebrow: #a1a1aa;
		--hero-text-first-hairline: rgb(255 255 255 / 0.12);
		--hero-text-first-accent: #fafafa;
		--hero-text-first-on-accent: #18181b;
	"
>
	<TextFirstHero
		title="Plan the quarter. Ship the week."
		primaryAction={{ label: 'Start planning free', href: '/signup' }}
	/>
</div>
```

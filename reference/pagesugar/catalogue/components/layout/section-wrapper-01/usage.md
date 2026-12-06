## Building a page from sections

Copy `Section.svelte` into `src/lib/components/section-wrapper-01/`. Each band of the page is one `Section`; put your heading, copy and components inside it, and hand the heading's id to `labelledby` for the sections a reader would navigate to.

```svelte
<script lang="ts">
	import Section from '$lib/components/section-wrapper-01/Section.svelte';
</script>

<Section id="timelines" labelledby="timelines-title">
	<h2 id="timelines-title">Every date on the roadmap, and what it waits on</h2>
	<p>Move a date and everything after it moves too.</p>
</Section>

<Section id="plans" tone="inverse" spacing="sm" labelledby="plans-title">
	<h2 id="plans-title">Starter is free for up to three people</h2>
</Section>
```

The section renders no heading of its own. It sets inherited defaults (text colour on every tone, `color-scheme` on the inverse and accent tones), but it never overrides a colour your markup or another component sets explicitly.

## Presets

| Prop      | Values                                                                                                                     |
| --------- | -------------------------------------------------------------------------------------------------------------------------- |
| `spacing` | `none` 0 · `sm` 48 / 64 / 80 px · `md` (default) 64 / 96 / 128 px · `lg` 80 / 128 / 160 px, at phone, `sm` and `lg` widths |
| `tone`    | `default` (the page) · `muted` (one step off it) · `inverse` (a dark band) · `accent` (a band in your accent colour)       |
| `width`   | `prose` `max-w-2xl` · `default` `max-w-6xl` · `wide` `max-w-7xl` · `full` the whole width, no gutters                      |

The gutters (16, 24 and 32 px) sit on the section and the width caps the content inside them, so `default` gives 1152 px of content, the same shape as the catalogue's own sections. Sections on the same width share one content edge down the page; a different width centres on its own, so a `prose` section is a narrower centred column for long reading. On a phone they all start on the same 16 px edge. `full` hands the whole width to its content with no gutters, for content that brings its own: a catalogue section, or media that runs edge to edge.

Two sections on the same tone that are direct siblings read as one band: the second drops its top padding, so the gap between their content is the first section's bottom padding rather than both. Give neighbours different tones, or wrap one in its own element, to keep both paddings.

## Content that follows the tone

Each tone publishes four values for the content inside it:

| Variable                  | Default tone  | Inverse tone      |
| ------------------------- | ------------- | ----------------- |
| `--section-tone-ink`      | `#18181b`     | `#fafafa`         |
| `--section-tone-muted`    | `#52525b`     | `#a1a1aa`         |
| `--section-tone-hairline` | 8% black      | 12% of on-inverse |
| `--section-tone-surface`  | `transparent` | `#09090b`         |

Use them in your own markup (`text-(--section-tone-muted)`, `border-(--section-tone-hairline)`) and a heading or a divider follows the band. A catalogue section such as `pricing-grid-01` already pads and constrains itself with the same padding and gutters as `spacing="md"` and `width="default"`, so wrap it with `spacing="none"` and `width="full"`; it then lands on the same edge as the sections around it. It keeps its own tokens, including its surfaces, so on a dark band point every colour it paints at the tone, not only its text, or its white cards keep the dark band's pale ink:

```svelte
<Section tone="inverse" spacing="none" width="full">
	<div
		style="
			--pricing-grid-surface: var(--section-tone-surface);
			--pricing-grid-ink: var(--section-tone-ink);
			--pricing-grid-muted: var(--section-tone-muted);
			--pricing-grid-hairline: var(--section-tone-hairline);
			--pricing-grid-control-border: var(--section-tone-hairline);
			--pricing-grid-accent: var(--section-tone-ink);
			--pricing-grid-on-accent: var(--section-tone-surface);
		"
	>
		<PricingGrid title="Plans and pricing" {plans} />
	</div>
</Section>
```

The inverse and accent tones also set `color` and `color-scheme`, so inherited text and native controls are drawn for a dark fill. Links you add in those bands should carry an underline or another mark beyond colour.

## Sticky headers

Set the header's height once:

```css
:root {
	--section-wrapper-header-offset: 4rem;
}
```

A jump to a section's `id` then stops 4rem down, so the band's top edge sits under the header. A section that follows a same-tone neighbour has no top padding, so it stops 2rem further down (the offset plus 2rem) to keep its heading off the header. Near the end of a short page the browser may not be able to scroll that far.

If you already set `html { scroll-padding-top }` for your header, leave this token at 0: the two add up. The collapsed section's extra 2rem applies either way.

The offset belongs to the section, so it only covers jumps to the section itself. A link or field inside it that receives focus scrolls by its own margin; if keyboard focus can land under your header, set `html { scroll-padding-top }` instead and leave the token at 0.

## Retoning

| Variable                            | Default             | Draws                                         |
| ----------------------------------- | ------------------- | --------------------------------------------- |
| `--section-wrapper-ink`             | `#18181b`           | Text on the default and muted tones           |
| `--section-wrapper-muted`           | `#52525b`           | Secondary text on the default and muted tones |
| `--section-wrapper-hairline`        | `rgb(0 0 0 / 0.08)` | Hairline value on the default and muted tones |
| `--section-wrapper-surface`         | `transparent`       | Default tone background                       |
| `--section-wrapper-muted-surface`   | `#f4f4f5`           | Muted tone background                         |
| `--section-wrapper-inverse-surface` | `#09090b`           | Inverse tone background                       |
| `--section-wrapper-on-inverse`      | `#fafafa`           | Text on the inverse tone                      |
| `--section-wrapper-inverse-muted`   | `#a1a1aa`           | Secondary text on the inverse tone            |
| `--section-wrapper-accent`          | `#18181b`           | Accent tone background                        |
| `--section-wrapper-on-accent`       | `#ffffff`           | Text on the accent tone                       |
| `--section-wrapper-inverse-scheme`  | `dark`              | `color-scheme` on the inverse tone            |
| `--section-wrapper-accent-scheme`   | `dark`              | `color-scheme` on the accent tone             |
| `--section-wrapper-header-offset`   | `0px`               | Anchor stop below a sticky header             |

In the neutral palette the accent is near-black, so the accent band sits close to the inverse one; set your brand colour and it becomes a brand band. A dark page swaps the ramps:

```svelte
<div
	class="bg-zinc-950"
	style="
		color-scheme: dark;
		--section-wrapper-surface: #09090b;
		--section-wrapper-muted-surface: #18181b;
		--section-wrapper-ink: #fafafa;
		--section-wrapper-muted: #a1a1aa;
		--section-wrapper-hairline: rgb(255 255 255 / 0.1);
		--section-wrapper-inverse-surface: #fafafa;
		--section-wrapper-on-inverse: #09090b;
		--section-wrapper-inverse-muted: #52525b;
		--section-wrapper-inverse-scheme: light;
	"
>
	<!-- sections -->
</div>
```

Re-check contrast after any change: 4.5:1 for text against each tone's surface.

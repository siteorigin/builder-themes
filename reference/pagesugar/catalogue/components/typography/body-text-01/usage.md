# Body text

One run of body copy, set at a readable size and measure, in the element you choose. It is the
paragraph under a card title, the help text under a field and the muted note in a heading line.

```svelte
<script lang="ts">
	import BodyText from '$lib/components/body-text-01/BodyText.svelte';
</script>

<!-- A paragraph at the default size, tone and measure. -->
<BodyText>
	Guests can open a single board and comment on any task.
	<a href="/help/guests">Change what a guest can do</a> at any time.
</BodyText>

<!-- Help text under a field: a div with an id for aria-describedby. -->
<label for="workspace-url">Workspace address</label>
<input id="workspace-url" aria-describedby="workspace-url-help" />
<BodyText as="div" size="sm" tone="muted" measure="none" id="workspace-url-help">
	Lowercase letters, numbers and hyphens.
</BodyText>

<!-- A muted note inside a heading line: a span changes the tone and nothing else. -->
<h3 class="text-2xl font-semibold">
	Team plan <BodyText as="span" tone="muted">$12 per seat per month</BodyText>
</h3>
```

## The scale

| Size   | Font size | Leading       | Tracking  |
| ------ | --------- | ------------- | --------- |
| `sm`   | 14 px     | 1.5 (21 px)   | 0         |
| `base` | 16 px     | 1.625 (26 px) | −0.011 em |
| `lg`   | 18 px     | 1.6 (29 px)   | −0.014 em |

The measure is in em, so `prose` (30em) holds about 65 characters and `narrow` (22em) about 48
at every size. `max-w-prose` is 65ch, which holds about 84 characters of Inter, because `ch` is
the width of the zero.

## Spans

A span sits inside a line that something else has set. Without a `size` it keeps that line's
size, leading and weight and changes only the colour. With a `size` it changes the font size
and tracking but never the line height (the sizes are written as arbitrary values because
`text-sm` and its siblings also set a line height), so the line it sits in keeps its leading. A span never
takes a measure.

## Spacing paragraphs

The component sets no margins. Put consecutive blocks in a parent with `gap-4` (1rem) or pass `class="mt-4"`.

## Colour

Every tone follows the surrounding text colour: default is that colour, muted and subtle are
70% and 60% mixes of it. On a dark band or a tinted page, set the section's text colour and
leave the tokens alone:

```svelte
<section class="bg-[#fbf7f0] text-[#4a2c17]">
	<BodyText size="lg">Sourdough out of the oven at 7, usually gone by noon.</BodyText>
	<BodyText size="sm" tone="muted">Order by Thursday evening.</BodyText>
</section>
```

To pin the tones to your palette instead, set `--body-text-ink`, `--body-text-muted` and
`--body-text-subtle` on the section. `--body-text-accent` colours a link's underline on hover
and its focus ring.

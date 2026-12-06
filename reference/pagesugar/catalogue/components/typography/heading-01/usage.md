# Heading

`level` is the outline and `size` is the look. Pick the level from where the heading sits in
the page and the size from the design, and never let one decide the other.

```svelte
<script lang="ts">
	import Heading from '$lib/components/heading-01/Heading.svelte';
</script>

<!-- A landing page section: an h2 set large, with an eyebrow. -->
<Heading level={2} size="3xl" eyebrow="Timelines" id="timelines" class="max-w-[22ch]">
	Plan the quarter on one timeline.
</Heading>

<!-- A card inside that section: an h3 set small. -->
<Heading level={3} size="md">Guest access</Heading>
```

## The scale

| Size  | Font size (base · sm · lg) | Leading | Tracking  | Default for |
| ----- | -------------------------- | ------- | --------- | ----------- |
| `4xl` | 40 · 60 · 72 px            | 1.05    | −0.025 em |             |
| `3xl` | 36 · 44 · 48 px            | 1.1     | −0.022 em | h1          |
| `2xl` | 28 · 30 · 36 px            | 1.15    | −0.021 em | h2          |
| `xl`  | 24 px                      | 1.2     | −0.019 em | h3          |
| `lg`  | 20 px                      | 1.3     | −0.016 em | h4          |
| `md`  | 18 px                      | 1.3     | −0.014 em | h5          |
| `sm`  | 16 px                      | 1.35    | −0.011 em | h6          |
| `xs`  | 14 px                      | 1.4     | 0         |             |

Headings from `xl` up balance their lines by default; smaller ones use `text-wrap: pretty`.

## A badge in the heading

Children can hold inline content. Set a badge as an inline block raised about 0.3 em so it sits
level with the first line of text however the heading wraps:

```svelte
<Heading level={3} size="xl">
	Guest access
	<span
		class="ms-2 inline-block rounded-full border border-black/10 px-2 align-[0.3em] text-xs/5 font-medium tracking-normal text-zinc-600"
	>
		New
	</span>
</Heading>
```

The badge text becomes part of the heading's accessible name ("Guest access New"). If it should
not, give it `aria-hidden="true"` and say the same thing elsewhere.

## Colour

The heading takes the surrounding text colour and the eyebrow a 72% mix of it. On a dark band,
set the band's text colour and leave the tokens alone. To tint only the heading:

```svelte
<div style="--heading-ink: #7c2d12">
	<Heading level={2}>Sourdough out of the oven at 7</Heading>
</div>
```

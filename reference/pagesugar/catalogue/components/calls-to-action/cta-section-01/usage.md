# Call-to-action section

A closing section with one proposition and one action. Use it near the end of a landing page,
or between long content blocks, when there is a single next step worth pressing.

## Layouts

- `align="center"` (the default) centres a short column: eyebrow, headline, a description of
  two lines at most at desktop width, and the actions. Longer copy belongs in `align="start"`;
  a centred paragraph of three lines or more is hard to read. Below `sm` the copy sits on the
  start edge in both layouts.
- `align="start"` sets the copy on the start edge. Without media, the actions sit opposite the
  copy from `lg`, lined up with its last line, so a wide band never leaves half of itself empty.
  With media, the media sits beside the copy from `lg`.
- Centred with media puts the media below the copy at every width.
- Below `sm` the actions stack full width with the primary on top.

## Band or plain

`band` (default `true`) paints a dark rounded band inside the page container. `band={false}`
drops the surface and the colours fall back to light-page defaults, for pages that already
have a coloured section behind this one or want a quieter close.

## Media

```svelte
<CtaSection
	title="See every deadline on one timeline"
	primaryAction={{ label: 'Try Halcyon timelines free', href: '/signup' }}
	align="start"
>
	{#snippet media()}
		<img
			src="/timeline.png"
			alt="A timeline with five cards across six weeks"
			width="1200"
			height="800"
			class="block h-auto w-full"
		/>
	{/snippet}
</CtaSection>
```

## What it does not do

It renders links. It does not track clicks, open forms or modals, or submit anything. For an
email capture use a newsletter or waitlist component instead.

# Feature spotlight

One capability, given a whole section. The copy sits in the narrower column: an eyebrow, the
heading, a paragraph of detail, a short list of check-marked points and up to two actions. The
media takes the wider column inside a quiet frame, an 8 px bezel of translucent fill with a
hairline edge and the section's one shadow. Below the lg breakpoint everything stacks, copy
first.

## Media

Pass an image as `{ src, alt, width, height }`, using the file's own pixel size. The browser
reserves the frame's shape from those numbers before the file arrives, so nothing below the
section moves as it loads. The image is lazy-loaded; if the spotlight sits at the top of a page,
edit `loading="lazy"` to `"eager"` in the source.

A portrait image (taller than it is wide) would otherwise fill the column and run several
screens tall. The frame narrows instead, so the image stays near 36rem tall and sits centred in
its column. Change `--_media-max-block` in the source to allow more.

Anything else goes through the `media` snippet, rendered inside the same frame. The snippet sets
its own size.

### A different crop on phones

A screenshot of a whole screen shrinks to a third of its size on a phone, and its labels stop
being readable. Pass a picture element through the `media` snippet with a close-up for small
screens and the full image from the lg breakpoint:

```svelte
{#snippet slots()}
	<picture>
		<source media="(min-width: 1024px)" srcset="/images/slots.png" width="1200" height="900" />
		<img
			class="block h-auto w-full"
			src="/images/slots-phone.png"
			alt="Today's emergency slots: 8:30, 12:30, 13:30 and 17:15 are open."
			width="640"
			height="740"
			loading="lazy"
		/>
	</picture>
{/snippet}
```

Give both sources their own width and height so the browser reserves the right shape at each
size.

### Video

The component has no video player and never plays anything itself. Pass a video element with
native controls:

```svelte
{#snippet clip()}
	<video
		class="block h-auto w-full"
		src="/video/timeline.mp4"
		poster="/video/timeline-poster.webp"
		width="1440"
		height="1080"
		controls
		playsinline
		preload="metadata"
		aria-label="The Guest seats bar slides two weeks later, then back."
	>
		<track kind="captions" src="/video/timeline.en.vtt" srclang="en" label="English" default />
	</video>
{/snippet}

<FeatureSpotlight title="Drag a date. Everything linked to it follows." body="…" media={clip} />
```

- Never autoplay a clip with sound. A silent ambient loop may autoplay only when
  `prefers-reduced-motion` is not set, and it still needs a way to pause (WCAG 2.2.2).
- A clip with speech needs a captions track. A silent clip needs none, but say so in its name.
- Give the poster the same pixel size as the video so the frame does not jump when it loads.

## Body

A string renders as one paragraph. For two paragraphs, a link or emphasis, pass a snippet; its
paragraphs are spaced 16 px apart and its links are underlined in the ink colour.

```svelte
{#snippet details()}
	<p>Move a bar on the timeline and the cards behind it update.</p>
	<p>
		Dependencies come with the Team plan. <a href="/guides/timelines">Read how linking works</a>.
	</p>
{/snippet}
```

## Actions

The first action is the filled button and the second a text link with an arrow. Anything after
the second is ignored: a spotlight asks for one decision. On phones the button spans the column
and the link sits under it.

## Alternating sections

Several spotlights stacked with `mediaPosition` alternating make a product tour. Put them under
one section heading and set `headingLevel={3}` on each. Each spotlight keeps its own section
padding; remove the top padding from all but the first if the stack feels loose.

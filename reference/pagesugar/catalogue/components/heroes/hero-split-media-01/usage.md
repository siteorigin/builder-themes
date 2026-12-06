# Split-media hero

An opening section with the headline, copy and actions on one side and an image or a short
muted video on the other. From the `lg` breakpoint the copy takes five parts of the width and
the media seven; below it, the copy comes first and the media follows at full width.

## Media

Pass the file's own `width` and `height`. They set the frame's aspect ratio before anything
loads, so the page never jumps. The image is loaded eagerly with `fetchpriority="high"`,
because a hero image is usually the largest thing on the first screen.

```svelte
<SplitMediaHero
	title="Fifty metres of heated water, open all year."
	primaryAction={{ label: 'Book a lane', href: '/book' }}
	media={{
		type: 'image',
		src: '/images/pool.jpg',
		alt: 'The main pool from the gallery, eight lanes with lane ropes.',
		width: 1600,
		height: 1200
	}}
/>
```

### When alt can be empty

Write alt text that says what the image shows whenever it adds something the copy does not:
a product screen, the actual venue, a menu. Use `alt: ''` only when the image is atmosphere
and the headline and paragraph already say everything; screen readers then skip it.

### Video

```svelte
media={{
	type: 'video',
	src: '/media/timeline.mp4',
	poster: '/media/timeline-poster.webp',
	alt: 'The timeline bar for Guest seats sliding two weeks later.',
	width: 960,
	height: 720
}}
```

The clip is always muted and loops. It starts only when the visitor has not asked for reduced
motion; otherwise the poster stays until they press play. A 44 px pause and play button sits in
the frame's end corner. Translate its names with `videoLabels`:

```svelte
videoLabels={{ pause: 'השהיית הסרטון', play: 'הפעלת הסרטון' }}
```

Keep clips short and silent, encode them as H.264 MP4 for every browser, and make the poster
work on its own.

### Art direction

For a different crop on phones, pass a `picture` element through `mediaSlot`. It renders
inside the same frame (radius, hairline, shadow), and it sets its own aspect ratio:

```svelte
<SplitMediaHero
	title="Swimming lessons for every age"
	primaryAction={{ label: 'Find a class', href: '/lessons' }}
>
	{#snippet mediaSlot()}
		<picture>
			<source
				media="(min-width: 1024px)"
				srcset="/images/pool-wide.jpg"
				width="1600"
				height="1000"
			/>
			<img
				class="block aspect-square h-auto w-full object-cover lg:aspect-[8/5]"
				src="/images/pool-square.jpg"
				alt="The learner pool from above."
				width="1000"
				height="1000"
			/>
		</picture>
	{/snippet}
</SplitMediaHero>
```

## No media

Omit both `media` and `mediaSlot` and the hero becomes a text-only introduction, on the same
start edge as the rest of the page, with the copy held to a readable width.

## Retoning for a dark page

```css
.my-dark-band {
	--hero-split-media-ink: #fafafa;
	--hero-split-media-muted: #a1a1aa;
	--hero-split-media-hairline: rgb(255 255 255 / 0.1);
	--hero-split-media-accent: #fafafa;
	--hero-split-media-on-accent: #18181b;
}
```

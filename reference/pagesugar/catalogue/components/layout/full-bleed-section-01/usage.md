## A band that runs edge to edge

Copy `FullBleedSection.svelte` into `src/lib/components/full-bleed-section-01/`. Pass your media in the `background` snippet and your content as children. The media fills the band; the content keeps the page's edge (`max-w-6xl` inside 16, 24 and 32 px gutters), so it lines up with the sections around it.

```svelte
<script lang="ts">
	import FullBleedSection from '$lib/components/full-bleed-section-01/FullBleedSection.svelte';
</script>

<FullBleedSection overlay="gradient" minHeight="md" labelledby="timelines-title">
	{#snippet background()}
		<img src="/images/timeline.jpg" alt="" width="1600" height="1000" class="object-[50%_30%]" />
	{/snippet}
	<h2
		id="timelines-title"
		class="text-4xl font-semibold tracking-tight text-(--full-bleed-tone-ink)"
	>
		Move one date and the whole quarter follows
	</h2>
</FullBleedSection>
```

Without a `background` the band is a plain colour field: the default tone's surface (`#f4f4f5`) or the inverse tone's (`#09090b`).

## Overlays and tone

| `overlay`  | What it does                                                     | Tone it defaults to |
| ---------- | ---------------------------------------------------------------- | ------------------- |
| `none`     | The media as it is                                               | `default`           |
| `light`    | Washes the media 82% toward the surface, for dark text           | `default`           |
| `dark`     | An even 72% tint of the overlay colour                           | `inverse`           |
| `gradient` | An eased scrim, darkest where the content sits, lighter above it | `inverse`           |

The gradient follows `contentAlign`: with content at the bottom (the default) it rises from the bottom edge and leaves the top of the image almost untouched; with `contentAlign="center"` it is darkest through the middle and lighter toward both edges. Phones get stronger stops because the content covers more of a narrow band.

Pass `tone` to override the default. Whatever you pick, check your text against the brightest part of your image that sits behind it; the component cannot see the image.

## Content that follows the tone

| Variable                     | Default tone | Inverse tone      |
| ---------------------------- | ------------ | ----------------- |
| `--full-bleed-tone-ink`      | `#18181b`    | `#fafafa`         |
| `--full-bleed-tone-muted`    | `#52525b`    | `#e4e4e7`         |
| `--full-bleed-tone-hairline` | 8% black     | 14% of on-inverse |
| `--full-bleed-tone-surface`  | `#f4f4f5`    | `#09090b`         |

Use them in your markup (`text-(--full-bleed-tone-muted)`) and your heading follows the band.

## Breaking out of a column

Inside an article or any other narrow, centred parent, `breakout` pulls the band out to the viewport edges. Set `width="prose"` when the parent is a 672 px column, so the band's text stays on the article's edge:

```svelte
<article class="mx-auto max-w-2xl">
	<p>…</p>
	<FullBleedSection breakout width="prose" overlay="dark">
		{#snippet background()}<img src="/images/pool.jpg" alt="" />{/snippet}
		<h2>Nothing gets a date until it has an owner</h2>
	</FullBleedSection>
	<p>…</p>
</article>
```

The band is `100vw` wide. With a classic scrollbar (Windows, or macOS set to always show scrollbars) that is wider than the page, so while a breakout band is on the page the component sets `body { overflow-x: clip }`. It sits on `body`, not `html`, so a modal's `body { overflow: hidden }` scroll lock still reaches the viewport and wins. Below the container's max width the band's gutters narrow by half a scrollbar, because CSS cannot measure the scrollbar; Chrome 145 and later measure exactly when you set `html { scrollbar-gutter: stable }`. If your `html` is a size container, set `--full-bleed-section-viewport: 100cqi` instead.

The parent has to be centred on the page, because the band centres on its parent.

## Video

A `<video autoplay muted loop playsinline>` in the background snippet fills the band like an image. The component builds no controls: anything that plays for more than five seconds needs a visible pause button (WCAG 2.2.2), and under `prefers-reduced-motion` it should not autoplay. Give it a `poster`, which also stands in while it loads.

## Retoning

| Variable                               | Default             | Draws                               |
| -------------------------------------- | ------------------- | ----------------------------------- |
| `--full-bleed-section-surface`         | `#f4f4f5`           | Default tone band and light overlay |
| `--full-bleed-section-ink`             | `#18181b`           | Text on the default tone            |
| `--full-bleed-section-muted`           | `#52525b`           | Secondary text on the default tone  |
| `--full-bleed-section-hairline`        | `rgb(0 0 0 / 0.08)` | Hairline value on the default tone  |
| `--full-bleed-section-inverse-surface` | `#09090b`           | Inverse tone band                   |
| `--full-bleed-section-on-inverse`      | `#fafafa`           | Text on the inverse tone            |
| `--full-bleed-section-inverse-muted`   | `#e4e4e7`           | Secondary text on the inverse tone  |
| `--full-bleed-section-overlay`         | `#09090b`           | Dark and gradient overlays          |
| `--full-bleed-section-inverse-scheme`  | `dark`              | `color-scheme` on the inverse tone  |
| `--full-bleed-section-viewport`        | `100vw`             | Width a breakout band spans         |

Set `--full-bleed-section-overlay` to a deep brand colour to tint the image toward the brand. On a dark page:

```svelte
<div
	style="
		--full-bleed-section-surface: #18181b;
		--full-bleed-section-ink: #fafafa;
		--full-bleed-section-muted: #a1a1aa;
		--full-bleed-section-hairline: rgb(255 255 255 / 0.1);
		--full-bleed-section-inverse-surface: #09090b;
	"
>
	<!-- bands -->
</div>
```

Re-check contrast after any change: 4.5:1 for text against each surface and against the overlaid media.

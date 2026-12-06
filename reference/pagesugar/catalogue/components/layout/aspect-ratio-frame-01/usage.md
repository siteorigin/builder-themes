# Aspect-ratio frame

A box that holds its shape before the media inside it arrives. Pick a ratio, put one image,
video or iframe inside, and the page never jumps when it loads.

## Media

Every direct child of the frame is stretched to fill it with `object-fit`, so you don't need
`w-full h-full object-cover` on your own markup. `object-position` stays yours:

```svelte
<AspectFrame ratio="9/16">
	<img src="/images/booking.png" alt="The booking screen on a phone." class="object-top" />
</AspectFrame>
```

`fit="contain"` shows the whole picture on the frame's fill colour. Use it for menus, diagrams
and posters, where cropping would lose information. `fit` sets `object-fit`, which images and
video follow; an inline `svg` follows its own `preserveAspectRatio` (`xMidYMid slice` covers),
and an iframe's page lays itself out inside the frame.

## Embeds

Give every iframe a `title`. The frame removes the iframe's default border and stretches it,
so a video or map embed needs no wrapper of its own:

```svelte
<AspectFrame ratio="16/9" caption="Brook Street Lido is a five-minute walk from the station.">
	<iframe
		src="https://maps.example.com/embed?q=brook-street-lido"
		title="Map: Brook Street Lido"
		loading="lazy"
	></iframe>
</AspectFrame>
```

The frame does no consent gating. If an embed needs consent, pass your consent prompt as the
`placeholder` snippet and pass `children` only once consent is given. An `{#if}` inside the
frame is not enough: a snippet that renders nothing still counts as media, so the placeholder
would never show.

```svelte
{#snippet map()}
	<iframe src="https://maps.example.com/embed?q=brook-street-lido" title="Map: Brook Street Lido"
	></iframe>
{/snippet}
{#snippet consent()}
	<button type="button" onclick={() => (allowed = true)}>Load the map</button>
{/snippet}

<AspectFrame ratio="16/9" children={allowed ? map : undefined} placeholder={consent} />
```

## Placeholder

With no child the frame keeps its space and draws four crop marks. `placeholderLabel` adds one
short line in the middle. For anything else, pass a `placeholder` snippet; it is laid over the
whole frame.

## Dark page

```css
.media-on-dark {
	--aspect-ratio-frame-surface: #27272a;
	--aspect-ratio-frame-hairline: rgb(255 255 255 / 0.1);
	--aspect-ratio-frame-muted: #a1a1aa;
	--aspect-ratio-frame-ink: #fafafa;
}
```

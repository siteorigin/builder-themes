<script>
	/**
	 * Compact map: one place on an OpenStreetMap or Google Maps map with an optional caption, sized to its column.
	 * Plain on paper, a strong-edged square box as Card, a solid ink field as Dark, with a caption.
	 * Rondo theme code component (a block).
	 *
	 * The map (../runtime/MapFrame.svelte) loads from its provider only when a visitor presses Show map; the address and
	 * the directions link show either way. Settings that name no place show no map.
	 */
	import { has } from '../runtime/util.js';
	import MapFrame from '../runtime/MapFrame.svelte';
	import { readMap } from '../runtime/map.js';

	let {
		provider = 'openstreetmap',
		address = '',
		latitude = '',
		longitude = '',
		title = '',
		caption = '',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's box included; Edit keeps the box and its note.
	const empty = $derived(!readMap({ provider, address, latitude, longitude }));
</script>

<figure class={['so-map-block', variant_tone !== 'default' && `so-map-block--tone-${variant_tone}`, empty && `so-map-block--empty`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<MapFrame {provider} {address} {latitude} {longitude} {title} class={so_o?.frame} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['so-map-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>

<style>
	/* Plain has no background of its own: its caption takes the colour of the text around it, so it reads on a dark
	   section as on a light one, and the root's Color sets it. Card and Dark paint their own and set their text. */
	.so-map-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	.so-map-block:where(.so-map-block--tone-card) {
		padding: var(--so-space-md);
		border: var(--so-border-strong);
		border-radius: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.so-map-block:where(.so-map-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.so-map-block__caption {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
		overflow-wrap: anywhere;
	}
	/* The square frame reserves room for the provider's name as well as the work. */
	.so-map-block :global(div:where(.so-map__frame)) {
		border: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
	}
	.so-map-block :global(button:where(.so-map__show)) {
		align-items: start;
		justify-content: end;
		gap: var(--so-space-xs);
		padding: var(--so-space-md);
		text-align: start;
	}
	.so-map-block :global(button:where(.so-map__show:focus-visible)) {
		outline: 3px solid currentColor;
		outline-offset: -6px;
	}
	.so-map-block :global(svg:where(.so-map__icon)) {
		width: 3rem;
		height: 3rem;
		padding: var(--so-space-sm);
		border-radius: 0;
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.so-map-block :global(span:where(.so-map__label, .so-map__note)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		max-inline-size: 100%;
		opacity: 1;
	}
	.so-map-block :global(span:where(.so-map__title)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.so-map-block :global(p:where(.so-map__links)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.so-map-block :global(a:where(.so-map__directions)) {
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		.so-map-block :global(button:where(.so-map__show:hover) svg:where(.so-map__icon)) {
			background: var(--so-color-brand-strong);
		}
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .so-map-block--empty {
		display: none !important;
	}
</style>

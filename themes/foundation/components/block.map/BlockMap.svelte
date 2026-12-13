<script>
	/**
	 * Compact map: one place on an OpenStreetMap or Google Maps map with an optional caption, sized to its column.
	 * Foundation theme code component (a block).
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
		captionAlign = 'start',
		variant_layout = 'default',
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

<figure
	class={[
		'so-map-block',
		`so-map-block--tone-${variant_tone}`,
		`so-map-block--layout-${variant_layout}`,
		`so-map-block--align-${captionAlign}`,
		empty && `so-map-block--empty`,
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<MapFrame {provider} {address} {latitude} {longitude} {title} class={['so-map-block__object', so_o?.frame]} />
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
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.so-map-block:where(.so-map-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.so-map-block) :global(.so-map-block__object) {
		margin-inline: auto;
	}
	.so-map-block:where(.so-map-block--layout-beside:has(> .so-map-block__caption)) {
		flex-flow: row wrap;
		gap: var(--so-space-lg);
	}
	:where(.so-map-block--layout-beside:has(> .so-map-block__caption)) :global(.so-map-block__object) {
		flex: 3 1 min(100%, 24rem);
	}
	:where(.so-map-block--layout-beside) .so-map-block__caption {
		flex: 1 1 min(100%, 12rem);
		min-width: 0;
	}
	:where(.so-map-block--layout-above) .so-map-block__caption {
		order: -1;
	}
	:where(.so-map-block--align-center) .so-map-block__caption {
		text-align: center;
		margin-inline: auto;
	}
	:where(.so-map-block--align-end) .so-map-block__caption {
		text-align: end;
		margin-inline-start: auto;
	}
	.so-map-block__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		line-height: var(--so-text-small-line-height);
		color: inherit;
		opacity: 0.78;
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .so-map-block--empty {
		display: none !important;
	}
</style>

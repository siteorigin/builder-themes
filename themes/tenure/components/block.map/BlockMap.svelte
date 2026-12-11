<script>
	/**
	 * Map: one map and an optional caption, its frame square-cornered to the theme's small radius, the caption under it small and quiet
	 * after a short hairline. Plain sits on the page's ground; Card and Dark give it a ground of its own, padded. A
	 * block: it goes inside a column, a grid cell or a component's slot.
	 *
	 * The site's runtime MapFrame does the mapping: it loads the OpenStreetMap or Google Maps frame only once a visitor
	 * presses Show map, and gives the address and a directions link before then too. With no place named, nothing
	 * shows.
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

<figure class={['map-block', `map-block--tone-${variant_tone}`, empty && `map-block--empty`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<MapFrame {provider} {address} {latitude} {longitude} {title} class={so_o?.frame} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['map-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>

<style>
	:where(.map-block) {
		--map-block-quiet: var(--so-color-muted);
		--map-block-rule: var(--so-color-border);
	}
	.map-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		margin: 0;
	}
	/* Plain paints the page's own ground under the block, so its links keep the page's colours inside a darker section. */
	:where(.map-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-block--tone-card) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: inset 0 0 0 1px var(--so-color-border);
	}
	:where(.map-block--tone-inverse) {
		--map-block-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--map-block-rule: color-mix(in srgb, currentColor 30%, transparent);
		padding: var(--so-space-md);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.map-block) > :global(:where(:first-child)) {
		border-radius: var(--so-radius-sm);
		overflow: hidden;
	}
	.map-block__caption {
		max-width: 40em;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--map-block-rule);
		color: var(--map-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .map-block--empty {
		display: none !important;
	}
</style>

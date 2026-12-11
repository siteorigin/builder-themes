<script>
	/**
	 * Map, plain: one place on a map and an optional caption, in a figure with nothing around it for the column, slot or
	 * design it is placed in. Its tone is a modifier class for the theme to design. It keeps the contract and carries no
	 * design: redesign it in the theme's own language.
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
	/*
	 * Purlin's map: a squared frame (the runtime's street plan until a visitor presses Show map), the address and a
	 * directions link under it, and a plain caption set off by a hairline. The card tone is a squared panel; the dark
	 * tone sets the map in the dark ground. The frame's corners come from the radius token, set smaller here.
	 */
	:where(.map-block--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.map-block--tone-card) { background-color: var(--so-color-surface); color: var(--so-color-text); }
	:where(.map-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}

	.map-block {
		--so-radius-lg: var(--so-radius-sm);
		display: grid;
		gap: var(--so-space-xs);
		min-width: 0;
		margin: 0;
	}
	.map-block:where(.map-block--tone-card, .map-block--tone-inverse) { padding: var(--so-space-sm); }
	.map-block:where(.map-block--tone-card) { border: 1px solid var(--so-color-border); }
	.map-block__caption {
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid var(--so-color-border);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.map-block--tone-inverse) .map-block__caption { border-block-start-color: color-mix(in srgb, currentColor 22%, transparent); color: color-mix(in srgb, currentColor 78%, transparent); }
	:where(.map-block) :global(.so-map__directions) { font-family: var(--so-text-h3-family); }
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .map-block--empty {
		display: none !important;
	}
</style>

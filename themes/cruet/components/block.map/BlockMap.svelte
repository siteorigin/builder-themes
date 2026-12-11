<script>
	/**
	 * A map for a column or a slot: one place in a thin paper mat, the address and the way there as text beneath it (always
	 * shown, with the map or without it) and an optional caption. The Plain tone is the mat alone, Card sets the whole
	 * figure on a paper panel, Dark is the warm brown. Nothing is drawn around it beyond that.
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
		address = '28 Orchard Row, Millbrook',
		latitude = '51.5',
		longitude = '-0.12',
		title = 'Map showing where to find us',
		caption = 'On the corner of Orchard Row and Mill Lane, under the green awning.',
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
	/* design-lint-allow-component selector-weight: a runtime part (the table, the map frame) carries its own scoping class, so its rules weigh two; these rules restyle it from the section and need the same weight to lead it. */
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.map-block) {
		--map-rule: color-mix(in srgb, currentColor 38%, transparent);
		--map-quiet: var(--so-color-muted);
		--map-link: var(--so-color-brand);
		--map-pin: var(--so-color-brand);
		--map-pin-ink: var(--so-color-on-brand);
		--map-mat: var(--so-color-surface);
	}
	:where(.map-block--tone-default) {
		color: var(--so-color-text);
	}
	:where(.map-block--tone-card) {
		padding: var(--so-space-md);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.map-block--tone-inverse) {
		--map-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--map-link: var(--so-color-accent);
		--map-pin: var(--so-color-accent);
		--map-pin-ink: var(--so-color-inverse);
		--map-mat: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		padding: var(--so-space-md);
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.map-block {
		margin: 0;
		container-type: inline-size;
	}
	.map-block__caption {
		margin: var(--so-space-sm) 0 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--map-quiet);
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .map-block--empty {
		display: none !important;
	}

	/*
	 * The runtime's map frame draws the placeholder, the Show map button, the address and the directions link; these rules
	 * set its look from the block. They are a step heavier than the runtime's own (which carries its scoping class), so
	 * this design leads, and a part's styles set in the Inspector still lead it.
	 */
	.map-block :global(.so-map) {
		gap: var(--so-space-sm);
	}
	/* The Plain tone's paper mat: the map and its address on a panel with a hairline edge, like the margin of a print. */
	.map-block--tone-default :global(.so-map) {
		box-sizing: border-box;
		padding: var(--so-space-xs) var(--so-space-xs) var(--so-space-sm);
		border: 1px solid var(--map-rule);
		border-radius: var(--so-radius-md);
		background-color: var(--map-mat);
	}
	/* Until the map is asked for, a quiet dotted paper rather than a drawn street plan. */
	.map-block :global(.so-map__frame) {
		border: 1px solid var(--map-rule);
		border-radius: var(--so-radius-sm);
		background-color: color-mix(in srgb, currentColor 4%, transparent);
		background-image: radial-gradient(color-mix(in srgb, currentColor 16%, transparent) 1px, transparent 1.5px);
		background-size: 18px 18px;
	}
	.map-block :global(.so-map__frame)::before {
		aspect-ratio: 3 / 2;
	}
	.map-block :global(.so-map__icon) {
		border-radius: var(--so-radius-sm);
		background: var(--map-pin);
		color: var(--map-pin-ink);
	}
	.map-block :global(.so-map__label) {
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
	}
	.map-block :global(.so-map__note) {
		opacity: 1;
		color: var(--map-quiet);
	}
	/* The address is always text under the map, with the way there beside it. */
	.map-block :global(.so-map__links) {
		align-items: center;
		padding-inline: var(--so-space-xs);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted var(--map-rule);
	}
	.map-block--tone-card :global(.so-map__links),
	.map-block--tone-inverse :global(.so-map__links) {
		padding-inline: 0;
	}
	.map-block :global(.so-map__address) {
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
	}
	.map-block :global(.so-map__directions) {
		color: var(--map-link);
	}
</style>

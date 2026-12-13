<script>
	/**
	 * Map: one place on a map and an optional caption, in a figure for a column, a slot or a design to place. Plain sits
	 * on the page; Card is a white ruled panel (frame to its edges, the address and Get directions under a hairline, the
	 * caption beneath); Dark is the inverse ground. Before a visitor presses Show map the frame is a ruled surface naming
	 * the place, so nothing is fetched and nothing is a blank box.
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
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's box included; Edit keeps the box and its note.
	const ready = $derived(readMap({ provider, address, latitude, longitude }));
</script>

{#if ready || so_editing}
<figure class={['map-block', `map-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-block__frame', so_o?.frame]} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['map-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the runtime's own map elements are styled by two-class rules (their class and Svelte's scope class), so reaching them from this block takes the block's class too; none of them is a part, and the block's own parts are one class. */
	.map-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		margin: 0;
		overflow-wrap: anywhere;
	}
	/* Plain sits straight on the page; Card and Dark are one ruled panel, clipped to its corners. */
	.map-block:where(.map-block--tone-default) {
		color: var(--so-color-text);
	}
	.map-block:where(.map-block--tone-card, .map-block--tone-inverse) {
		gap: 0;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-md));
	}
	.map-block:where(.map-block--tone-card) {
		border: var(--so-border-default);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.map-block:where(.map-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The runtime's box keeps its column's width and drops its own gap inside a panel, where the panel's rows are ruled. */
	.map-block :global(.so-map) {
		gap: var(--so-space-xs);
	}
	.map-block:where(.map-block--tone-card, .map-block--tone-inverse) :global(.so-map) {
		gap: 0;
	}

	/*
	 * The idle frame is the designed state: the runtime's street plan drawn on the theme's soft ground, with the place named on it and a real
	 * button to press, so nothing is fetched until a visitor asks and the box is never a blank rectangle. In a panel the
	 * frame runs to the edges over a hairline.
	 */
	.map-block :global(.so-map__frame) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-md));
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		/* Keep the street plan behind the words quiet, even at a crossing. */
		background-image:
			linear-gradient(90deg, color-mix(in srgb, currentColor 6%, transparent) 2px, transparent 2px),
			linear-gradient(color-mix(in srgb, currentColor 6%, transparent) 2px, transparent 2px),
			linear-gradient(32deg, transparent 47%, color-mix(in srgb, currentColor 7%, transparent) 47% 53%, transparent 53%);
	}
	.map-block:where(.map-block--tone-card, .map-block--tone-inverse) :global(.so-map__frame) {
		border-width: 0;
		border-block-end-width: 1px;
		border-radius: 0;
	}
	.map-block:where(.map-block--tone-inverse) :global(.so-map__frame) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.map-block :global(.so-map__links) {
		column-gap: var(--so-space-md);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-text);
	}
	.map-block:where(.map-block--tone-inverse) :global(.so-map__links) {
		color: var(--so-color-on-inverse);
	}
	.map-block :global(.so-map__directions) {
		color: var(--so-color-brand);
		font-weight: var(--so-text-eyebrow-weight);
		max-width: 100%;
		min-height: 44px;
		text-underline-offset: 0.2em;
	}
	.map-block :global(.so-map__show) {
		--pavilion-action-hover: var(--so-color-brand-strong);
		gap: var(--so-space-xs);
		padding: var(--so-space-md);
	}
	.map-block:where(.map-block--tone-inverse) :global(.so-map__show) {
		--pavilion-action-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}
	/* A lime mark names the action on the dark board. */
	.map-block :global(.so-map__icon) {
		width: 2.25rem;
		height: 2.25rem;
		margin-block-end: 0;
		padding: 0;
		border-radius: 0;
		background: none;
		color: var(--so-color-brand);
	}
	.map-block:where(.map-block--tone-inverse) :global(.so-map__icon) {
		color: var(--so-color-accent);
	}
	.map-block :global(.so-map__title) {
		order: 1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
	}
	.map-block :global(.so-map__note) {
		order: 2;
		max-width: 34em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-text);
		opacity: 1;
	}
	.map-block:where(.map-block--tone-inverse) :global(.so-map__note) {
		color: var(--so-color-on-inverse);
	}
	/* The label is drawn as the theme's primary button: the whole frame is the one target, this is what it says. */
	.map-block :global(.so-map__label) {
		order: 3;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
		max-width: 100%;
		padding-inline: var(--so-space-md);
		border-radius: var(--so-radius-button);
		background: var(--pavilion-action-fill, var(--so-color-brand));
		color: var(--so-color-on-brand);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.map-block :global(.so-map__show:active .so-map__label) {
		background: var(--so-color-brand-strong);
	}

	/* Beneath the frame: the address and the way to it, read as a plain row. */
	.map-block:where(.map-block--tone-card, .map-block--tone-inverse) :global(.so-map__links) {
		padding: var(--so-space-sm) var(--so-space-md);
	}

	/* The caption: small and muted, under the picture; inside a panel it takes the panel's inset. */
	.map-block__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.map-block--tone-card, .map-block--tone-inverse) .map-block__caption {
		padding: var(--so-space-sm) var(--so-space-md);
	}
	:where(.map-block--tone-card) .map-block__caption {
		border-block-start: var(--so-border-default);
	}
	:where(.map-block--tone-inverse) .map-block__caption {
		color: var(--so-color-on-inverse);
	}
	.map-block:where(.map-block--tone-inverse) :global(.so-map__directions) {
		color: var(--so-color-on-inverse);
	}
	.map-block :global(.so-map__directions:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	.map-block:where(.map-block--tone-inverse) :global(.so-map__label) {
		background: var(--pavilion-action-fill, var(--so-color-on-inverse));
		color: var(--so-color-inverse);
	}
	.map-block:where(.map-block--tone-inverse) :global(.so-map__show:active .so-map__label) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}
</style>

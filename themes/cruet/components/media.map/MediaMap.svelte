<script>
	/**
	 * Where to find us: an eyebrow, a heading and supporting copy in a rail, and beside it one place on an OpenStreetMap or
	 * Google Maps map in the site's runtime map frame: the address large on a nameplate, with the map's button and a link to
	 * directions under it. The address and the way there are always shown, before the map is asked for or without it.
	 *
	 * The `row` layout is for a page that has already said the address large: the heading, the button and the directions on
	 * one line, and the map under them once it is asked for.
	 *
	 * The nameplate has a Show map button that names the place and the provider, and loads the
	 * provider's map only when a visitor presses it; the directions link works without it. Settings that name no place
	 * show no map.
	 */
	import { has } from '../runtime/util.js';
	import { readMap } from '../runtime/map.js';
	import MapFrame from '../runtime/MapFrame.svelte';

	let {
		eyebrow = 'Visit us',
		heading = 'Find us',
		headingLevel = 'h2',
		lead = 'The door is on the side street, opposite the bakery, a short walk from the market square.',
		provider = 'openstreetmap',
		address = '14 Juniper Lane, Harbour Quarter',
		latitude = '51.5',
		longitude = '-0.12',
		title = 'Map showing where to find us',
		plate = 'service',
		repeatAddress = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const place = $derived(readMap({ provider, address, latitude, longitude }));
	// When the market has no street address, print the same coordinates the directions link uses.
	const coordinates = $derived(!!place && !place.address);
	const location = $derived(coordinates ? place.lat + ', ' + place.lon : address);
</script>

<section
	hidden={!place && !so_editing && !(headingLevel === 'h1' && has(heading))}
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, `map-section--layout-${variant_layout}`,
		`map-section--plate-${plate}`, coordinates && 'map-section--coordinates',
		variant_layout === 'row' && !repeatAddress && hasIntro && 'map-section--address-above', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['map-section__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['map-section__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['map-section__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if place || so_editing}
			<div class={['map-section__main', so_o?.media]}>
				<MapFrame {provider} address={location} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
			</div>
		{/if}
	</div>
</section>

<style>
	/* design-lint-allow-component selector-weight: a runtime part (the table, the map frame) carries its own scoping class, so its rules weigh two; these rules restyle it from the section and need the same weight to lead it. */
	.map-section {
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.map-section) {
		--map-quiet: var(--so-color-muted);
		--map-label: var(--so-color-brand);
	}
	:where(.map-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-inverse) {
		--map-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--map-label: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.map-section__main {
		--map-height: 24;
		min-inline-size: 0;
	}
	.map-section__inner {
		--map-section-split: 4;
		display: grid;
		gap: var(--so-space-xl);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	@media (min-width: 1024px) {
		.map-section__inner {
			--map-section-columns: max(2, var(--so-grid-columns));
			--map-section-rail: round(max(1, min(var(--map-section-columns) - 1, var(--map-section-columns) * var(--map-section-split) / 12)), 1);
			grid-template-columns: repeat(var(--map-section-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter, var(--so-space-lg));
			align-items: start;
		}
		.map-section__intro {
			grid-column: 1 / span var(--map-section-rail);
		}
		.map-section__main {
			grid-column: calc(var(--map-section-rail) + 1) / -1;
		}
		.map-section__intro:where(:only-child),
		.map-section__main:where(:only-child),
		:where(.map-section--layout-wide) .map-section__intro,
		:where(.map-section--layout-wide) .map-section__main {
			grid-column: 1 / -1;
		}
	}
	.map-section__intro {
		min-inline-size: 0;
		display: flex;
		gap: var(--so-space-sm);
		flex-direction: column;
		align-items: flex-start;
	}
	.map-section__eyebrow {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--map-label);
	}
	.map-section__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.map-section__lead {
		margin: 0;
		max-inline-size: 26em;
		color: var(--map-quiet);
		text-wrap: balance;
	}

	/*
	 * The nameplate: the address at a heading's size on the look's service colour inside a double keyline, as on an enamel
	 * street sign, with Show map and the directions beneath it. The address is the picture until the map is asked for, and
	 * stays over the map once it is. The runtime's map frame draws all of it; these rules are a step heavier than its own
	 * (which carries its scoping class), so this design leads, and a part's styles set in the Inspector still lead it.
	 */
	.map-section__inner :global(.map-section__map) {
		--map-plate: var(--so-color-service, var(--so-color-brand));
		--map-plate-ink: var(--so-color-on-service, var(--so-color-on-brand));
		position: relative;
		box-sizing: border-box;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md) var(--so-space-lg);
		align-content: center;
		align-items: center;
		justify-items: center;
		padding: clamp(var(--so-space-xl), 6cqi, var(--so-space-3xl)) clamp(var(--so-space-lg), 6cqi, var(--so-space-2xl));
		border-radius: var(--so-radius-md);
		background-color: var(--map-plate);
		color: var(--map-plate-ink);
		text-align: center;
	}
	:where(.map-section--plate-paper) .map-section__inner :global(.map-section__map) {
		--map-plate: var(--so-color-surface);
		--map-plate-ink: var(--so-color-text);
	}
	:where(.map-section--plate-inverse) .map-section__inner :global(.map-section__map) {
		--map-plate: var(--so-color-inverse);
		--map-plate-ink: var(--so-color-on-inverse);
	}
	.map-section__inner :global(.map-section__map)::before {
		content: '';
		position: absolute;
		inset: var(--so-space-xs);
		border: 3px double currentColor;
		border-radius: var(--so-radius-sm);
		pointer-events: none;
	}
	.map-section__main {
		container-type: inline-size;
	}
	/* The address is read first; it takes no focus, so the buttons keep their order. */
	.map-section__inner :global(.so-map__links) {
		display: contents;
	}
	.map-section__inner :global(.so-map__address) {
		order: -1;
		grid-column: 1 / -1;
		max-inline-size: 14em;
		padding-block-end: var(--so-space-xs);
		font-family: var(--so-text-display-family);
		font-size: clamp(var(--so-text-h3-size), 10cqi, var(--so-text-h1-size));
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.map-section__inner :global(.so-map__frame) {
		position: relative;
		inline-size: 100%;
		min-block-size: 0;
		border: 0;
		border-radius: var(--so-radius-sm);
		background: none;
	}
	.map-section__inner :global(.so-map__frame)::before {
		content: none;
	}
	.map-section__inner :global(.so-map__show) {
		display: grid;
		grid-template-columns: auto minmax(0, auto);
		justify-content: center;
		align-items: center;
		gap: 0 var(--so-space-xs);
		inline-size: auto;
		max-inline-size: 100%;
		justify-self: center;
		min-block-size: 52px;
		padding: var(--so-space-xs) clamp(var(--so-space-xs), 4cqi, var(--so-space-lg));
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
		background: none;
		color: inherit;
		outline-offset: -5px;
	}
	.map-section__inner :global(.so-map__icon) {
		grid-row: 1 / span 2;
		inline-size: 1.75rem;
		block-size: 1.75rem;
		padding: 0;
		background: none;
		margin: 0;
		color: inherit;
	}
	.map-section__inner :global(.so-map__label) {
		text-align: start;
		font-weight: var(--so-text-button-weight);
	}
	/* The place is already written over the button; its name stays for screen readers. */
	.map-section__inner :global(.so-map__title) {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.map-section__inner :global(.so-map__note) {
		grid-column: 2;
		text-align: start;
		opacity: 1;
		color: inherit;
		font-size: var(--so-text-small-size);
	}
	.map-section__inner :global(.so-map__directions) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		color: inherit;
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
		text-underline-offset: 0.22em;
	}

	/* The row: no nameplate, the address in the text's own size, and the map across the page once it is shown. */
	.map-section:where(.map-section--layout-row) {
		padding-block: var(--so-space-xl);
	}
	:where(.map-section--layout-row) .map-section__inner :global(.map-section__map) {
		display: flex;
		flex-flow: row wrap;
		justify-content: flex-start;
		gap: var(--so-space-sm) var(--so-space-lg);
		padding: 0;
		border-radius: 0;
		background: none;
		color: inherit;
		text-align: start;
	}
	:where(.map-section--layout-row) .map-section__inner :global(.map-section__map)::before {
		content: none;
	}
	:where(.map-section--layout-row) .map-section__inner :global(.so-map__address) {
		max-inline-size: none;
		padding-block-end: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: 0;
	}
	:where(.map-section--layout-row) .map-section__inner :global(.so-map__frame) {
		inline-size: auto;
		max-inline-size: 100%;
	}
	:where(.map-section--layout-row) .map-section__inner :global(.so-map__frame:has(iframe)) {
		inline-size: 100%;
	}
	@media (min-width: 1024px) {
		:where(.map-section--layout-row) .map-section__inner {
			align-items: center;
		}
		:where(.map-section--layout-row) .map-section__inner:where(:has(iframe)) {
			align-items: start;
		}
		:where(.map-section--layout-row) .map-section__inner :global(.map-section__map) {
			justify-content: flex-end;
		}
	}

	/* A single wide sign, with controls on the end until the map opens. */
	@container (min-width: 48rem) {
		:where(.map-section--layout-wide) .map-section__inner :global(.map-section__map:where(:not(:has(iframe)))) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr);
		}
		:where(.map-section--layout-wide) .map-section__inner :global(.so-map__address) {
			grid-column: 1;
			grid-row: 1 / span 2;
			text-align: start;
			justify-self: start;
			font-size: min(6cqi, var(--so-text-h1-size));
			padding: 0;
		}
		:where(.map-section--layout-wide) .map-section__inner :global(.map-section__map:has(iframe) .so-map__address) {
			grid-row: auto;
			justify-self: center;
			text-align: center;
		}
	}
	@container (max-width: 23rem) {
		.map-section__inner :global(.so-map__show) {
			display: flex;
			align-items: center;
			text-align: center;
			gap: var(--so-space-2xs);
		}
		.map-section__inner :global(.so-map__icon) {
			display: none;
		}
		.map-section__inner :global(.so-map__note) {
			text-align: center;
		}
	}
	@media screen and (scripting: enabled) {
		.map-section--address-above :global(.so-map__address) {
			display: none;
		}
	}
	.map-section--coordinates :global(.so-map__address) {
		direction: ltr;
		unicode-bidi: isolate;
		font-variant-numeric: tabular-nums;
	}
	.map-section__inner :global(.so-map__frame:has(iframe)) {
		block-size: calc(var(--map-height) * 1rem);
	}
	.map-section__inner :global(.so-map__directions:focus-visible) {
		outline-color: currentColor;
	}
	@media (hover: hover) {
		.map-section__inner :global(.so-map__show:hover .so-map__label) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	/* Directions are a working link even without the map. A button nobody can press takes no space. */
	@media print, (scripting: none) {
		.map-section__inner :global(.so-map__frame:has(> .so-map__show)) {
			display: none;
		}
	}
	@media print {
		.map-section__inner :global(.so-map__directions) {
			display: block;
			min-block-size: 0;
			overflow-wrap: anywhere;
		}
	}
</style>

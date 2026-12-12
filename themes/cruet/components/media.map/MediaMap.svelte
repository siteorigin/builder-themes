<script>
	/**
	 * Where to find us: an eyebrow, a heading and supporting copy in a rail, and beside it one place on an OpenStreetMap or
	 * Google Maps map in the site's runtime map frame, set in a thin paper mat with the address as text beneath it and a
	 * link to directions. The address and the way there are always shown, before the map is asked for or without it.
	 *
	 * The frame shows a placeholder with a Show map button that names the place and the provider, and loads the
	 * provider's map only when a visitor presses it; the directions link works without it. Settings that name no place
	 * show no map.
	 */
	import { has } from '../runtime/util.js';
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
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, so_o?.root, className]}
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
		<div class={['map-section__main', so_o?.media]}>
			<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
		</div>
	</div>
</section>

<style>
	/* design-lint-allow-component selector-weight: a runtime part (the table, the map frame) carries its own scoping class, so its rules weigh two; these rules restyle it from the section and need the same weight to lead it. */
	.map-section {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.map-section) {
		--map-rule: color-mix(in srgb, currentColor 38%, transparent);
		--map-quiet: var(--so-color-muted);
		--map-label: var(--so-color-brand);
		--map-link: var(--so-color-brand);
		--map-pin: var(--so-color-brand);
		--map-pin-ink: var(--so-color-on-brand);
		--map-mat: var(--so-color-surface);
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
		--map-link: var(--so-color-accent);
		--map-pin: var(--so-color-accent);
		--map-pin-ink: var(--so-color-inverse);
		--map-mat: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.map-section__main {
		min-width: 0;
	}
	.map-section__main:where(:empty) {
		display: none;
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
	}
	.map-section__intro {
		display: grid;
		justify-items: start;
	}
	.map-section__eyebrow {
		margin: 0 0 var(--so-space-xs);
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
		margin: var(--so-space-sm) 0 0;
		max-inline-size: 26em;
		color: var(--map-quiet);
		text-wrap: balance;
	}

	/* The paper mat: the map and its address sit on a panel with a hairline edge, so the picture has a margin like a print. */
	.map-section__inner :global(.map-section__map) {
		box-sizing: border-box;
		padding: var(--so-space-xs) var(--so-space-xs) var(--so-space-sm);
		border: 1px solid var(--map-rule);
		border-radius: var(--so-radius-md);
		background-color: var(--map-mat);
	}
	.map-section__inner :global(.so-map__links) {
		padding-inline: var(--so-space-xs);
	}
	/*
	 * The runtime's map frame draws the placeholder, the Show map button, the address and the directions link; these rules
	 * set its look from the section. They are a step heavier than the runtime's own (which carries its scoping class), so
	 * this design leads, and a part's styles set in the Inspector still lead it.
	 */
	.map-section__inner :global(.map-section__map) {
		gap: var(--so-space-sm);
	}
	/* The frame: its own thin edge inside the paper mat, and until the map is asked for a quiet dotted paper rather
	   than a drawn street plan, so the pin and its button are the only things on it. */
	.map-section__inner :global(.so-map__frame) {
		border: 1px solid var(--map-rule);
		border-radius: var(--so-radius-sm);
		background-color: color-mix(in srgb, currentColor 4%, transparent);
		background-image: radial-gradient(color-mix(in srgb, currentColor 16%, transparent) 1px, transparent 1.5px);
		background-size: 18px 18px;
	}
	.map-section__inner :global(.so-map__frame)::before {
		aspect-ratio: 3 / 2;
	}
	.map-section__inner :global(.so-map__title) {
		text-wrap: balance;
	}
	.map-section__inner :global(.so-map__icon) {
		border-radius: var(--so-radius-sm);
		background: var(--map-pin);
		color: var(--map-pin-ink);
	}
	.map-section__inner :global(.so-map__label) {
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
	}
	.map-section__inner :global(.so-map__note) {
		opacity: 1;
		color: var(--map-quiet);
	}
	/* The address is always text under the map, with the way there beside it. */
	.map-section__inner :global(.so-map__links) {
		align-items: center;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted var(--map-rule);
	}
	.map-section__inner :global(.so-map__address) {
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
	}
	.map-section__inner :global(.so-map__directions) {
		color: var(--map-link);
	}
</style>

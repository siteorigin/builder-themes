<script>
	/**
	 * Map: an eyebrow, a heading and supporting copy, then one place on an OpenStreetMap or Google Maps map in the
	 * site's runtime map frame, with its address and a link to directions.
	 *
	 * The frame shows a placeholder with a Show map button that names the place and the provider, and loads the
	 * provider's map only when a visitor presses it; the directions link works without it. Settings that name no place
	 * show no map.
	 */
	import { has } from '../runtime/util.js';
	import { readMap } from '../runtime/map.js';
	import MapFrame from '../runtime/MapFrame.svelte';

	let {
		eyebrow = '',
		heading = 'Find us',
		headingLevel = 'h2',
		lead = '',
		provider = 'openstreetmap',
		address = '',
		latitude = '',
		longitude = '',
		title = '',
		introPosition = 'top',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const place = $derived(readMap({ provider, address, latitude, longitude }));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if so_editing || place || (headingLevel === 'h1' && has(heading))}
<section
	class={[
		'map-section', 'so-section', `map-section--tone-${variant_tone}`,
		`map-section--layout-${variant_layout}`, `map-section--intro-${introPosition}`,
		so_o?.root, className
	]}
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
		{#if so_editing || place}
			<div class={['map-section__main', so_o?.media]}>
				{#if has(title) && title !== address}<p class="map-section__place">{title}</p>{/if}
				<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.map-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.map-section {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.map-section__inner {
		--map-section-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		container-type: inline-size;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.map-section__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.map-section__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__eyebrow {
		color: var(--so-color-accent);
	}
	.map-section__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.map-section__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	/* The runtime draws its own street plan; the theme adds the one shadow and sets its words in mono. */
	:where(.map-section__inner) :global(.so-map__frame) {
		box-shadow: var(--so-shadow-md);
	}
	:where(.map-section--tone-inverse) :global(.so-map__frame) {
		box-shadow: none;
	}
	:where(.map-section__inner) :global(.so-map__label),
	:where(.map-section__inner) :global(.so-map__note),
	:where(.map-section__inner) :global(.so-map__address),
	:where(.map-section__inner) :global(.so-map__directions) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	:where(.map-section__inner) :global(.so-map__label) {
		text-transform: uppercase;
	}
	.map-section__place {
		display: none;
	}
	/* The address and directions work without scripts. Leave the title
	   in reach when it is the only name for a pair of coordinates. */
	@media screen {
		:where(:global(:root:not(.so-js))) .map-section :global(:where(.so-map__frame)) {
			display: none;
		}
		:where(:global(:root:not(.so-js))) .map-section__place {
			display: block;
			font-weight: var(--so-text-h3-weight);
		}
	}
	:where(.map-section--layout-above) .map-section__intro {
		justify-items: center;
		text-align: center;
	}
	.map-section__intro,
	.map-section__main {
		grid-column: 1 / -1;
		min-width: 0;
	}
	/* A placement can be much narrower than the site. The two sides share
	   one row only when the container has room and both have content. */
	@media (min-width: 1024px) {
		:where(.map-section--layout-default, .map-section--layout-media-start) .map-section__inner:where(:has(> .map-section__intro):has(> .map-section__main)) {
			--map-section-columns: max(2, var(--so-grid-columns));
			--map-section-rail: round(max(1, min(var(--map-section-columns) - 1, var(--map-section-columns) * var(--map-section-split) / 12)), 1);
			grid-template-columns: repeat(var(--map-section-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 3%);
			align-items: start;
		}
		@container (min-width: 46rem) {
			:where(.map-section--layout-default) .map-section__intro:where(:not(:only-child)) {
				grid-column: 1 / span var(--map-section-rail);
			}
			:where(.map-section--layout-default) .map-section__main:where(:not(:only-child)) {
				grid-column: calc(var(--map-section-rail) + 1) / -1;
			}
			:where(.map-section--layout-media-start) .map-section__intro:where(:not(:only-child)) {
				grid-column: calc(var(--map-section-columns) - var(--map-section-rail) + 1) / -1;
				grid-row: 1;
			}
			:where(.map-section--layout-media-start) .map-section__main:where(:not(:only-child)) {
				grid-column: 1 / span calc(var(--map-section-columns) - var(--map-section-rail));
				grid-row: 1;
			}
			:where(.map-section--intro-center:not(.map-section--layout-above)) .map-section__intro {
				align-self: center;
			}
		}
	}
	@media screen and (min-width: 1024px) and (min-height: 480px) {
		@container (min-width: 46rem) {
			:where(.map-section--intro-sticky:not(.map-section--layout-above)) .map-section__intro:where(:not(:only-child)) {
				position: sticky;
				top: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			}
		}
	}
</style>

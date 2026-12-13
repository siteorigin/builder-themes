<script>
	/**
	 * Map: one place on an OpenStreetMap or Google Maps map under an optional heading, with its address and a link to
	 * directions. The heading stands in a rail at the start and the map, in a heavy square edge, takes the wider share
	 * beside it, its Show control a violet square with a marker-face label.
	 *
	 * The map (../runtime/MapFrame.svelte) shows a drawn placeholder with a Show map button that names the place and the
	 * provider, and loads the provider's map only when a visitor presses it. The directions link works without it.
	 * Settings that name no place show no map.
	 */
	import { has } from '../runtime/util.js';
	import { readMap } from '../runtime/map.js';
	import MapFrame from '../runtime/MapFrame.svelte';

	let {
		eyebrow = '',
		heading = 'Visit the studio',
		headingLevel = 'h2',
		lead = '',
		provider = 'openstreetmap',
		address = '',
		latitude = '',
		longitude = '',
		title = '',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const empty = $derived(!hasIntro && !readMap({ provider, address, latitude, longitude }));
</script>

<section class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, empty && 'map-section--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['map-section__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['map-section__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				<!-- The heading's level is the placement's choice; a literal tag for each, as the assistant's code check requires. -->
				{#if has(heading)}
					{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h1>
					{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h3>
					{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h4>
					{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h5>
					{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h6>
					{:else}<h2 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['map-section__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['map-section__main', so_o?.media]}>
			<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__frame', so_o?.frame]} />
		</div>
	</div>
</section>

<style>
	.map-section {
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.map-section:where(.map-section--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.map-section:where(.map-section--tone-inverse) {
		background: var(--so-color-inverse);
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.map-section__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* The eyebrow: a short line in the display face over the heading. */
	.map-section__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.map-section__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.map-section__lead {
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.8;
	}

	/* The square frame reserves room for the provider's name as well as the work. */
	.map-section__inner :global(div:where(.so-map__frame)) {
		border: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
	}
	.map-section__inner :global(button:where(.so-map__show)) {
		align-items: start;
		justify-content: end;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg);
		text-align: start;
	}
	.map-section__inner :global(button:where(.so-map__show:focus-visible)) {
		outline: 3px solid currentColor;
		outline-offset: -6px;
	}
	.map-section__inner :global(svg:where(.so-map__icon)) {
		width: 4rem;
		height: 4rem;
		padding: var(--so-space-sm);
		border-radius: 0;
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.map-section__inner :global(span:where(.so-map__label, .so-map__note)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		max-inline-size: 100%;
		opacity: 1;
	}
	.map-section__inner :global(span:where(.so-map__title)) {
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
	.map-section__inner :global(p:where(.so-map__links)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.map-section__inner :global(a:where(.so-map__directions)) {
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		.map-section__inner :global(button:where(.so-map__show:hover) svg:where(.so-map__icon)) {
			background: var(--so-color-brand-strong);
		}
	}

	/* From desktop the heading stands in a rail at the start and the map takes the wider share beside it. */
	@media (min-width: 1024px) {
		.map-section__inner {
			display: grid;
			--map-section-columns: max(2, var(--so-grid-columns));
			--map-section-rail: round(max(1, min(var(--map-section-columns) - 1, var(--map-section-columns) * var(--map-section-split) / 12)), 1);
			grid-template-columns: repeat(var(--map-section-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: min(var(--so-grid-gutter), 85% / var(--map-section-columns));
		}
		.map-section__intro {
			grid-column: 1 / span var(--map-section-rail);
		}
		.map-section__main {
			grid-column: calc(var(--map-section-rail) + 1) / -1;
		}
		.map-section__main:where(:only-child) {
			grid-column: calc(round(var(--map-section-columns) / 6, 1) + 1) / -1;
		}
	}
	:global(:where(html:not([data-so-editing]))) .map-section--empty {
		display: none !important;
	}
</style>

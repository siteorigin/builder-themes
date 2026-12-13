<script>
	/** A place to visit, with instructions that still make sense on paper.
	 * Let the site's map reader decide when a pin and directions are possible.
	 */
	import MapFrame from '../runtime/MapFrame.svelte';
	import { readMap, mapDirectionsUrl } from '../runtime/map.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		provider = 'openstreetmap',
		address = '',
		latitude = '',
		longitude = '',
		title = '',
		directionsLabel = 'Get directions',
		caption = '',
		notes = [],
		actionLabel = '',
		actionLink = null,
		variant_view = 'default',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const place = $derived(readMap({ provider, address, latitude, longitude }));
	// Read a postal address on its own if the pin has only one coordinate.
	// This check never requests a map or changes the visitor's directions provider.
	const postal = $derived(place?.address || readMap({ provider: 'google', address })?.address);
	const point = $derived(place?.lat !== undefined ? [place.lat, place.lon].join(', ') : '');
	const route = $derived(place ? { href: mapDirectionsUrl(place) } : null);
	const valid = $derived(!!place || has(postal));
	const framed = $derived(variant_view === 'default');
	const action = $derived(has(actionLabel) && has(actionLink));
	const shown = $derived(valid || action || has(notes) || so_editing);
	const empty = $derived(!hasIntro && !shown);
</script>

<section
	class={['map', !empty && 'so-section', `map--tone-${variant_tone}`, `map--layout-${variant_layout}`, so_o?.root, className]}
	hidden={empty}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['map__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['map__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['map__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['map__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown}
			<div class={['map__card', so_o?.media]}>
				{#if framed && (place || so_editing)}
					{#if has(title) || (!has(postal) && point)}
						<p class="map__plain">{has(title) ? title : point}</p>
					{/if}
					<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map__frame', so_o?.frame]} />
				{/if}
				{#if valid && (!framed || !place)}
					<div class={['map__place', so_o?.place]}>
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['map__title', so_o?.title]}>{title}</p>{/if}
						{#if has(postal)}
							<p data-so-text={so_text?.('address')} class={['map__address', so_o?.address]}>{postal}</p>
						{:else if point}
							<p class={['map__address', so_o?.address]}><bdi dir="ltr">{point}</bdi></p>
						{/if}
						{#if route}
							<SoLink data-so-text={so_text?.('directionsLabel')} link={route} appearance="text" class={['map__link', so_o?.directions]}>
								{has(directionsLabel) ? directionsLabel : 'Get directions'}
							</SoLink>
						{/if}
					</div>
				{:else if !framed && so_editing}
					<p class="map__caption">Enter a street address or a pair of coordinates.</p>
				{/if}
				{#if valid && has(caption)}
					<p data-so-text={so_text?.('caption')} class={['map__caption', so_o?.caption]}>{caption}</p>
				{/if}
				{#if has(notes) || action}
					<div class={['map__details', so_o?.details]}>
						{#if has(notes)}
							<SoRichText data-so-text={so_text?.('notes')} value={notes} class={['map__notes', so_o?.notes]} />
						{/if}
						{#if action}
							<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['map__link', so_o?.action]}>{actionLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
		:where(.map) {
		--map-mark: var(--so-color-brand);
		--map-quiet: var(--so-color-muted);
		--map-rule: var(--so-color-border);
	}
	:where(.map--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.map--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.map--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--map-mark: var(--so-color-accent);
		--map-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--map-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.map {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
		container: map / inline-size;
	}
	.map__inner {
		--map-split: 4;
		display: grid;
		align-items: start;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	.map__intro {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
	}
	.map__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--gallery-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.map__heading {
		max-width: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.map__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.map__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}

	@container map (min-width: 56rem) {
		:where(.map--layout-default) .map__inner:where(:has(.map__intro + .map__card)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--map-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			max-width: var(--so-container-content);
		}
	}
	.map__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
	}
	/* Empty placements must also stay out of flex and grid layouts on export. */
	.map:where([hidden]) {
		display: none;
	}
	:where(.map__card) :global(.map__frame) {
		--so-radius-lg: var(--so-radius-sm);
	}
	.map__plain {
		display: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* Without scripts the map cannot open. Keep the name, street address
	   and the site's translated directions link in the same reading order. */
	@media (scripting: none) {
		.map__plain {
			display: block;
		}
		.map__card :global(:where(.map__frame > div:first-child)) {
			display: none;
		}
	}
	.map__place {
		display: flex;
		align-items: flex-start;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	.map__title {
		max-width: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.map__address {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.map__caption {
		max-width: 44em;
		white-space: pre-line;
		color: var(--map-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.map__details {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--map-rule);
	}
	:where(.map__details) :global(.map__notes) {
		max-width: var(--so-container-reading);
	}
	:where(.map__card) :global(.map__link) {
		min-height: 44px;
		max-width: 100%;
	}
</style>

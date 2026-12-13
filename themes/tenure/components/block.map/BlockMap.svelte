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
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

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
	const empty = $derived(!shown);
</script>

<div
	class={['map-block', `map-block--tone-${variant_tone}`, so_o?.root, className]}
	hidden={empty}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if framed && (place || so_editing)}
		{#if has(title) || (!has(postal) && point)}
			<p class="map-block__plain">{has(title) ? title : point}</p>
		{/if}
		<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-block__frame', so_o?.frame]} />
	{/if}
	{#if valid && (!framed || !place)}
		<div class={['map-block__place', so_o?.place]}>
			{#if has(title)}<p data-so-text={so_text?.('title')} class={['map-block__title', so_o?.title]}>{title}</p>{/if}
			{#if has(postal)}
				<p data-so-text={so_text?.('address')} class={['map-block__address', so_o?.address]}>{postal}</p>
			{:else if point}
				<p class={['map-block__address', so_o?.address]}><bdi dir="ltr">{point}</bdi></p>
			{/if}
			{#if route}
				<SoLink data-so-text={so_text?.('directionsLabel')} link={route} appearance="text" class={['map-block__link', so_o?.directions]}>
					{has(directionsLabel) ? directionsLabel : 'Get directions'}
				</SoLink>
			{/if}
		</div>
	{:else if !framed && so_editing}
		<p class="map-block__caption">Enter a street address or a pair of coordinates.</p>
	{/if}
	{#if valid && has(caption)}
		<p data-so-text={so_text?.('caption')} class={['map-block__caption', so_o?.caption]}>{caption}</p>
	{/if}
	{#if has(notes) || action}
		<div class={['map-block__details', so_o?.details]}>
			{#if has(notes)}
				<SoRichText data-so-text={so_text?.('notes')} value={notes} class={['map-block__notes', so_o?.notes]} />
			{/if}
			{#if action}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['map-block__link', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>

<style>
	:where(.map-block) {
		--map-block-mark: var(--so-color-brand);
		--map-block-rule: var(--so-color-border);
		--map-block-quiet: var(--so-color-muted);
	}
	:where(.map-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-block--tone-card, .map-block--tone-inverse) {
		padding: min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-sm);
	}
	:where(.map-block--tone-card) {
		border: 1px solid var(--map-block-rule);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.map-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--map-block-mark: var(--so-color-accent);
		--map-block-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--map-block-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.map-block {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
	}
	/* Empty placements must also stay out of flex and grid layouts on export. */
	.map-block:where([hidden]) {
		display: none;
	}
	:where(.map-block) :global(.map-block__frame) {
		--so-radius-lg: var(--so-radius-sm);
	}
	.map-block__plain {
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
		.map-block__plain {
			display: block;
		}
		.map-block :global(:where(.map-block__frame > div:first-child)) {
			display: none;
		}
	}
	.map-block__place {
		display: flex;
		align-items: flex-start;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	.map-block__title {
		max-width: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.map-block__address {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.map-block__caption {
		max-width: 44em;
		white-space: pre-line;
		color: var(--map-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.map-block__details {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--map-block-rule);
	}
	:where(.map-block__details) :global(.map-block__notes) {
		max-width: var(--so-container-reading);
	}
	:where(.map-block) :global(.map-block__link) {
		min-height: 44px;
		max-width: 100%;
	}
</style>

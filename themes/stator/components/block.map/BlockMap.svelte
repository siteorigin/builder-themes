<script>
	/**
	 * Map: one place on a map and an optional caption, in a figure with nothing around it for the column, slot or
	 * design it is placed in.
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
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const place = $derived(readMap({ provider, address, latitude, longitude }));
</script>

{#if so_editing || place}
<figure class={['map-block', `map-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(title) && title !== address}<p class="map-block__place">{title}</p>{/if}
	<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-block__frame', so_o?.frame]} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['map-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>
{/if}

<style>
	:where(.map-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-block--tone-card) {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 14%, transparent);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:where(.map-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		border-radius: var(--so-radius-lg);
	}
	:where(.map-block--tone-card, .map-block--tone-inverse) {
		padding: var(--so-space-md);
	}
	:where(.map-block) {
		--map-block-muted: var(--so-color-muted);
	}
	:where(.map-block--tone-inverse) {
		--map-block-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	.map-block {
		display: grid;
		gap: var(--so-space-sm);
		margin: 0;
		min-width: 0;
	}
	:where(.map-block) :global(.so-map__frame) {
		box-shadow: var(--so-shadow-md);
	}
	:where(.map-block--tone-card, .map-block--tone-inverse) :global(.so-map__frame) {
		box-shadow: none;
	}
	:where(.map-block) :global(.so-map__label),
	:where(.map-block) :global(.so-map__note),
	:where(.map-block) :global(.so-map__address),
	:where(.map-block) :global(.so-map__directions) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	:where(.map-block) :global(.so-map__label) {
		text-transform: uppercase;
	}
	.map-block__place {
		display: none;
	}
	/* The address and directions work without scripts. Leave the title
	   in reach when it is the only name for a pair of coordinates. */
	@media screen {
		:where(:global(:root:not(.so-js))) .map-block :global(:where(.so-map__frame)) {
			display: none;
		}
		:where(:global(:root:not(.so-js))) .map-block__place {
			display: block;
			font-weight: var(--so-text-h3-weight);
		}
	}
	.map-block__caption {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--map-block-muted);
	}
</style>

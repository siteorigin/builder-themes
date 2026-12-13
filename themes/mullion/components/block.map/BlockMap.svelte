<script>
	/** One place, its address and directions. The runtime frame waits for a visitor before loading the map. */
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
	/* A frame can sit inside a dark section. Keep its paper and ink together. */
	:where(.map-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-block--tone-card) {
		border: 1px solid var(--so-color-border);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.map-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	:where(.map-block--tone-card, .map-block--tone-inverse) {
		padding: var(--so-space-lg);
	}
	/* The caption sits under the frame in the small muted text, as under a picture. */
	.map-block__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.map-block--tone-inverse) .map-block__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .map-block--empty {
		display: none !important;
	}
</style>

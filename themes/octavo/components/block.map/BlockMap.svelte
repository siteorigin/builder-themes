<script>
	/**
	 * Map.
	 * The move: a hairline frame in the fixed 16:10 plan, its Show map button naming the place, with the address
	 * and a directions link always under it, so a blocked map still leaves a way to the place. Caption in muted
	 * small sans. Its tone is a modifier class.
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
		mapShape = 'standard',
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
	const empty = $derived(!readMap({ provider, address, latitude, longitude }));
</script>

{#if !empty || so_editing}
	<figure class={['map-block', `map-block--tone-${variant_tone}`, `map-block--shape-${mapShape}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<MapFrame {provider} {address} {latitude} {longitude} {title} class={so_o?.frame} />
		{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['map-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
	</figure>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.map-block) {
		--map-block-muted: var(--so-color-muted);
	}
	.map-block {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		margin: 0;
	}
	/* Each tone paints its ground at no specificity; the base stylesheet reads the tone class to colour links and
	   buttons for it. The card and dark grounds are padded and framed; the default sits on the page. */
	:where(.map-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-block--tone-card) {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		padding: var(--so-space-sm);
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
	}
	:where(.map-block--tone-inverse) {
		--map-block-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		padding: var(--so-space-sm);
		border-radius: var(--so-radius-sm);
	}
	/* The frame is drawn by the runtime's MapFrame (a fixed ratio, with its own link or button when nothing has loaded),
	   so it is reached through :global; the runtime's rules weigh two classes, these three. */
	/* design-lint-allow-component selector-weight: the runtime's frame rules weigh two classes (its own and Svelte's scope), so the skin that restyles them weighs three; a placement's styles on a part are important and still win */

	.map-block :global(.so-map__frame) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.map-block :global(.so-map__icon) {
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		border-radius: 0;
		background: transparent;
		color: var(--so-color-brand);
	}
	.map-block :global(.so-map__label) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.map-block :global(.so-map__title) {
		font-family: var(--so-text-h3-family);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-size: var(--so-text-body-size);
	}
	/* The notice sits on the runtime's patterned ground, so it takes the full ink rather than the muted one: muted text
	   crossing the pattern's darker stripes would fall below 4.5:1. */
	.map-block :global(.so-map__note) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 1;
		color: inherit;
	}
	.map-block :global(.so-map__links) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.map-block :global(.so-map__directions) {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.map-block__caption {
		max-width: 60ch;
		color: var(--map-block-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	.map-block:where(.map-block--shape-wide) :global(.so-map__frame)::before {
		aspect-ratio: 2;
	}
	.map-block:where(.map-block--shape-square) :global(.so-map__frame)::before {
		aspect-ratio: 1;
	}
</style>

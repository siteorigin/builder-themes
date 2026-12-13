<script>
	/**
	 * A small map for a column or a contact card. MapFrame shows the place and directions first. It only loads a
	 * map after a visitor asks. Keep its provider notice readable over the street pattern on each ground.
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
	/* Each tone paints its ground; the card is a softly framed panel. */
	:where(.map-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--sx-quiet: var(--so-color-muted);
		--sx-link: var(--so-color-brand);
	}
	:where(.map-block--tone-card) {
		padding: var(--so-space-md);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		--sx-quiet: var(--so-color-muted);
		--sx-link: var(--so-color-brand);
	}
	:where(.map-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-link: var(--so-color-on-inverse);
	}
	.map-block {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		margin: 0;
	}
	/* A solid strip behind the provider's name keeps it clear of crossing lines on the map. */
	:where(.map-block) :global(.so-map__note) {
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-background);
	}
	:where(.map-block--tone-card) :global(.so-map__note) {
		background: var(--so-color-surface);
	}
	:where(.map-block--tone-inverse) :global(.so-map__note) {
		background: var(--so-color-inverse);
	}
	.map-block__caption {
		max-inline-size: 27em;
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* The directions link in the theme's arrow text link: the link colour, no underline, an arrow after its words that
	   moves on a pointer's hover. The map frame's own styles weigh two classes, so this weighs one more element. */
	/* design-lint-allow selector-weight: the runtime map frame styles its directions link at two classes, which one class cannot override */
	:where(.map-block) :global(.so-map__links > a.so-map__directions) {
		color: var(--sx-link);
		text-decoration: none;
	}
	:where(.map-block) :global(.so-map__directions)::after {
		content: '\2192';
		content: '\2192' / '';
		position: relative;
		inset-inline-start: 0;
		margin-inline-start: 0.4em;
	}
	:where(.map-block) :global(.so-map__directions:where(:dir(rtl)))::after {
		content: '\2190';
		content: '\2190' / '';
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.map-block) :global(.so-map__directions)::after {
			transition: inset-inline-start 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:where(.map-block) :global(.so-map__directions:where(:hover))::after {
			inset-inline-start: 3px;
		}
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .map-block--empty {
		display: none !important;
	}
</style>

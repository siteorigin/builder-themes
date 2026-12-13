<script>
	/**
	 * Map, Bramwell: a map in the runtime's own hairline frame with a small muted caption under it, no box around it; the Card, Muted and Dark
	 * tones set it in a flat panel.
	 *
	 * The site's runtime MapFrame does the mapping: it loads the OpenStreetMap or Google Maps frame only once a visitor
	 * presses Show map, and gives the address and a directions link before then too. With no place named, nothing
	 * shows.
	 */
	import SoLink from '../runtime/Link.svelte';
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
		captionLink = null,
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

<figure class={['map-block', variant_tone !== 'default' && `map-block--tone-${variant_tone}`, empty && `map-block--empty`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(title)}<p class="map-block__name">{title}</p>{/if}
	<MapFrame {provider} {address} {latitude} {longitude} {title} class={so_o?.frame} />
	{#if has(caption)}
		<figcaption class={['map-block__caption', so_o?.caption]}>
			<SoLink data-so-text={so_text?.('caption')} link={captionLink} appearance="link">{caption}</SoLink>
		</figcaption>
	{/if}
</figure>

<style>
	/* Plain has no ground: its caption takes the colour of the text around it, so it reads on a dark section as on a
	   light one. The Card, Muted and Dark tones paint their own. */
	.map-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		overflow-wrap: anywhere;
		container-type: inline-size;
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	.map-block:where(.map-block--tone-card) {
		padding: var(--so-space-sm);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.map-block:where(.map-block--tone-muted) {
		padding: var(--so-space-sm);
		border: 1px solid transparent;
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.map-block:where(.map-block--tone-inverse) {
		padding: var(--so-space-sm);
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.map-block__caption {
		max-width: 44em;
		color: color-mix(in srgb, currentColor 82%, transparent);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.map-block__caption) :global(a) {
		display: inline-flex;
		align-items: center;
		max-width: 100%;
		min-height: 44px;
		color: inherit;
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .map-block--empty {
		display: none !important;
	}

	/* Let the streets show through the button without drawing a dark stripe across the label on Signal. */
	/* design-lint-allow selector-weight: the runtime draws a transparent button with scoped styles. */
	.map-block--tone-inverse :global(.so-map__show) {
		background-color: color-mix(in srgb, var(--so-color-inverse) 56%, transparent);
	}
	/* design-lint-allow selector-weight: outweigh the runtime map’s scoped opacity over the street pattern. */
	.map-block :global(.so-map__note) {
		opacity: 1;
	}
	/* Without scripts the frame cannot open. Keep its name and the runtime
	   link to the destination, without an idle button or a blank panel. */
	.map-block__name {
		display: none;
	}
	@media screen and (scripting: none) {
		.map-block__name {
			display: block;
			font-weight: var(--so-text-button-weight);
		}
		/* design-lint-allow selector-weight: outweighs the runtime frame's scoped display. */
		.map-block :global(.so-map__frame) {
			display: none;
		}
	}
</style>

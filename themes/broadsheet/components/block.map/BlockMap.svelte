<script>
	/**
	 * Broadsheet's map is a captioned figure: the map's frame across the column, square-cornered, and under it the
	 * caption line in the label face, small and quiet, as every picture in the theme has. On the page's own ground there
	 * is no edge or padding; the card and dark tones paint a ground and hold the figure inside it.
	 *
	 * The site's runtime MapFrame does the mapping: it loads the OpenStreetMap or Google Maps frame only once a visitor
	 * presses Show map, and gives the address and a directions link before then too. With no place named, nothing shows
	 * to visitors; the editor keeps the empty frame and its note so a place can be added.
	 */
	import { has } from '../runtime/util.js';
	import MapFrame from '../runtime/MapFrame.svelte';
	import { readMap } from '../runtime/map.js';

	let {
		provider = 'openstreetmap',
		address = '',
		latitude = '',
		longitude = '',
		title = 'Our office on Wren Street',
		caption = 'Two rooms above a hardware store. Letters and visitors are welcome on Thursday afternoons.',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's ground included; Edit keeps the frame and its
	// note, so the author has something to fill.
	const empty = $derived(!readMap({ provider, address, latitude, longitude }));
</script>

<figure class={['map-block', `map-block--tone-${variant_tone}`, empty && `map-block--empty`, so_editing && 'map-block--editing', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<MapFrame {provider} {address} {latitude} {longitude} {title} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class="map-block__caption">{caption}</figcaption>{/if}
</figure>

<style>
	.map-block {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		min-width: 0;
		margin: 0;
		container-type: inline-size;
		/* Plain paints nothing: the figure takes the column's own ground and ink, and its caption a quieter share of
		   that ink (about 7:1 on the page’s paper and on a soft ground); on a dark or brand section, its ink at full strength. */
		--map-quiet: var(--so-surface-ink, color-mix(in srgb, currentColor 76%, transparent));
	}
	.map-block:where(.map-block--tone-default) {
		--so-surface-ink: inherit;
	}
	.map-block:where(.map-block--tone-card) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		--map-quiet: var(--so-color-muted);
		--map-block-edge: 64%;
	}
	.map-block:where(.map-block--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		color-scheme: dark;
		--map-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* The caption line under the frame: the label face, small and quiet, as wide as the frame (REVIEW.md D4). */
	.map-block__caption {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--map-quiet);
		text-wrap: pretty;
	}

	/* The street plan behind Show map, quietened to hairlines on the soft ground, in the page's ink on any tone. */
	/* design-lint-allow selector-weight: the runtime MapFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
	:where(.map-block) :global(.so-map__frame.so-map__frame.so-map__frame) {
		border-color: var(--so-color-border);
		background-color: var(--so-color-surface-alt);
		--map-block-line: color-mix(in srgb, var(--so-color-border) 25%, var(--so-color-surface-alt));
		background-image:
			linear-gradient(90deg, var(--map-block-line) 1px, transparent 1px),
			linear-gradient(var(--map-block-line) 1px, transparent 1px),
			linear-gradient(32deg, transparent 49%, var(--map-block-line) 49%, var(--map-block-line) 51%, transparent 51%);
		color: var(--so-color-text);
	}
	/* While the whole frame is the Show map button, its edge is drawn firmly enough to find (3:1 or more against the
	   street plan inside and the ground around it, on either host): the ink at 64% on the card's known paper, and at
	   56% on Plain, which sits on whatever ground its column has, and on the dark tone. Loaded, the map keeps the
	   quiet hairline. */
	/* design-lint-allow selector-weight: the runtime MapFrame draws its frame's edge at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
	:where(.map-block) :global(.so-map__frame.so-map__frame.so-map__frame:has(> .so-map__show)) {
		border-color: color-mix(in srgb, var(--so-color-text) var(--map-block-edge, 56%), var(--so-color-surface-alt));
	}
	/* The frame keeps its 16:10 shape until that would pass a short screenful (24rem, or the reading measure if less):
	   wider, it stops growing taller, loaded or not, so the address and directions stay in view under it. */
	/* design-lint-allow selector-weight: the runtime MapFrame shapes its frame at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
	:where(.map-block) :global(.so-map__frame.so-map__frame.so-map__frame)::before {
		max-block-size: min(24rem, var(--so-container-reading));
	}
	/*
	 * Held back until a reader asks (REVIEW.md D55): no pin on the plan, but the place's name, then Show map as a button
	 * in the theme's ink with the line saying where the map loads from beside it, at the frame's foot, as a newspaper
	 * holds back what another site would load. The whole frame is still the button, on the frame's own corners.
	 */
	/* design-lint-allow selector-weight: the runtime MapFrame lays out its button at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
	:where(.map-block) :global(.so-map__show.so-map__show.so-map__show) {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: center;
		align-content: flex-end;
		justify-content: flex-start;
		gap: var(--so-space-xs) var(--so-space-md);
		padding: var(--so-space-lg);
		border-radius: inherit;
		text-align: start;
	}
	/* design-lint-allow selector-weight: the runtime MapFrame sets its pin at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
	:where(.map-block) :global(.so-map__icon.so-map__icon.so-map__icon) {
		display: none;
	}
	/* Show map as the theme's button: the ink with the paper's colour on it, the brand red under the pointer. The frame
	   keeps its paper and ink on every tone, so the button does too. */
	/* design-lint-allow selector-weight: the runtime MapFrame sets its label's weight at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
	:where(.map-block) :global(.so-map__label.so-map__label.so-map__label) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding-inline: var(--so-space-md);
		border-radius: var(--so-radius-button);
		background-color: var(--so-color-text);
		color: var(--so-color-background);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		text-transform: var(--so-text-button-transform, none);
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: the runtime MapFrame sets its label's weight at its own class and scope (two classes, and it loads after the block's styles); the pointer's colour must outweigh the block's own label rule */
		:where(.map-block) :global(.so-map__label.so-map__label.so-map__label:where(button:hover *)) {
			background-color: var(--so-color-brand);
			color: var(--so-color-on-brand);
		}
	}
	@media (forced-colors: active) {
		:where(.map-block) :global(.so-map__label) {
			border: 1px solid ButtonText;
		}
	}
	/* design-lint-allow selector-weight: the runtime MapFrame sets its title's measure at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
	:where(.map-block) :global(.so-map__title.so-map__title.so-map__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
		flex: 1 0 100%;
		order: -1;
		max-width: none;
		/* With the row's gap, twice the step from Show to the provider's line under it, so that line reads with the button. */
		margin-block-end: var(--so-space-xs);
	}
	/* Show map in focus: a ring a step inside the frame, in the page's ink over the frame's soft ground. */
	/* design-lint-allow selector-weight: the runtime MapFrame draws its button's focus ring at its own class, scope and state (three); this one must outweigh it on every host */
	:where(.map-block) :global(.so-map__show.so-map__show.so-map__show:focus-visible) {
		outline: 2px solid var(--so-color-text);
		outline-offset: -4px;
	}
	/* The host's notice in small print, in the quiet ink. */
	/* design-lint-allow selector-weight: the runtime MapFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
	:where(.map-block) :global(.so-map__note.so-map__note.so-map__note) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		opacity: 1;
		color: var(--so-color-muted);
	}

	/* The address and the way there on one start edge, on a reading measure; directions drop below when they can't fit
	   beside it. */
	/* design-lint-allow selector-weight: the runtime MapFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
	:where(.map-block) :global(.so-map__links.so-map__links.so-map__links) {
		justify-content: flex-start;
		gap: 0 var(--so-space-sm);
		max-inline-size: var(--so-container-reading);
	}
	/* Directions as the theme's text action: the button face in the brand ink, an arrow after it, underlined on hover. */
	/* design-lint-allow selector-weight: the runtime MapFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
	:where(.map-block) :global(.so-map__directions.so-map__directions.so-map__directions) {
		min-height: 24px;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		text-transform: var(--so-text-button-transform, none);
		color: var(--so-surface-ink, var(--so-color-brand));
		text-decoration: none;
	}
	/* The arrow stands out of the flow in the room kept after the words, so the hover's line marks the words alone
	   (REVIEW.md D21). On paper the runtime prints the address there instead. */
	@media screen {
		:where(.map-block) :global(.so-map__directions) {
			position: relative;
			padding-inline-end: 1.35em;
		}
		:where(.map-block) :global(.so-map__directions)::after {
			position: absolute;
			inset-inline-end: 0;
		}
	}
	:where(.map-block) :global(.so-map__directions)::after {
		content: '→' / '';
	}
	:where(.map-block) :global(.so-map__directions:where(:dir(rtl)))::after {
		content: '←' / '';
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: the runtime MapFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
		:where(.map-block) :global(.so-map__directions.so-map__directions.so-map__directions:hover) {
			color: var(--so-surface-ink, var(--so-color-brand-strong));
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.2em;
		}
	}
	@media (any-pointer: coarse) {
		/* design-lint-allow selector-weight: the runtime MapFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Map's one part is its root, so nothing a placement styles is outweighed */
		:where(.map-block) :global(.so-map__directions.so-map__directions.so-map__directions) {
			min-height: 44px;
		}
	}

	/* Nothing to show: nothing at all to visitors, where the editor keeps the frame and its note for the author.
	   Important, since a placement's own layout would otherwise bring the frame back. */
	.map-block:where(.map-block--empty:not(.map-block--editing)) {
		display: none !important;
	}
</style>

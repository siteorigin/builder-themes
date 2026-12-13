<script>
	/**
	 * Broadsheet's map, a captioned figure: the kicker, headline and italic standfirst take a narrow start rail, and the
	 * map sits as a plate in the wide column beside it, its top level with the kicker, with the place's address and the
	 * directions link under it as its caption, in the label face. Below desktop the heading group stands over the figure;
	 * with no heading group the figure takes the whole width.
	 *
	 * The site's runtime map frame shows a drawn placeholder with a Show map button that names the place and the provider,
	 * and loads the provider's map only when a visitor presses it; the address and directions link show either way.
	 * Settings that name no place show no map: published, or in Preview, the figure then goes and the heading group keeps
	 * one column; Edit keeps the frame's note to the author.
	 */
	import SoRichText from '../runtime/RichText.svelte';
	import { readMap } from '../runtime/map.js';
	import { has } from '../runtime/util.js';
	import MapFrame from '../runtime/MapFrame.svelte';

	let {
		eyebrow = '',
		heading = 'Two rooms above a hardware store',
		headingLevel = 'h2',
		details = [],
		lead = 'Readers are welcome on Thursday afternoons from two until six. Ring the bell marked Review and come up the back stairs.',
		provider = 'openstreetmap',
		address = '',
		latitude = '',
		longitude = '',
		title = '',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasHead = $derived(has(eyebrow) || has(heading) || has(lead) || has(details));
	const hasFrame = $derived(so_editing || !!readMap({ provider, address, latitude, longitude }));
</script>

<section
	hidden={!hasHead && !hasFrame}
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['map-section__inner', so_o?.container]}>
		{#if hasHead}
			<div class={['map-section__head', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['map-section__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(details)}<SoRichText data-so-text={so_text?.('details')} value={details} class={['map-section__details', so_o?.details]} />{/if}
			</div>
		{/if}
		{#if hasFrame}
			<figure class={['map-section__figure', so_o?.figure]}>
				<div class={['map-section__map', so_o?.frame]}>
					<MapFrame {provider} {address} {latitude} {longitude} {title} />
				</div>
			</figure>
		{/if}
	</div>
</section>

<style>
	.map-section {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.map-section:where(.map-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.map-section:where(.map-section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* One column on a phone and tablet: the heading group, then the figure,
	   `space.xl` apart: under the item tier (`space.2xl`), so the heading reads as its figure's own (REVIEW.md D1). */
	.map-section__inner {
		--map-section-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.map-section__head {
		min-width: 0;
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.map-section__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.map-section--tone-inverse) .map-section__eyebrow {
		color: var(--so-color-accent);
	}
	.map-section__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst: italic, one step below the headline, on the reading measure. */
	.map-section__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/*
	 * The figure: the map as a plate, and everything the frame says (the button, the address, the directions link) in the
	 * label face at caption size, so the line under the plate reads as its caption.
	 */
	.map-section__figure {
		min-width: 0;
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	/*
	 * The runtime frame's own rules weigh two classes and more, so the few places Broadsheet restyles it hold with
	 * !important, each named here. The drawn street plan keeps its grid and its diagonal road: the grid in 1px lines at a
	 * 6% ink mix and the road at 4%, faint enough that the button's words read first (on screen: printed, the runtime
	 * drops the plan).
	 */
	@media screen {
		:where(.map-section__figure) :global(.so-map__frame) {
			background-image:
				linear-gradient(90deg, color-mix(in srgb, currentColor 6%, transparent) 1px, transparent 1px),
				linear-gradient(color-mix(in srgb, currentColor 6%, transparent) 1px, transparent 1px),
				linear-gradient(32deg, transparent 47%, color-mix(in srgb, currentColor 4%, transparent) 47%, color-mix(in srgb, currentColor 4%, transparent) 53%, transparent 53%) !important;
		}
	}
	/* Show map fills the frame, which clips: its ring is drawn inside the frame's edge, 2px in the focus colour (the
	   section's ink on the dark ground), clear of the plan behind it. */
	/*
	 * Show map fills the frame, so the frame's edge is the control's edge: one hairline of the ink mixed into the band,
	 * past 3:1 against the band and against the frame's own faint fill, on paper and on the soft ground alike.
	 */
	:where(.map-section__figure) :global(.so-map__frame) {
		border: 1px solid color-mix(in srgb, var(--so-color-text) 56%, var(--so-color-background)) !important;
	}
	:where(.map-section--tone-muted .map-section__figure) :global(.so-map__frame) {
		border-color: color-mix(in srgb, var(--so-color-text) 56%, var(--so-color-surface-alt)) !important;
	}
	/* The address under the plate keeps to a line a reader can take in, from the frame's start; Get directions follows it
	   a clear space on, or wraps under it when there is no room, with a mark that points the way. */
	:where(.map-section__figure) :global(.so-map__links) {
		justify-content: flex-start !important;
		column-gap: var(--so-space-lg) !important;
	}
	@media screen {
		/* The mark stands out of the flow in the room kept after the words, so the line marks the words alone
		   (REVIEW.md D21). */
		:where(.map-section__figure) :global(.so-map__directions) {
			position: relative;
			padding-inline-end: 1.2em;
		}
		:where(.map-section__figure) :global(.so-map__directions::after) {
			content: '\2192' / '';
			position: absolute;
			inset-inline-end: 0;
		}
		:where(.map-section__figure) :global(.so-map__directions:where(:dir(rtl))::after) {
			content: '\2190' / '';
		}
	}
	/* The address is the plate's caption: as wide as the plate (REVIEW.md D4). */
	:where(.map-section__figure) :global(.so-map__address) {
		text-wrap: pretty;
		text-align: start;
	}
	/*
	 * On the ink ground the plate keeps an edge a reader can see: one hairline of the paper colour mixed into the ink,
	 * past 3:1 against the band. The focus ring, in the full paper colour and set inside the edge, stays apart from it.
	 */
	:where(.map-section--tone-inverse .map-section__figure) :global(.so-map__frame) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 44%, var(--so-color-inverse)) !important;
	}

	/*
	 * Held back until a reader asks (REVIEW.md D55): no pin on the drawn plan, but Show map as a button in the theme's
	 * ink at the plate's foot, with the line saying where the map loads from beside it, as a newspaper holds back what
	 * another site would load. The place's name stays in the button for a screen reader; on the page the address under
	 * the plate names it. Printed, the runtime's own rules leave the name alone.
	 */
	:where(.map-section__figure) {
		--map-mark: var(--so-color-text);
		--map-mark-on: var(--so-color-background);
		--map-mark-hover: var(--so-color-brand);
		--map-mark-hover-on: var(--so-color-on-brand);
	}
	:where(.map-section--tone-inverse .map-section__figure) {
		--map-mark: var(--so-color-on-inverse);
		--map-mark-on: var(--so-color-inverse);
		--map-mark-hover: var(--so-color-accent);
		--map-mark-hover-on: var(--so-color-inverse);
	}
	:where(.map-section__figure) :global(.so-map__icon) {
		display: none !important;
	}
	@media screen {
		:where(.map-section__figure) :global(.so-map__show) {
			flex-direction: row !important;
			flex-wrap: wrap !important;
			align-items: center !important;
			align-content: flex-end !important;
			justify-content: flex-start !important;
			/* Wrapped under Show on a phone, the provider's line keeps a small step from the button it explains. */
			gap: var(--so-space-xs) var(--so-space-md) !important;
			padding: var(--so-space-lg) !important;
			text-align: start !important;
		}
		:where(.map-section__figure) :global(.so-map__title) {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		:where(.map-section__figure) :global(.so-map__label) {
		display: inline-flex !important;
			align-items: center;
			min-height: 44px;
			padding-inline: var(--so-space-md);
			border-radius: var(--so-radius-button);
			background-color: var(--map-mark);
			color: var(--map-mark-on) !important;
			font-family: var(--so-text-button-family);
			font-size: var(--so-text-button-size);
			line-height: var(--so-text-button-line-height);
			font-weight: var(--so-text-button-weight) !important;
			letter-spacing: var(--so-text-button-tracking);
			text-transform: var(--so-text-button-transform, none);
		}
		:where(.map-section__figure) :global(.so-map__note) {
			font-size: var(--so-text-small-size) !important;
			line-height: var(--so-text-small-line-height);
			opacity: 1 !important;
			color: var(--map-quiet, var(--so-color-muted));
		}
		:where(.map-section--tone-inverse .map-section__figure) :global(.so-map__note) {
			--map-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		}
	}
	@media (hover: hover) {
		:where(.map-section__figure) :global(.so-map__label:where(button:hover *)) {
			background-color: var(--map-mark-hover);
			color: var(--map-mark-hover-on) !important;
		}
	}
	@media (forced-colors: active) {
		:where(.map-section__figure) :global(.so-map__label) {
			border: 1px solid ButtonText;
		}
	}
	/* Broadsheet has no motion: each ring is there the moment its control takes focus. */
	:where(.map-section__figure) :global(.so-map__show),
	:where(.map-section__figure) :global(.so-map__directions) {
		transition-property: none;
	}
	:where(.map-section__figure) :global(.so-map__show:where(:focus-visible)) {
		outline: 2px solid var(--so-color-focus) !important;
		outline-offset: -4px !important;
	}
	:where(.map-section--tone-inverse .map-section__figure) :global(.so-map__show:where(:focus-visible)) {
		outline-color: var(--so-color-on-inverse) !important;
	}
	/* Get directions reads by its weight and its arrow at rest, and takes its underline only under the pointer. */
	:where(.map-section__figure) :global(.so-map__directions) {
		text-decoration: none !important;
	}
	@media (hover: hover) {
		:where(.map-section__figure) :global(.so-map__directions:where(:hover)) {
			text-decoration: underline !important;
		}
	}
	/* Get directions stands alone under the plate: the theme's ring, drawn just outside its words. */
	:where(.map-section__figure) :global(.so-map__directions:where(:focus-visible)) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 2px;
	}
	:where(.map-section--tone-inverse .map-section__figure) :global(.so-map__directions:where(:focus-visible)) {
		outline-color: var(--so-color-on-inverse);
	}
	@media (forced-colors: active) {
		:where(.map-section__figure) :global(.so-map__show:where(:focus-visible)),
		:where(.map-section__figure) :global(.so-map__directions:where(:focus-visible)) {
			outline-color: Highlight !important;
		}
	}

	/* From desktop, align the introduction with the top of the figure. */
	@media (min-width: 1024px) {
		.map-section__inner:where(:has(> .map-section__head):has(> .map-section__figure)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--map-section-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
	}

	.map-section__map {
		width: 100%;
		min-width: 0;
		--map-limit: 40;
	}
	:where(.map-section__figure) :global(.so-map__frame::before) {
		max-block-size: calc(var(--map-limit) * 1rem);
	}
	:where(.map-section__head) :global(.map-section__details) {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	:where(.map-section__head) :global(.map-section__details:where(:not(:first-child))) {
		margin-block-start: var(--so-space-md);
	}
	.map-section__lead:where(:first-child) {
		margin-block-start: 0;
	}
	.map-section__eyebrow:where(:only-child) {
		margin-block-end: 0;
	}
	/* Long provider names and translated labels still fit in a narrow column. */
	:where(.map-section__figure) :global(.so-map__label),
	:where(.map-section__figure) :global(.so-map__note),
	:where(.map-section__figure) :global(.so-map__title),
	:where(.map-section__figure) :global(.so-map__directions) {
		box-sizing: border-box;
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	:where(.map-section__figure) :global(.so-map__directions:where(:focus-visible)) {
		outline-offset: -2px;
	}
</style>

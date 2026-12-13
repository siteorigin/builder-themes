<script>
	/**
	 * Map section.
	 * The move: a narrow introduction rail hung from a hairline beside the hairline map frame on the site grid
	 * (stacked on a phone), the address and a directions link always under the frame.
	 *
	 * The frame shows a placeholder with a Show map button that names the place and the provider, and loads the
	 * provider's map only when a visitor presses it; the directions link works without it. Settings that name no place
	 * show no map.
	 */
	import { has } from '../runtime/util.js';
	import { readMap } from '../runtime/map.js';
	import MapFrame from '../runtime/MapFrame.svelte';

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
		caption = '',
		variant_layout = 'rail',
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
	const empty = $derived(!readMap({ provider, address, latitude, longitude }));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if hasIntro || !empty || so_editing}
	<section
		class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, `map-section--shape-${mapShape}`, `map-section--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['map-section__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['map-section__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['map-section__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if !empty || so_editing}
				<figure class={['map-section__main', so_o?.media]}>
					<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
					{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['map-section__caption', so_o?.caption]}>{caption}</figcaption>{/if}
				</figure>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.map-section) {
		--map-section-muted: var(--so-color-muted);
	}
	/* The section is the container its rail answers to, measured inside the page's gutters, as every headed band's is. */
	.map-section {
		overflow-wrap: anywhere;
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	/* Each tone paints its ground at no specificity (the base stylesheet reads the tone class to colour links and buttons for it). */
	:where(.map-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-inverse) {
		--map-section-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.map-section__main {
		min-width: 0;
		margin: 0;
	}
	.map-section__main:where(:empty) {
		display: none;
	}
	.map-section__inner {
		--map-section-split: 3;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The rail's words: a kicker over a plain sans heading, under the rail's ink rule, as every headed band's are. */
	.map-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.map-section__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.map-section__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.map-section__lead {
		color: var(--map-section-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* The frame is drawn by the runtime's MapFrame, so it is reached through :global; the runtime's rules weigh two classes, these three. */
	/* design-lint-allow-component selector-weight: the runtime's frame rules weigh two classes (its own and Svelte's scope), so the skin that restyles them weighs three; a placement's styles on a part are important and still win */

	.map-section :global(.so-map__frame) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.map-section :global(.so-map__icon) {
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		border-radius: 0;
		background: transparent;
		color: var(--so-color-brand);
	}
	.map-section :global(.so-map__label) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.map-section :global(.so-map__title) {
		font-family: var(--so-text-h3-family);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-size: var(--so-text-body-size);
	}
	/* The notice sits on the runtime's patterned ground, so it takes the full ink rather than the muted one: muted text
	   crossing the pattern's darker stripes would fall below 4.5:1. */
	.map-section :global(.so-map__note) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 1;
		color: inherit;
	}
	.map-section :global(.so-map__links) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.map-section :global(.so-map__directions) {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	/*
	 * The magazine layout: the introduction in the rail every headed band shares (a quarter of the columns by default), the frame
	 * from the next column line, the seam every band's content starts on.
	 */
	@container (min-width: 56rem) {
		:where(.map-section--layout-rail) .map-section__inner:where(:has(> .map-section__main)) {
			--map-section-columns: max(2, var(--so-grid-columns));
			--map-section-rail: round(max(1, min(var(--map-section-columns) - 1, var(--map-section-columns) * var(--map-section-split) / 12)), 1);
			grid-template-columns: repeat(var(--map-section-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.map-section--layout-rail) .map-section__intro:where(:not(:only-child)) {
			grid-column: 1 / span var(--map-section-rail);
			min-width: 0;
			max-width: none;
			align-self: start;
		}
		:where(.map-section--layout-rail) .map-section__main {
			grid-column: calc(var(--map-section-rail) + 1) / -1;
		}
		:where(.map-section--layout-rail) .map-section__main:where(:only-child) {
			grid-column: 1 / span round(var(--map-section-columns) * 3 / 4, 1);
		}
	}

	:where(.map-section--layout-stack) .map-section__inner {
		max-inline-size: var(--so-container-reading);
	}
	.map-section__caption {
		margin-block-start: var(--so-space-xs);
		max-inline-size: 60ch;
		color: var(--map-section-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	.map-section:where(.map-section--shape-wide) :global(.so-map__frame)::before {
		aspect-ratio: 2;
	}
	.map-section:where(.map-section--shape-square) :global(.so-map__frame)::before {
		aspect-ratio: 1;
	}
</style>

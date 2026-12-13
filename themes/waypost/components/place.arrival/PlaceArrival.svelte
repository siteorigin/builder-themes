<script>
	/**
	 * Arrival and location in text first. A sand panel holds the address and a ruled list of ways to arrive (by road, by
	 * rail, on foot), with a directions link, and beside it a picture with its caption. Without a picture nothing stands
	 * in for one (an empty frame would read as a map that failed to load): the panel spans the band, the address at its
	 * start and the ways to arrive beside it, and the map note follows the panel. A map is never needed to read the
	 * arrival information: the map is the optional Compact map elsewhere on the page.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Finding Alder House',
		headingLevel = 'h2',
		lead = 'The house stands beside the river bridge, with parking in the walled courtyard.',
		address = 'Alder House\nRiver Lane\nThe Valley',
		items,
		directionsLabel = '',
		directionsLink = null,
		mapNote = '',
		image,
		caption = '',
		variant_layout = 'split',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** A way of arriving needs its words; one with a label alone says nothing. */
	const ways = $derived((items ?? []).filter((item) => has(item.text)));
	const showDirections = $derived(has(directionsLink) && has(directionsLabel));
	const hasPanel = $derived(has(address) || ways.length > 0 || showDirections);
	/** The picture, with its caption, only when there is one: no artwork stands in for a missing picture. */
	const showMedia = $derived(has(image));
	const mapSplit = $derived(variant_layout === 'map' && showMedia && hasPanel);
	const pictureSplit = $derived(variant_layout === 'split' && showMedia && hasPanel);
	const hasBody = $derived(hasPanel || showMedia || has(mapNote));
	/** A label longer than a couple of short words would stack into a column of capitals beside its directions: it takes its own line above them. */
	const longLabel = (label) => has(label) && label.trim().length > 20;

	// The canvas also supplies a class for picking an unstyled part.
	const styled = (classes) => typeof classes === 'string' && classes.split(/\s+/).some((c) => c && !c.startsWith('so-part--'));
</script>

{#if hasIntro || hasBody || so_editing}
	<section
		class={['arrival', 'so-section', `arrival--tone-${variant_tone}`, `arrival--layout-${variant_layout}`, !showMedia && 'arrival--no-media', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['arrival__inner', so_o?.container]}>
			{#if hasIntro}
				<div class="arrival__intro-cell">
					<div class={['arrival__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['arrival__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['arrival__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['arrival__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				</div>
			{/if}
			{#if hasBody}
				<div class={['arrival__body', so_o?.body]}>
					{#if hasPanel}
						<div class={['arrival__panel-cell', mapSplit && so_o?.mapPanel, pictureSplit && so_o?.picturePanel]}>
							<div class={['arrival__panel', 'so-surface', so_o?.panel]}>
								{#if has(address)}<address data-so-text={so_text?.('address')} class={['arrival__address', so_o?.address]}>{address}</address>{/if}
								{#if ways.length > 0}
									<div class="arrival__list-cell">
										<dl class={['arrival__list', so_o?.list, variant_layout === 'map' && so_o?.mapList]}>
											{#each items ?? [] as way (way.id)}
												{#if ways.includes(way)}
													<div class={['arrival__item', longLabel(way.label) && 'arrival__item--label-above', so_o?.item, so_oi?.[way.id]?.item]}>
														{#if has(way.label)}<dt data-so-text={so_text?.('items.label', way.id)} class={['arrival__label', so_o?.label]}>{way.label}</dt>{/if}
														<dd class="arrival__definition"><div data-so-text={so_text?.('items.text', way.id)} class={['arrival__text', so_o?.text]}>{way.text}</div></dd>
													</div>
												{/if}
											{/each}
										</dl>
									</div>
								{/if}
								{#if showDirections}
									<SoLink link={directionsLink} appearance="secondary" class={['arrival__directions', so_o?.directions]}>{directionsLabel}</SoLink>
								{/if}
							</div>
						</div>
					{/if}
					{#if showMedia || has(mapNote)}
						<div class={['arrival__aside-cell', mapSplit && so_o?.mapSide, pictureSplit && so_o?.pictureSide]}>
							<div class="arrival__aside">
								{#if showMedia}
									<figure class="arrival__figure">
										<div class="arrival__crop">
											<div class={['arrival__media', styled(so_o?.media) && 'arrival__media--sized', so_o?.media]}>
												<SoImage {image} sizes={variant_layout === 'map' ? '(min-width: 1536px) 768px, (min-width: 768px) 50vw, 100vw' : variant_layout === 'stacked' ? '(min-width: 1280px) 1200px, 100vw' : '(min-width: 1280px) 500px, (min-width: 768px) 45vw, 100vw'} class={['arrival__image', so_o?.image]} />
											</div>
										</div>
										{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['arrival__caption', so_o?.caption]}>{caption}</figcaption>{/if}
									</figure>
								{/if}
								{#if has(mapNote)}<p data-so-text={so_text?.('mapNote')} class={['arrival__map-note', so_o?.mapNote]}>{mapNote}</p>{/if}
							</div>
						</div>
					{/if}
				</div>
			{:else if !hasIntro}
				<!-- In Edit only: a section with nothing in it yet keeps a place to click, so the arrival details can be added. -->
				<p class="arrival__empty">Add a heading, an address or ways to arrive to show this section.</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* In Edit only, a section with nothing in it yet: a quiet place to click. */
	.arrival__empty {
		margin: 0;
		padding: var(--so-space-xl);
		border: 1px dashed color-mix(in srgb, currentColor 26%, transparent);
		color: var(--arrival-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-align: center;
	}
	.arrival {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--arrival-muted: var(--so-color-muted);
		--arrival-accent: var(--so-color-brand);
	}
	.arrival:where(.arrival--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.arrival:where(.arrival--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--arrival-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--arrival-accent: var(--so-color-accent);
	}

	.arrival__inner {
		--arrival-map-width-scale: 100;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.arrival__intro-cell,
	.arrival__panel-cell,
	.arrival__aside-cell,
	.arrival__list-cell,
	.arrival__crop {
		display: contents;
	}
	.arrival__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.arrival__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--arrival-accent);
	}
	.arrival__heading {
		max-width: 18ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.arrival__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--arrival-muted);
	}

	.arrival__body {
		--arrival-split: 7;
		--arrival-map-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		align-items: start;
	}

	/* The sand panel: the practical text, on a ground of its own whatever the section's tone. */
	.arrival__panel {
		min-inline-size: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		padding: var(--so-space-lg);
		background: var(--so-color-sand, var(--so-color-surface-alt));
		color: var(--so-color-text);
		--arrival-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.arrival__address {
		--arrival-address-lift: 100;
		font-style: normal;
		white-space: pre-line;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.arrival__list {
		align-self: stretch;
		margin: 0;
		border-block-start: 1px solid var(--arrival-rule);
	}
	.arrival__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--arrival-rule);
	}
	.arrival__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.arrival__definition {
		min-inline-size: 0;
		margin: 0;
	}
	.arrival__text {
		max-width: 38em;
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* Without a picture the map note belongs to the panel above it, so it sits closer than a picture would. */
	:where(.arrival--no-media) .arrival__body {
		gap: var(--so-space-md);
	}

	.arrival__aside {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.arrival__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.arrival__media {
		position: relative;
		aspect-ratio: 4 / 3;
		background: color-mix(in srgb, currentColor 7%, transparent);
		color: var(--arrival-muted);
	}
	:where(.arrival__media) :global(.arrival__image) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.arrival__caption,
	.arrival__map-note {
		max-width: 38em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--arrival-muted);
	}

	/* Stacked with a picture: the opening's own shape again. The picture runs the width of the content and the panel joins
	   its foot with no gap, the address stepping up over it. The picture's caption is a small solid tab in its top end
	   corner; a map note follows the panel. */
	.arrival:where(.arrival--layout-stacked:not(.arrival--no-media)) {
		--arrival-lift: 2.75rem;
		--arrival-inset: var(--so-space-lg);
	}
	:where(.arrival--layout-stacked:not(.arrival--no-media)) .arrival__body {
		row-gap: 0;
	}
	:where(.arrival--layout-stacked:not(.arrival--no-media)) .arrival__aside {
		display: contents;
	}
	:where(.arrival--layout-stacked:not(.arrival--no-media)) .arrival__figure {
		position: relative;
		order: -1;
	}
	:where(.arrival--layout-stacked:not(.arrival--no-media)) .arrival__caption {
		position: absolute;
		inset-block-start: 0;
		inset-inline-end: 0;
		padding: var(--so-space-2xs) var(--so-space-sm);
		background: var(--so-color-sand, var(--so-color-surface-alt));
		color: var(--so-color-text);
	}
	:where(.arrival--layout-stacked:not(.arrival--no-media)) .arrival__map-note {
		order: 1;
		margin-block-start: var(--so-space-md);
	}
	:where(.arrival--layout-stacked:not(.arrival--no-media)) .arrival__panel {
		position: relative;
		z-index: 1;
	}
	.arrival__address:where(.arrival--layout-stacked:not(.arrival--no-media) *) {
		position: relative;
		margin-block-start: calc(-1 * var(--arrival-lift) * var(--arrival-address-lift) / 100);
	}
	.arrival__address:where(.arrival--layout-stacked:not(.arrival--no-media) *)::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: calc(-1 * var(--arrival-inset)) 0;
		inset-inline: calc(-1 * var(--arrival-inset));
		background: var(--so-color-sand, var(--so-color-surface-alt));
	}

	@media (min-width: 768px) {
		.arrival:where(.arrival--layout-stacked:not(.arrival--no-media)) {
			--arrival-lift: var(--so-space-panel-lift, 4rem);
			--arrival-inset: var(--so-space-xl);
		}
		.arrival__panel {
			padding: var(--so-space-xl);
		}
		.arrival__item {
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
			align-items: baseline;
			column-gap: var(--so-space-lg);
		}
		/* A long label reads as a line of its own over its directions, not a stack of capitals beside them. */
		.arrival__item:where(.arrival__item--label-above) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (min-width: 1024px) {
		:where(.arrival--layout-split) .arrival__body {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--arrival-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
		/* Beside the panel the picture takes the panel's height, so the two read as one block. */
		:where(.arrival--layout-split) .arrival__body {
			align-items: stretch;
		}
		:where(.arrival--layout-split) :is(.arrival__panel-cell, .arrival__aside-cell) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			min-inline-size: 0;
		}
		:where(.arrival--layout-split) .arrival__figure {
			flex: 1 1 auto;
		}
		:where(.arrival--layout-split) .arrival__crop {
			display: grid;
			grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		}
		/* The paired composition stretches the crop shell. A crop with its own shape sizes within it. */
		:where(.arrival--layout-split) .arrival__crop:where(:not(:has(.arrival__media--sized))) {
			flex: 1 1 auto;
			aspect-ratio: 4 / 3;
		}
		:where(.arrival--layout-split) .arrival__media:where(:not(.arrival__media--sized)) {
			aspect-ratio: auto;
			inline-size: 100%;
			min-block-size: 0;
		}
		/* With no picture beside it the panel takes the band, the map note under it. */
		:where(.arrival--layout-split.arrival--no-media) .arrival__body {
			grid-template-columns: minmax(0, 1fr);
		}
		/* Stacked, or with the band to itself: the address sits at the start of the panel and the ways to arrive beside it. */
		:where(.arrival--layout-stacked, .arrival--no-media) .arrival__panel {
			display: grid;
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
			/* The directions button stays under the address, however long the list beside them runs. */
			grid-template-rows: auto 1fr;
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.arrival--layout-stacked, .arrival--no-media) .arrival__address {
			grid-column: 1;
			grid-row: 1;
		}
		/* The list keeps the height of the address and its button beside it, as they share rows. */
		:where(.arrival--layout-stacked, .arrival--no-media) .arrival__list-cell {
			display: flex;
			flex-direction: column;
			align-self: stretch;
			min-inline-size: 0;
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		:where(.arrival--layout-stacked, .arrival--no-media) .arrival__list:where(.arrival__list-cell > *) {
			flex: 1 0 auto;
		}
		:where(.arrival--layout-stacked, .arrival--no-media) :global(.arrival__directions) {
			grid-column: 1;
			grid-row: 2;
		}
		:where(.arrival--layout-stacked) .arrival__media {
			aspect-ratio: 21 / 9;
		}
	}

	/* Map: a tall sheet (4:5, so a map drawn to that shape is never cropped) to the edge of the window and the directions
	   beside it on one ground. On a phone the heading, then the map across the window, then the address and the ways to arrive. */
	.arrival:where(.arrival--layout-map) {
		padding: 0;
	}
	.arrival:where(.arrival--layout-map.arrival--tone-default) {
		background: var(--so-color-sand, var(--so-color-surface-alt));
		--arrival-muted: color-mix(in srgb, var(--so-color-text) 84%, var(--so-color-sand, var(--so-color-surface-alt)));
	}
	.arrival__inner:where(.arrival--layout-map *) {
		gap: 0;
		max-width: none;
	}
	.arrival__intro:where(.arrival--layout-map *) {
		padding: var(--so-space-xl) var(--so-container-gutter) var(--so-space-lg);
	}
	.arrival__heading:where(.arrival--layout-map *) {
		max-width: 12em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	.arrival__body:where(.arrival--layout-map *) {
		gap: 0;
	}
	.arrival__aside:where(.arrival--layout-map *) {
		order: -1;
		gap: 0;
	}
	.arrival__media:where(.arrival--layout-map *) {
		aspect-ratio: 4 / 5;
	}
	:is(.arrival__caption, .arrival__map-note):where(.arrival--layout-map *) {
		padding: var(--so-space-2xs) var(--so-container-gutter);
	}
	.arrival__panel:where(.arrival--layout-map *) {
		padding: var(--so-space-lg) var(--so-container-gutter) var(--so-space-2xl);
	}
	.arrival__address:where(.arrival--layout-map *) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.arrival__list:where(.arrival--layout-map *) {
		display: grid;
		gap: var(--so-space-md);
		border-block-start: 0;
	}
	.arrival__item:where(.arrival--layout-map *) {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		padding-block: 0;
		border-block-end: 0;
	}
	.arrival__label:where(.arrival--layout-map *) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: 0;
		text-transform: none;
	}
	@media (min-width: 768px) and (max-width: 1199px) {
		/* Between the two, the map stands beside the address and the ways to arrive, under the heading. */
		.arrival__body:where(.arrival--layout-map:not(.arrival--no-media) *):where(:nth-child(n)) {
			display: grid;
			grid-template-columns: minmax(0, calc(100% * (12 - var(--arrival-map-split)) / 12)) minmax(0, 1fr);
			align-items: start;
		}
		.arrival__panel-cell:where(.arrival--layout-map:not(.arrival--no-media) *) {
			display: block;
			min-inline-size: 0;
		}
		.arrival__aside-cell:where(.arrival--layout-map:not(.arrival--no-media) *) {
			display: block;
			min-inline-size: 0;
			order: -1;
		}
		.arrival__panel:where(.arrival--layout-map *) {
			padding-block-start: 0;
		}
	}
	@media (min-width: 1200px) {
		/* The intro and the panel share the second half; the map stands beside them both. */
		.arrival__inner:where(.arrival--layout-map:not(.arrival--no-media) *) {
			display: grid;
			grid-template-columns: minmax(0, calc(min(50%, 48rem) * var(--arrival-map-width-scale) / 100)) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
		}
		.arrival__body:where(.arrival--layout-map:not(.arrival--no-media) *) {
			display: contents;
		}
		.arrival__aside:where(.arrival--layout-map *) {
			grid-column: 1;
			grid-row: 1 / span 2;
		}
		.arrival__figure:where(.arrival--layout-map *) {
			flex: 1;
			gap: 0;
		}
		.arrival__crop:where(.arrival--layout-map *) {
			display: grid;
			grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		}
		.arrival__crop:where(.arrival--layout-map *):where(:not(:has(.arrival__media--sized))) {
			flex: 1 0 auto;
			aspect-ratio: 4 / 5;
		}
		.arrival__media:where(.arrival--layout-map *):where(:not(.arrival__media--sized)) {
			aspect-ratio: auto;
			inline-size: 100%;
			min-block-size: 0;
		}
		.arrival__intro-cell:where(.arrival--layout-map *) {
			display: block;
			min-inline-size: 0;
			grid-column: 2;
		}
		.arrival__intro:where(.arrival--layout-map *) {
			max-width: calc(var(--so-container-content) / 2 + var(--so-container-gutter));
			padding-block: var(--so-space-2xl) var(--so-space-xl);
			padding-inline: var(--so-space-2xl) var(--so-container-gutter);
		}
		.arrival__panel:where(.arrival--layout-map *):where(:nth-child(n)) {
			display: flex;
			grid-column: 2;
			max-width: calc(var(--so-container-content) / 2 + var(--so-container-gutter));
			padding-block: 0 var(--so-space-2xl);
			padding-inline: var(--so-space-2xl) var(--so-container-gutter);
		}
		.arrival__list-cell:where(.arrival--layout-map *) {
			display: contents;
		}
		/* With no picture the heading stands where it would be, and the directions beside it. */
		.arrival__inner:where(.arrival--layout-map.arrival--no-media *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-items: start;
			max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		}
		.arrival__intro-cell:where(.arrival--layout-map.arrival--no-media *) {
			grid-column: 1;
		}
		.arrival__intro:where(.arrival--layout-map.arrival--no-media *) {
			padding-inline: var(--so-container-gutter);
		}
		.arrival__body:where(.arrival--layout-map.arrival--no-media *):where(:nth-child(n)) {
			display: block;
			grid-column: 2;
		}
		.arrival__panel:where(.arrival--layout-map.arrival--no-media *):where(:nth-child(n)) {
			padding-block-start: var(--so-space-2xl);
		}
	}
</style>

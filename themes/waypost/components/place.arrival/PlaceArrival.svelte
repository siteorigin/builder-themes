<script>
	/**
	 * The written directions stand on their own. Split pairs the panel with a photograph,
	 * Stacked steps the address up over its foot, and Map brings a drawing out to the edge.
	 * Keep a drawing whole, including on a narrow screen and beside long directions.
	 */
	import SoAction from '../runtime/Action.svelte';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'How to find us',
		headingLevel = 'h2',
		lead = 'The house stands beside the river bridge, with parking in the walled courtyard.',
		address = 'The Gatehouse\nRiver Lane\nThe Valley',
		items,
		directionsLabel = '',
		directionsLink = null,
		mapNote = '',
		image,
		caption = '',
		variant_layout = 'split',
		variant_tone = 'default',
		showWhole = variant_layout === 'map',
		enlarge = variant_layout === 'map',
		matchHeight = true,
		so_eager = false,
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** A way of arriving needs its words; one with a label alone says nothing. */
	const ways = $derived((items ?? []).filter((item) => has(item.text)));
	const showDirections = $derived(has(directionsLabel) && (has(directionsLink) || so_editing));
	const contact = $derived(has(address) || showDirections);
	const hasPanel = $derived(contact || ways.length > 0);
	/** The picture, with its caption, only when there is one: no artwork stands in for a missing picture. */
	const showMedia = $derived(has(image));
	const mapSplit = $derived(variant_layout === 'map' && showMedia && (hasPanel || hasIntro));
	const pictureSplit = $derived(variant_layout === 'split' && showMedia && hasPanel);
	const hasBody = $derived(hasPanel || showMedia || has(mapNote));
	/** A label longer than a couple of short words would stack into a column of capitals beside its directions: it takes its own line above them. */
	const longLabel = (label) => has(label) && label.trim().length > 20;

	const raised = $derived(variant_layout === 'stacked' && showMedia && !showWhole);
	const shortCaption = $derived(raised && !enlarge && has(caption) && caption.trim().length <= 45);
	const stretch = $derived(pictureSplit && matchHeight && !showWhole);
</script>

{#if hasIntro || hasBody || so_editing}
	<section
		class={[
			'arrival', 'so-section', `arrival--tone-${variant_tone}`, `arrival--layout-${variant_layout}`,
			mapSplit && 'arrival--sheet', pictureSplit && 'arrival--pair', raised && 'arrival--raised',
			stretch && 'arrival--stretch', showWhole && 'arrival--whole', !showMedia && 'arrival--no-media',
			hasIntro && 'arrival--intro', so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['arrival__inner', so_o?.container]}>
			<div class={['arrival__body', so_o?.body]}>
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
				{#if hasPanel}
					<div class={['arrival__panel-cell', mapSplit && so_o?.mapPanel, pictureSplit && so_o?.picturePanel]}>
						<div class={['arrival__panel', variant_layout !== 'map' && 'so-surface', contact && ways.length > 0 && 'arrival__panel--both', so_o?.panel]}>
							{#if contact}
								<div class="arrival__where">
									{#if has(address)}<address data-so-text={so_text?.('address')} class={['arrival__address', so_o?.address]}>{address}</address>{/if}
									{#if showDirections}
										<SoLink data-so-text={so_text?.('directionsLabel')} link={directionsLink} appearance="secondary" class={['arrival__directions', so_o?.directions]}>{directionsLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if ways.length > 0}
								<ul class={['arrival__list', so_o?.list, variant_layout === 'map' && so_o?.mapList]} role="list">
									{#each items ?? [] as way (way.id)}
										{#if ways.includes(way)}
											<li class={['arrival__item', (!has(way.label) || longLabel(way.label)) && 'arrival__item--above', so_o?.item, so_oi?.[way.id]?.item]}>
												{#if has(way.label)}<p data-so-text={so_text?.('items.label', way.id)} class={['arrival__label', so_o?.label, so_oi?.[way.id]?.label]}>{way.label}</p>{/if}
												<div class="arrival__definition">
													<p data-so-text={so_text?.('items.text', way.id)} class={['arrival__text', so_o?.text, so_oi?.[way.id]?.text]}>{way.text}</p>
													{#if has(way.linkLabel) && (has(way.link) || so_editing)}
														<SoLink link={way.link} appearance="text" data-so-text={so_text?.('items.linkLabel', way.id)} class={['arrival__link', so_o?.link, so_oi?.[way.id]?.link]}>{way.linkLabel}</SoLink>
													{/if}
												</div>
											</li>
										{/if}
									{/each}
								</ul>
							{/if}
						</div>
					</div>
				{/if}
				{#if showMedia || has(mapNote)}
					<div class={['arrival__aside', mapSplit && so_o?.mapSide, pictureSplit && so_o?.pictureSide]}>
						{#if showMedia}
							<figure class="arrival__figure">
								<div class={['arrival__media', so_o?.media]}>
									<SoAction mode={enlarge ? 'image' : 'none'} {image} group={[uid, 'arrival']}>
										<div class="arrival__crop">
											<SoImage {image} eager={so_eager} sizes={variant_layout === 'stacked' || !hasPanel ? '(min-width: 1280px) 1200px, 100vw' : '(min-width: 1536px) 800px, (min-width: 768px) 56vw, 100vw'} class={['arrival__image', so_o?.image]} />
										</div>
									</SoAction>
								</div>
								{#if has(caption)}
									<figcaption data-so-text={so_text?.('caption')} class={['arrival__caption', shortCaption && 'arrival__caption--tab', so_o?.caption]}>{caption}</figcaption>
								{/if}
							</figure>
						{/if}
						{#if has(mapNote)}<p data-so-text={so_text?.('mapNote')} class={['arrival__map-note', so_o?.mapNote]}>{mapNote}</p>{/if}
					</div>
				{/if}
				{#if !hasBody && !hasIntro}
					<p class="arrival__empty">Add a heading, an address or ways to arrive to show this section.</p>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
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
		container: arrival / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.arrival__intro-cell {
		min-inline-size: 0;
		grid-column: 1 / -1;
		order: -2;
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
		row-gap: var(--so-space-xl);
		align-items: start;
	}

	/* The sand panel: the practical text, on a ground of its own whatever the section's tone. */
	.arrival__panel-cell {
		min-inline-size: 0;
	}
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
	.arrival__where {
		min-inline-size: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		background: inherit;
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
		container: ways / inline-size;
		min-inline-size: 0;
		list-style: none;
		margin: 0;
		padding: 0;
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
		white-space: pre-line;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	:where(.arrival__definition) :global(.arrival__link) {
		min-height: 44px;
	}
	@container ways (min-width: 26rem) {
		.arrival__item:where(:not(.arrival__item--above)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
			align-items: baseline;
			column-gap: var(--so-space-lg);
		}
	}
	:where(.arrival--no-media) .arrival__body {
		row-gap: var(--so-space-md);
	}

	.arrival__aside,
	.arrival__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		margin: 0;
	}
	.arrival__media {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		width: 100%;
		aspect-ratio: 4 / 3;
		min-width: 0;
	}
	.arrival__crop {
		height: 100%;
		overflow: clip;
	}
	:where(.arrival__crop) :global(.arrival__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:where(.arrival--whole) .arrival__media {
		aspect-ratio: auto;
	}
	:where(.arrival--whole) :global(.arrival__image) {
		object-fit: contain;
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

	/* Set the address into the foot of a photograph. Maps and long captions keep clear of the overlap. */
	:where(.arrival--layout-stacked) .arrival__aside {
		display: contents;
	}
	:where(.arrival--layout-stacked) .arrival__figure {
		order: -1;
	}
	:where(.arrival--layout-stacked) .arrival__caption {
		order: -1;
	}
	:where(.arrival--layout-stacked) .arrival__map-note {
		order: 1;
	}
	:where(.arrival--raised) .arrival__body {
		--arrival-lift: 2.75rem;
		--arrival-inset: var(--so-space-lg);
		row-gap: 0;
	}
	:where(.arrival--raised) .arrival__intro-cell {
		margin-block-end: var(--so-space-xl);
	}
	:where(.arrival--raised) .arrival__map-note {
		margin-block-start: var(--so-space-md);
	}
	:where(.arrival--raised) .arrival__figure:where(:has(.arrival__caption--tab)) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.arrival--raised) .arrival__media {
		grid-area: 1 / 1;
	}
	.arrival__caption--tab {
		grid-area: 1 / 1;
		z-index: 1;
		justify-self: end;
		align-self: start;
		max-width: 100%;
		padding: var(--so-space-xs) var(--so-space-md);
		margin-block-end: calc(var(--arrival-lift) * 1.25);
		background: var(--so-color-sand, var(--so-color-surface-alt));
		color: var(--so-color-text);
	}
	:where(.arrival--raised) .arrival__panel {
		isolation: isolate;
	}
	:where(.arrival--raised) .arrival__address {
		position: relative;
		background: inherit;
		margin-block-start: calc(-1 * var(--arrival-lift) * var(--arrival-address-lift) / 100);
	}
	:where(.arrival--raised) .arrival__address::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: calc(-1 * var(--arrival-inset)) 0;
		inset-inline: calc(-1 * var(--arrival-inset));
		background: inherit;
	}

	@container arrival (min-width: 44rem) {
		:where(.arrival--raised) .arrival__body {
			--arrival-lift: var(--so-space-panel-lift, 4rem);
			--arrival-inset: var(--so-space-xl);
		}
		:where(.arrival--raised) .arrival__media {
			aspect-ratio: 21 / 9;
		}
		.arrival__panel {
			padding: var(--so-space-xl);
		}
	}
	@container arrival (min-width: 58rem) {
		:where(.arrival--pair) .arrival__body {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--arrival-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: stretch;
		}
		:where(.arrival--pair) .arrival__panel {
			height: 100%;
		}
		:where(.arrival--stretch) .arrival__figure,
		:where(.arrival--stretch) .arrival__media {
			flex: 1 1 auto;
		}
		/* When the panel has the width to itself the ways to arrive run beside the address. */
		:where(.arrival--layout-stacked, .arrival--layout-split.arrival--no-media) .arrival__panel:where(.arrival__panel--both) {
			display: grid;
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
	}

	/* One grid for both columns of a map at every width. The same divider moves on tablet and desktop. */
	.arrival:where(.arrival--layout-map) {
		padding: 0;
	}
	.arrival:where(.arrival--layout-map.arrival--tone-default) {
		background: var(--so-color-sand, var(--so-color-surface-alt));
		--arrival-muted: color-mix(in srgb, var(--so-color-text) 84%, var(--so-color-sand, var(--so-color-surface-alt)));
	}
	:where(.arrival--layout-map) .arrival__inner {
		max-width: 96rem;
	}
	:where(.arrival--layout-map) .arrival__body {
		gap: 0;
	}
	:where(.arrival--layout-map) .arrival__intro {
		padding: var(--so-space-xl) var(--so-container-gutter) var(--so-space-lg);
	}
	:where(.arrival--layout-map) .arrival__heading {
		max-width: 12em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	:where(.arrival--sheet) .arrival__aside {
		order: -1;
	}
	:where(.arrival--layout-map:not(.arrival--whole)) .arrival__media {
		aspect-ratio: 4 / 5;
	}
	:where(.arrival--layout-map) .arrival__caption,
	:where(.arrival--layout-map) .arrival__map-note {
		padding: var(--so-space-xs) var(--so-container-gutter);
	}
	:where(.arrival--layout-map) .arrival__panel {
		background: transparent;
		color: inherit;
		padding: var(--so-space-lg) var(--so-container-gutter) var(--so-space-2xl);
	}
	:where(.arrival--layout-map) .arrival__address {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.arrival--layout-map) .arrival__list {
		display: grid;
		gap: var(--so-space-md);
		border-block-start: 0;
	}
	:where(.arrival--layout-map) .arrival__item {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		padding-block: 0;
		border-block-end: 0;
	}
	:where(.arrival--layout-map) .arrival__label {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: 0;
		text-transform: none;
	}
	@container arrival (min-width: 48rem) {
		:where(.arrival--sheet) .arrival__body {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc(100% * var(--arrival-map-split) / 12));
		}
		:where(.arrival--sheet) .arrival__panel-cell {
			grid-column: 2;
		}
		:where(.arrival--sheet) .arrival__aside {
			grid-column: 1;
		}
		:where(.arrival--sheet.arrival--intro) .arrival__panel {
			padding-block-start: 0;
		}
	}
	@container arrival (min-width: 75rem) {
		:where(.arrival--sheet) .arrival__body {
			grid-template-rows: auto 1fr;
		}
		:where(.arrival--sheet) .arrival__aside {
			grid-row: 1 / span 2;
		}
		:where(.arrival--sheet) .arrival__intro-cell {
			grid-column: 2;
		}
		:where(.arrival--sheet) .arrival__intro {
			padding-block: var(--so-space-2xl) var(--so-space-xl);
			padding-inline: var(--so-space-2xl) var(--so-container-gutter);
		}
		:where(.arrival--sheet) .arrival__panel {
			padding-inline: var(--so-space-2xl) var(--so-container-gutter);
		}
		:where(.arrival--layout-map.arrival--no-media.arrival--intro) .arrival__body:where(:has(.arrival__panel)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.arrival--layout-map.arrival--no-media) .arrival__intro-cell {
			grid-column: 1;
		}
		:where(.arrival--layout-map.arrival--no-media) .arrival__panel {
			padding-block-start: var(--so-space-xl);
		}
		:where(.arrival--layout-map.arrival--no-media.arrival--intro) .arrival__aside {
			grid-column: -2;
		}
	}
</style>

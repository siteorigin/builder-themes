<script>
	/**
	 * Arrival and location in text first. A sand panel holds the address and a ruled list of ways to arrive (by road, by
	 * rail, on foot), with a directions link; beside it sits a picture, or Waypost's contour artwork without one. A map
	 * is never needed to read the arrival information: the map is the optional Compact map elsewhere on the page.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Finding Alder House',
		headingLevel = 'h2',
		lead = 'The house stands beside the river bridge, with parking in the walled courtyard.',
		address = 'Alder House\nRiver Lane\nAldermoor\nAX1 4RV',
		items,
		directionsLabel = '',
		directionsLink = null,
		mapNote = '',
		image,
		caption = '',
		variant_layout = 'split',
		variant_tone = 'default',
		so_text,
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
	const showMedia = $derived(has(image) || variant_layout === 'split');
</script>

{#snippet contour()}
	<svg class="arrival__contour" viewBox="0 0 300 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
		<path d="M150 30C204 24 252 62 250 112C248 168 198 196 142 192C86 188 52 150 56 106C60 62 100 34 150 30Z" />
		<path d="M150 52C190 48 224 76 222 112C220 150 186 170 146 168C106 166 80 140 84 108C88 78 112 56 150 52Z" />
		<path d="M150 74C176 72 196 90 194 112C192 134 172 146 148 144C124 142 110 128 112 110C114 92 128 76 150 74Z" />
		<path d="M150 96C162 95 172 102 171 112C170 122 161 128 150 127C139 126 133 119 134 111C135 103 141 97 150 96Z" />
		<path d="M-10 190C40 168 90 196 150 182S250 200 310 176" />
		<path d="M-10 212C50 192 100 216 160 204S260 220 310 198" />
		<path d="M-10 44C40 58 80 30 130 40S230 24 310 52" />
		<path d="M-10 22C30 30 70 12 110 18" />
	</svg>
{/snippet}

<section
	class={['arrival', 'so-section', `arrival--tone-${variant_tone}`, `arrival--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="arrival__inner">
		{#if hasIntro}
			<div class={['arrival__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['arrival__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['arrival__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['arrival__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if hasPanel || showMedia || has(mapNote)}
			<div class="arrival__body">
				{#if hasPanel}
					<div class={['arrival__panel', 'so-surface', so_o?.panel]}>
						{#if has(address)}<address data-so-text={so_text?.('address')} class={['arrival__address', so_o?.address]}>{address}</address>{/if}
						{#if ways.length > 0}
							<dl class={['arrival__list', so_o?.list]}>
								{#each ways as way (way.id)}
									<div class={['arrival__item', so_o?.item, so_oi?.[way.id]?.item]}>
										{#if has(way.label)}<dt data-so-text={so_text?.('items.label', way.id)} class={['arrival__label', so_o?.label]}>{way.label}</dt>{/if}
										<dd data-so-text={so_text?.('items.text', way.id)} class={['arrival__text', so_o?.text]}>{way.text}</dd>
									</div>
								{/each}
							</dl>
						{/if}
						{#if showDirections}
							<SoLink link={directionsLink} appearance="secondary" class={['arrival__directions', so_o?.directions]}>{directionsLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if showMedia || has(mapNote)}
					<div class="arrival__aside">
						{#if showMedia}
							<figure class="arrival__figure">
								<div class={['arrival__media', so_o?.media]}>
									{#if has(image)}
										<SoImage {image} sizes="(min-width: 1280px) 500px, (min-width: 768px) 45vw, 100vw" class={['arrival__image', so_o?.image]} />
									{:else}
										{@render contour()}
									{/if}
								</div>
								{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['arrival__caption', so_o?.caption]}>{caption}</figcaption>{/if}
							</figure>
						{/if}
						{#if has(mapNote)}<p data-so-text={so_text?.('mapNote')} class={['arrival__map-note', so_o?.mapNote]}>{mapNote}</p>{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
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
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		align-items: start;
	}

	/* The sand panel: the practical text, on a ground of its own whatever the section's tone. */
	.arrival__panel {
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
	.arrival__text {
		max-width: 38em;
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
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
	.arrival__contour {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: none;
		stroke: currentColor;
		stroke-width: 1;
		opacity: 0.45;
	}
	.arrival__contour :global(path) {
		vector-effect: non-scaling-stroke;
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

	@media (min-width: 768px) {
		.arrival__panel {
			padding: var(--so-space-xl);
		}
		.arrival__item {
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
			align-items: baseline;
			column-gap: var(--so-space-lg);
		}
	}
	@media (min-width: 1024px) {
		:where(.arrival--layout-split) .arrival__body {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-2xl);
		}
		/* Beside the panel the picture takes the panel's height, so the two read as one block. */
		:where(.arrival--layout-split) .arrival__body {
			align-items: stretch;
		}
		:where(.arrival--layout-split) .arrival__figure,
		:where(.arrival--layout-split) .arrival__media {
			flex: 1 1 auto;
		}
		/* Stacked: the address sits at the start of the panel and the ways to arrive beside it. */
		:where(.arrival--layout-stacked) .arrival__panel {
			display: grid;
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.arrival--layout-stacked) .arrival__address {
			grid-column: 1;
			grid-row: 1;
		}
		:where(.arrival--layout-stacked) .arrival__list {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		:where(.arrival--layout-stacked) :global(.arrival__directions) {
			grid-column: 1;
			grid-row: 2;
		}
		:where(.arrival--layout-stacked) .arrival__media {
			aspect-ratio: 21 / 9;
		}
	}
</style>

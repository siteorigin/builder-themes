<script>
	/**
	 * Find us: the heading group in a start rail under an ink rule, the map in the wide column beside it with its
	 * address and a link to directions beneath; stacked on phones and tablets.
	 *
	 * The site's runtime map frame shows a placeholder with a Show map button that names the place and the provider,
	 * and loads the provider's map only when a visitor presses it; the directions link works without it. Settings that
	 * name no place show no map.
	 */
	import { has } from '../runtime/util.js';
	import MapFrame from '../runtime/MapFrame.svelte';

	let {
		eyebrow = '',
		heading = 'Find us',
		headingLevel = 'h2',
		lead = "We are on the first floor, two minutes' walk from the station, with parking behind the building. If stairs are difficult, we will come to you.",
		provider = 'openstreetmap',
		address = '',
		latitude = '',
		longitude = '',
		title = '',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, so_o?.root, className]}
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
		<div class={['map-section__main', so_o?.media]}>
			<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
		</div>
	</div>
</section>

<style>
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.map-section) {
		--map-section-rule: var(--so-color-border);
		--map-section-edge: var(--so-color-text);
		--map-section-mark: var(--so-color-brand);
		--map-section-soft: var(--so-color-muted);
	}
	.map-section {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.map-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-inverse) {
		--map-section-rule: color-mix(in srgb, currentColor 20%, transparent);
		--map-section-edge: currentColor;
		--map-section-mark: var(--so-color-accent);
		--map-section-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.map-section__main {
		min-width: 0;
	}
	.map-section__main:where(:empty) {
		display: none;
	}
	.map-section__inner {
		--map-section-split: 4;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.map-section__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
		margin-block-end: var(--so-space-2xl);
	}
	.map-section__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--map-section-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.map-section__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.map-section__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	:where(.map-section__inner) :global(.map-section__map) {
		width: 100%;
	}

	/* From desktop up, the intro hangs in a start rail under an ink rule, the frame in the wide column beside it. */
	@media (min-width: 1024px) {
		.map-section__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--map-section-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.map-section__intro {
			min-width: 0;
			max-width: none;
			margin-block-end: 0;
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid var(--map-section-edge);
		}
		.map-section__main {
			grid-column: 2;
		}
		.map-section__main:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>

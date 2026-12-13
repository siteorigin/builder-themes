<script>
	/**
	 * The strong move: the ruled location. The intro sits in a start rail and the map hangs from one strong rule in the
	 * wide column: a street plan in the page's own colours until a visitor presses Show map, with the address and the
	 * Get directions link beneath it, which work without the map. The frame keeps the runtime's hairline and the theme's
	 * radius.
	 */
	import { has } from '../runtime/util.js';
	import MapFrame from '../runtime/MapFrame.svelte';

	let {
		eyebrow = 'Visit us',
		heading = 'Find us',
		headingLevel = 'h2',
		lead = '',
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
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, !hasIntro && 'map-section--bare', so_o?.root, className]}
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
	/* Each tone paints its ground from the core tokens, at no specificity. */
	:where(.map-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.map-section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.map-section__inner {
		--map-section-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.map-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.map-section__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.map-section--tone-inverse) .map-section__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.map-section__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.map-section__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__lead {
		color: inherit;
	}

	/* The media hangs from one strong rule. */
	.map-section__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}

	/* From desktop the intro is a rail (four of twelve columns) beside the media. */
	@media (min-width: 1024px) {
		.map-section__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--map-section-split) / 12)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.map-section--bare) .map-section__inner {
			display: flex;
		}
		.map-section__heading {
			max-width: none;
		}
		.map-section__main {
			grid-column: 2;
		}
	}

	/* Let the streets show through the button without drawing a dark stripe across the label on Signal. */
	/* design-lint-allow selector-weight: the runtime draws a transparent button with scoped styles. */
	.map-section--tone-inverse :global(.so-map__show) {
		background-color: color-mix(in srgb, var(--so-color-inverse) 56%, transparent);
	}
	/* design-lint-allow selector-weight: outweigh the runtime map’s scoped opacity over the street pattern. */
	.map-section :global(.so-map__note) {
		opacity: 1;
	}
</style>

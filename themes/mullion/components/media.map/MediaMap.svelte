<script>
	/**
	 * Map, plain: an eyebrow, a heading and supporting copy, then one place on an OpenStreetMap or Google Maps map in the
	 * site's runtime map frame, with its address and a link to directions. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
	 *
	 * The frame shows a placeholder with a Show map button that names the place and the provider, and loads the
	 * provider's map only when a visitor presses it; the directions link works without it. Settings that name no place
	 * show no map.
	 */
	import { has } from '../runtime/util.js';
	import MapFrame from '../runtime/MapFrame.svelte';

	let {
		eyebrow = '',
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
	const split = $derived((has(eyebrow) || has(heading)) && has(lead));
</script>

<section
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['map-section__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['map-section__intro', split && 'map-section__intro--split', has(eyebrow) && 'map-section__intro--eyebrow', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['map-section__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
	</div>
</section>

<style>
	/* Each tone paints its own ground from the core tokens, at no specificity. */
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
		min-width: 0;
		max-width: 100%;
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.map-section__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro hangs from a hairline: the title in the first columns, the lead in the second half of the row. */
	.map-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.map-section--tone-inverse) .map-section__intro {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.map-section__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-muted);
	}
	.map-section__heading {
		max-width: 22ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.map-section__lead {
		max-width: 56ch;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__eyebrow,
	:where(.map-section--tone-inverse) .map-section__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* The frame is the runtime's own (the player, the map, the embed): here only how wide it runs. */
	:where(.map-section__inner) :global(.map-section__map) {
		max-width: 100%;
	}

	@media (min-width: 1024px) {
		.map-section__intro {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
			align-items: start;
		}
		.map-section__eyebrow,
		.map-section__heading {
			grid-column: 1 / span 5;
		}
		.map-section__lead {
			grid-column: 1 / span 6;
		}
		:where(.map-section__intro--split) .map-section__lead {
			grid-column: 7 / -1;
			grid-row: 1;
			align-self: end;
		}
		:where(.map-section__intro--eyebrow) .map-section__lead {
			grid-row: 1 / span 2;
		}
		/* From desktop the frame runs across nine of the twelve columns, the rest left as margin. */
		:where(.map-section__inner) :global(.map-section__map) {
			max-width: calc((100% - 11 * var(--so-grid-gutter)) * 9 / 12 + 8 * var(--so-grid-gutter));
		}
	}
</style>

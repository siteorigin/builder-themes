<script>
	/** One place, its address and directions. The runtime frame waits for a visitor before loading the map. */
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
		variant_align = 'start',
		slot_details = undefined,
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
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, `map-section--align-${variant_align}`, so_o?.root, className]}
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
		<div class={['map-section__mount', so_o?.mount]}>
			<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
			{#if slot_details}{@render slot_details()}{/if}
		</div>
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
		container-type: inline-size;
		min-width: 0;
		max-width: 100%;
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.map-section__inner {
		--frame-columns: 9;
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
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	.map-section__heading {
		max-width: 22ch;
		text-wrap: balance;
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

	/* The frame, and the material below it, share a measure. */
	.map-section__mount {
		display: flex;
		flex-direction: column;
		align-self: start;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
	}
	:where(.map-section--align-center) .map-section__mount {
		align-self: center;
	}
	:where(.map-section--align-end) .map-section__mount {
		align-self: end;
	}
	:where(.map-section__mount) :global(.map-section__map) {
		max-width: 100%;
	}
	.map-section__mount:where(:not(:has(> :global(*)))),
	.map-section:where(:not(:has(.map-section__intro, .map-section__mount > :global(*)))) {
		display: none;
	}

	@container (min-width: 58rem) {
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
		.map-section__mount {
			width: calc((100% + var(--so-grid-gutter)) * var(--frame-columns) / 12 - var(--so-grid-gutter));
		}
	}
</style>

<script>
	/**
	 * Stats: an evidence panel. A few figures set small and tabular in one ruled panel, each cell a figure over its
	 * label and a line of context, with a note on where the figures come from beneath. The heading sits above the panel
	 * or, in the split layout, in the start rail beside it. Nothing here is a hero number: an empty list draws no panel.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'In practice',
		heading = 'How an engagement runs',
		headingLevel = 'h2',
		lead = '',
		items,
		note = 'Terms for new engagements. Each is confirmed in the written scope before work begins.',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Columns across the panel: as many as there are figures, up to the layout's most. A phone sets them as label and value rows. */
	const across = $derived(Math.max(1, Math.min(items?.length ?? 0, variant_layout === 'three-columns' ? 3 : variant_layout === 'split' ? 2 : 4)));
	const acrossTablet = $derived(Math.min(across, variant_layout === 'three-columns' ? 3 : 2));
</script>

<section
	class={['stats', 'so-section', `stats--tone-${variant_tone}`, `stats--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['stats__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['stats__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="stats__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['stats__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['stats__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items) || has(note)}
			<div class={['stats__body', so_o?.body]}>
				{#if has(items)}
					<dl class={['stats__grid', so_o?.grid]} style:--stats-cols={across} style:--stats-cols-md={acrossTablet}>
						{#each items as item (item.id)}
							<div class={['stats__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
								<dt data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
								<dd class="stats__value-row">
									<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
									{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class="stats__unit">{item.unit}</span>{/if}
								</dd>
								{#if has(item.context)}<dd data-so-text={so_text?.('items.context', item.id)} class="stats__context">{item.context}</dd>{/if}
							</div>
						{/each}
					</dl>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['stats__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone option paints its ground, from the core tokens and at no specificity, so a placement's own colours win. */
	:where(.stats--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.stats--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.stats--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.stats {
		--stats-quiet: var(--so-color-muted);
		--stats-hairline: color-mix(in srgb, currentColor 16%, transparent);
		--stats-panel: var(--so-color-surface);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.stats:where(.stats--tone-inverse) {
		--stats-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--stats-hairline: color-mix(in srgb, currentColor 24%, transparent);
		--stats-panel: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
	}

	/* The Container part. Its split is how many of twelve columns the heading rail takes beside the panel in the split
	   layout, from desktop up. */
	.stats__inner {
		--stats-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* On a phone the content starts a step closer to its heading, as the theme's other lists do; the full step from a tablet. */
	@media (min-width: 768px) {
		.stats__inner {
			row-gap: var(--so-space-2xl);
		}
	}
	.stats__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.stats__eyebrow {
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
	/* The gold mark: a small square before the eyebrow, decoration only. */
	.stats__eyebrow::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 7px) / 2);
		background: var(--so-color-accent);
	}
	:where(.stats--tone-inverse) .stats__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}
	.stats__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.stats__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--stats-quiet);
	}

	.stats__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}

	/* The panel: one ruled box whose cells are divided by hairlines drawn by each cell's own corner, so a short last row
	   leaves no empty ruled cells behind it. */
	.stats__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: hidden;
		border: 1px solid var(--stats-hairline);
		border-radius: var(--so-radius-md);
		background: var(--stats-panel);
		font-variant-numeric: tabular-nums;
	}
	/* A single figure is a callout, not a panel stretched across the page: it keeps a card's width. */
	.stats__grid:where(:has(> :only-child)) {
		max-width: 24rem;
	}
	.stats__figure {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas: 'label value' 'context context';
		align-items: baseline;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
		min-width: 0;
		padding: var(--so-space-md) var(--so-space-lg);
	}
	.stats__figure::before {
		content: '';
		position: absolute;
		inset-block: -1px 0;
		inset-inline: -1px 0;
		border-block-start: 1px solid var(--stats-hairline);
		border-inline-start: 1px solid var(--stats-hairline);
		pointer-events: none;
	}
	.stats__label {
		grid-area: label;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.stats__value-row {
		grid-area: value;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: flex-end;
		column-gap: var(--so-space-xs);
	}
	.stats__value {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: tabular-nums;
	}
	.stats__unit {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--stats-quiet);
	}
	.stats__context {
		grid-area: context;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--stats-quiet);
	}
	.stats__note {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--stats-quiet);
	}

	/* From tablet the cells stand as columns: the figure over its label and context. */
	@media (min-width: 768px) {
		.stats__grid {
			grid-template-columns: repeat(var(--stats-cols-md), minmax(0, 1fr));
		}
		.stats__figure {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'value' 'label' 'context';
			align-items: start;
			row-gap: var(--so-space-xs);
			padding: var(--so-space-lg);
		}
		.stats__value-row {
			justify-content: flex-start;
		}
	}

	@media (min-width: 1024px) {
		.stats__grid {
			grid-template-columns: repeat(var(--stats-cols), minmax(0, 1fr));
		}
		/* Heading beside the panel: its share of twelve for the heading rail, the panel in the rest. */
		:where(.stats--layout-split) .stats__inner {
			flex-direction: row;
			align-items: flex-start;
			column-gap: var(--so-space-2xl);
		}
		:where(.stats--layout-split) .stats__intro {
			flex: var(--stats-split) 1 0;
		}
		:where(.stats--layout-split) .stats__body {
			flex: calc(12 - var(--stats-split)) 1 0;
		}
		:where(.stats--layout-split) .stats__body:where(:only-child) {
			flex-basis: 100%;
		}
	}
</style>

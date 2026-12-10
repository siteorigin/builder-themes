<script>
	/**
	 * Stats: a few figures set large, each on a hairline with its label beneath and a line of context, and a note on
	 * where the numbers come from. The figures sit four across, three across, or two across beside the heading.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'The studio in numbers',
		heading = 'A small studio with a long record',
		headingLevel = 'h2',
		lead = '',
		items,
		note = 'Typical figures, not promises: your schedule and fee are agreed in writing before work begins.',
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
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['stats__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['stats__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items) || has(note)}
			<div class={['stats__body', so_o?.body]}>
				{#if has(items)}
					<dl class={['stats__grid', so_o?.grid]}>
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
	.stats {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.stats:where(.stats--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.stats:where(.stats--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part. Its split is how many of twelve columns the heading takes beside the figures in the split
	   layout; the column gap between them is the layout's own, so the owner's gap is the rows' when they stack. */
	.stats__inner {
		--stats-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.stats__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.stats__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.stats--tone-inverse) .stats__eyebrow {
		color: var(--so-color-accent);
	}
	.stats__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.stats__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.stats__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		min-width: 0;
	}

	/* Each figure is three rows of the grid (value, label, context), so the labels line up across a row of figures
	   however their values wrap. The bottom margin spaces wrapped rows; the grid gives the last one back. */
	.stats__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
		margin-block-end: calc(-1 * var(--so-space-2xl));
	}
	.stats__figure {
		display: grid;
		grid-row: span 3;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: 0;
		min-width: 0;
		margin-block-end: var(--so-space-2xl);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.stats__label {
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* The value comes first on screen; the label stays first in the source, as the term it describes. */
	.stats__value-row {
		order: -1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.stats__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
	}
	.stats__unit {
		font-size: 0.5em;
		white-space: nowrap;
	}
	.stats__context {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__context {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.stats__note {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__note {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 768px) and (max-width: 1023.98px) {
		.stats__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.stats--layout-three-columns) .stats__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	@media (min-width: 1024px) {
		.stats__lead {
			margin-block-start: var(--so-space-md);
		}
		.stats__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.stats--layout-three-columns) .stats__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Heading beside the figures: its share of twelve for the heading (a third by default), two figures across in the
		   rest. */
		:where(.stats--layout-split) .stats__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-3xl)) * var(--stats-split) / 12)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-3xl);
		}
		:where(.stats--layout-split) .stats__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Beside the figures the heading fills its share; with no heading, the figures take the whole row. */
		:where(.stats--layout-split) .stats__intro {
			max-width: none;
		}
		:where(.stats--layout-split) .stats__body:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>

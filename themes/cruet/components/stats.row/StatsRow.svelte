<script>
	/**
	 * Stats, Cruet's way: a ledger of plain facts. Each figure hangs from a dotted rule, its value in quiet display
	 * numerals with a small unit, the label beneath in semibold and a line of context in muted text (on a phone each
	 * figure is a row, value then words). Nothing counts up or shouts: a figure only appears where the owner supplied
	 * it, and the section drops away gracefully with fewer, or none. The move: the dotted-rule ledger.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'At the bakery',
		heading = 'From first coffee to last loaf',
		headingLevel = 'h2',
		lead = '',
		items,
		note = 'Hours may change on public holidays.',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_editing = false,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	/** A visitor sees the figures that have a value; the editor keeps every row to fill in. */
	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => so_editing || has(item?.value)));
</script>

<!-- With no figure filled in, a visitor sees no band at all; the editor keeps it to fill in. -->
{#if shown.length || so_editing}
<section
	class={['stats', 'so-section', `stats--tone-${variant_tone}`, `stats--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['stats__inner', 'so-container', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['stats__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['stats__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['stats__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['stats__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length || has(note)}
			<div class={['stats__body', so_o?.body]}>
				{#if shown.length}
					<dl class={['stats__grid', so_o?.grid]} style:--stats-count={shown.length}>
						{#each items ?? [] as item (item.id)}
							{#if shown.includes(item)}
								<div class={['stats__figure', String(item.value ?? '').length > 5 && 'stats__figure--long', so_o?.figure, so_oi?.[item.id]?.figure]}>
									<dt data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
									<dd class={['stats__amount', so_o?.amount, so_oi?.[item.id]?.amount]}>
										<span data-so-text={so_text?.('items.value', item.id)} dir="auto" class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
										{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class={['stats__unit', so_o?.unit, so_oi?.[item.id]?.unit]}>{item.unit}</span>{/if}
									</dd>
									{#if has(item.context)}<dd data-so-text={so_text?.('items.context', item.id)} class={['stats__context', so_o?.context, so_oi?.[item.id]?.context]}>{item.context}</dd>{/if}
								</div>
							{/if}
						{/each}
					</dl>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['stats__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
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
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The section head: eyebrow, heading and lead, unruled (the masthead rule is kept for a page's key heads). */
	.stats__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.stats__eyebrow {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.stats__heading {
		margin: 0;
		max-inline-size: 22em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.stats__lead {
		margin: 0;
		margin-block-start: var(--so-space-xs);
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--so-color-muted);
		text-wrap: balance;
	}
	:where(.stats--tone-inverse) .stats__lead {
		color: var(--so-color-on-inverse);
	}

	/*
	 * The Container's split, in the split layout: how many of twelve columns the heading takes beside the figures and
	 * note. Stacked on a phone; side by side from tablet up, each its share of what the gap leaves.
	 */
	.stats__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		--stats-split: 4;
	}
	.stats__body {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	/* The ledger. A phone: one figure a row, the value in a column of its own. */
	.stats__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
	}
	.stats__figure {
		display: grid;
		grid-template-columns: min(8rem, 40%) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: start;
		padding-block: var(--so-space-md);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
	}
	.stats__amount {
		grid-column: 1;
		grid-row: 1 / span 2;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		max-inline-size: 100%;
		gap: var(--so-space-2xs);
		overflow-wrap: anywhere;
		margin: 0;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.stats__value {
		max-inline-size: 100%;
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.stats__unit {
		line-height: var(--so-text-small-line-height);
		font-size: var(--so-text-small-size);
		color: var(--so-color-muted);
	}
	.stats__label {
		grid-column: 2;
		grid-row: 1;
		overflow-wrap: anywhere;
		margin: 0;
		padding-block-start: var(--so-space-2xs);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.stats__context {
		grid-column: 2;
		grid-row: 2;
		overflow-wrap: anywhere;
		margin: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.stats__note {
		margin: 0;
		max-inline-size: 38em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__unit,
	:where(.stats--tone-inverse) .stats__context,
	:where(.stats--tone-inverse) .stats__note {
		color: var(--so-color-on-inverse);
	}
	:where(.stats__grid) + .stats__note {
		padding-block-start: var(--so-space-xs);
	}

	/* Use the width the figures have, including when the heading takes half of the site grid.
	   A long price, a single figure or the last narrow slot should never get a column only a few digits wide. */
	.stats__label:where(:empty) {
		display: none;
	}
	@container (max-width: 17rem) {
		.stats__figure {
			display: flex;
			flex-direction: column;
		}
	}
	@container (max-width: 34rem) {
		.stats__figure--long {
			display: flex;
			flex-direction: column;
		}
	}
	@container (min-width: 34rem) {
		:where(.stats:not(.stats--layout-ledger)) .stats__grid {
			grid-template-columns: repeat(min(2, var(--stats-count)), minmax(0, 1fr));
			gap: var(--so-space-xl);
		}
		:where(.stats:not(.stats--layout-ledger)) .stats__figure {
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			gap: var(--so-space-2xs);
			padding-block: var(--so-space-md) 0;
		}
		:where(.stats:not(.stats--layout-ledger)) .stats__label {
			padding-block-start: 0;
		}
		:where(.stats:not(.stats--layout-ledger)) .stats__amount {
			margin-block-end: var(--so-space-xs);
		}
	}
	/* The definition list reads label first. A stacked figure prints its value above that label. */
	.stats__amount {
		order: -1;
	}
	@container (min-width: 46rem) {
		:where(.stats--layout-three-columns, .stats--layout-default) .stats__grid {
			grid-template-columns: repeat(min(3, var(--stats-count)), minmax(0, 1fr));
		}
		:where(.stats--layout-ledger) .stats__figure {
			grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 1.3fr);
			align-items: baseline;
		}
		:where(.stats--layout-ledger) .stats__amount {
			grid-row: 1;
		}
		:where(.stats--layout-ledger) .stats__context {
			grid-column: 3;
			grid-row: 1;
		}
	}
	@container (min-width: 58rem) {
		/* Five and six make a cleaner second line under three. */
		:where(.stats--layout-default) .stats__grid:where(:not(:has(> :is(:nth-child(5), :nth-child(6)):last-child))) {
			grid-template-columns: repeat(min(4, var(--stats-count)), minmax(0, 1fr));
		}
	}
	/* Heading beside the figures. */
	@media (min-width: 768px) {
		:where(.stats--layout-split) .stats__inner {
			display: flex;
			gap: var(--so-space-2xl);
			align-items: flex-start;
		}
		:where(.stats--layout-split) .stats__inner > :where(.stats__intro) {
			flex: var(--stats-split) 1 0;
			min-width: 0;
		}
		:where(.stats--layout-split) .stats__inner > :where(.stats__body) {
			flex: calc(12 - var(--stats-split)) 1 0;
		}
	}
</style>

<script>
	/**
	 * Stats, Cruet's way: a ledger of plain facts. Each figure hangs from a dotted rule, its value in quiet display
	 * numerals with a small unit, the label beneath in semibold and a line of context in muted text (on a phone each
	 * figure is a row, value then words). Nothing counts up or shouts: a figure only appears where the owner supplied
	 * it, and the section drops away gracefully with fewer, or none. The move: the dotted-rule ledger.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'The kitchen in figures',
		heading = 'A few plain facts',
		headingLevel = 'h2',
		lead = '',
		items,
		note = 'Figures describe the kitchen as it is today. Hours change on public holidays.',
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
	/** A visitor sees the figures that have a value or a label; the editor keeps every row to fill in. */
	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => so_editing || has(item?.value) || has(item?.label)));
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
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="stats__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['stats__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['stats__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length || has(note)}
			<div class={['stats__body', so_o?.body]}>
				{#if shown.length}
					<dl class={['stats__grid', so_o?.grid]}>
						{#each items ?? [] as item (item.id)}
							{#if shown.includes(item)}
								<div class={['stats__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
									<dt data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
									<dd class="stats__amount">
										<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
										{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class="stats__unit">{item.unit}</span>{/if}
									</dd>
									{#if has(item.context)}<dd data-so-text={so_text?.('items.context', item.id)} class="stats__context">{item.context}</dd>{/if}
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
		color: color-mix(in srgb, currentColor 82%, transparent);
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	/* The ledger. A phone: one figure a row, the value in a column of its own. */
	.stats__grid {
		display: grid;
		margin: 0;
	}
	.stats__figure {
		display: grid;
		grid-template-columns: 8rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: start;
		padding-block: var(--so-space-md);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
	}
	.stats__amount {
		grid-column: 1;
		grid-row: 1 / span 2;
		margin: 0;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.stats__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.stats__unit {
		margin-inline-start: var(--so-space-2xs);
		font-size: var(--so-text-small-size);
		color: var(--so-color-muted);
	}
	.stats__label {
		grid-column: 2;
		grid-row: 1;
		margin: 0;
		padding-block-start: var(--so-space-2xs);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.stats__context {
		grid-column: 2;
		grid-row: 2;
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
		color: color-mix(in srgb, currentColor 80%, transparent);
	}
	:where(.stats__grid) + .stats__note {
		padding-block-start: var(--so-space-xs);
	}

	/* From tablet: each figure hangs from its own dotted rule, value over label over context. */
	@media (min-width: 640px) {
		.stats__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
			row-gap: var(--so-space-xl);
		}
		.stats__figure {
			grid-template-columns: none;
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			gap: var(--so-space-2xs);
			padding-block: var(--so-space-md) 0;
		}
		.stats__amount {
			order: 1;
			margin-block-end: var(--so-space-xs);
		}
		.stats__label {
			padding-block-start: 0;
			order: 2;
		}
		.stats__context {
			order: 3;
		}
		:where(.stats--layout-three-columns) .stats__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:where(.stats--layout-default) .stats__grid {
			grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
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
		:where(.stats--layout-split) .stats__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>

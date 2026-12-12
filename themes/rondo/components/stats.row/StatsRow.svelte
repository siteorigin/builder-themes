<script>
	/**
	 * Stats: display-size figures under one heavy rule, set apart by space (hairlines between them only where they stack on a
	 * phone), each with its label a small mono line beneath and a line of context under that, and a note set as a mono footnote. A figure with no value and no label is left out,
	 * and one with only a label or only a value keeps just that. The figures sit four across, three across, or two across beside the
	 * heading.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'The studio in numbers',
		heading = 'A few numbers worth showing',
		headingLevel = 'h2',
		lead = '',
		items,
		note = 'Sample figures: replace each one with a number you can stand behind, and say where it comes from.',
		variant_tone = 'default',
		variant_opening = 'stepped',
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
	/** The longest run of characters the figure cannot break inside: what its size has to fit in the column. */
	const longestRun = (value) => Math.max(4, ...String(value ?? '').split(/\s+/).map((part) => [...part].length));
</script>

<section
	class={['stats', 'so-section', `stats--tone-${variant_tone}`, `stats--opening-${variant_opening}`, `stats--layout-${variant_layout}`, so_o?.root, className]}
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
							<!-- A figure with no value and no label has nothing to show; one with only a value or only a label keeps just that. -->
							{#if has(item.value) || has(item.label)}
								<div class={['stats__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
									{#if has(item.label)}<dt data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>{/if}
									{#if has(item.value)}
										<dd class="stats__value-row">
											<span data-so-text={so_text?.('items.value', item.id)} style:--stats-run={longestRun(item.value)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
											{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class="stats__unit">{item.unit}</span>{/if}
										</dd>
									{/if}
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

<style>
	.stats {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.stats:where(.stats--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.stats:where(.stats--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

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
	}
	/* The marker: a square in the brand colour and a mono label. */
	.stats__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.stats__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.stats--tone-inverse) .stats__eyebrow::before {
		background: var(--so-color-accent);
	}
	.stats__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.stats__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.stats__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	/* Figures under one heavy rule: stacked on a phone with a hairline between each, side by side from tablet up and set
	   apart by space alone, no box around any. Each is three rows of the grid (value, label, context), so the labels line
	   up across a row of figures however their values wrap. */
	.stats__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.stats__figure {
		display: grid;
		grid-row: span 3;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: 0;
		min-width: 0;
		padding-block: var(--so-space-lg) var(--so-space-xl);
	}
	.stats__figure:where(:not(:last-child)) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	/* The label is a small mono line under the figure; it stays first in the source, as the term it describes. */
	.stats__label {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* The value comes first on screen, at the statistic size until its figure is too narrow for it. A word value
	   ("Monthly", "Included") runs to nearly four em, so the size stops at a quarter of the figure's width and a word of
	   up to eight letters keeps its line whole at any width; figures keep nearly the full size in three columns and the
	   split, and step down where four sit across. The row is the container, never the figure: containing the figure
	   would cut it from the grid's shared rows. */
	.stats__value-row {
		order: -1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		container-type: inline-size;
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	/* A figure is sized to keep its longest unbroken run on one line: "1,240,000" steps down where four sit across
	   rather than leaving a digit on a line of its own (a figure glyph is about 0.62em wide). Only a run too long for
	   any size breaks, and never with a hyphen the author did not type. */
	.stats__value {
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-stat-family);
		font-size: min(var(--so-text-stat-size), 25cqi, 100cqi / (var(--stats-run, 4) * 0.62));
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: break-word;
		hyphens: manual;
	}
	.stats__unit {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		/* A short unit keeps to one line; a long one wraps inside the column rather than running off a narrow page. */
		max-inline-size: 100%;
		overflow-wrap: break-word;
	}
	.stats__context {
		margin-block-start: var(--so-space-xs);
		max-width: 20em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-wrap: pretty;
		color: var(--so-color-muted);
	}
	/* On a phone the figures stack in one column, so a context line takes the column like the copy around it. */
	@media (max-width: 767.98px) {
		.stats__context {
			max-width: none;
		}
	}
	:where(.stats--tone-inverse) .stats__context {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* The note is a mono footnote under the figures. */
	.stats__note {
		max-width: 52em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: 1.6;
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__note {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 768px) {
		.stats__grid {
			column-gap: var(--so-grid-gutter);
		}
		.stats__figure:where(:not(:last-child)) {
			border-block-end: 0;
		}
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
		:where(.stats--layout-split) .stats__heading {
			max-width: none;
		}
		:where(.stats--layout-split) .stats__body:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
	/* The opening (BRIEF.md, stepping). From a tablet the eyebrow, heading and standfirst sit on the site's columns and
	   share two lines with every other Rondo section: the start edge, and a step line (column 5 of twelve on a tablet,
	   the half-way column 7 from a desktop). The heading runs across the top and the standfirst drops below it from
	   the step line. Split sets the heading up to the step line and the standfirst beside it, level with the heading's
	   last line; inset starts the whole opening on the step line, the content beneath back at the start edge. */
	@media (min-width: 768px) {
		.stats__intro:where(.stats:not(.stats--layout-split) *) {
			--stats-tracks: max(2, var(--so-grid-columns));
			--stats-step: calc(round(down, var(--stats-tracks) / 3, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--stats-tracks), minmax(0, 1fr));
			align-items: end;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
			max-width: none;
		}
		.stats__eyebrow:where(.stats__intro:where(.stats:not(.stats--layout-split) *) > *),
		.stats__heading:where(.stats__intro:where(.stats:not(.stats--layout-split) *) > *) {
			grid-column: 1 / -1;
			min-width: 0;
		}
		.stats__lead:where(.stats__intro:where(.stats:not(.stats--layout-split) *) > *) {
			grid-column: var(--stats-step) / -1;
			max-width: 36rem;
			margin-block-start: var(--so-space-xs);
		}
		:where(.stats--opening-inset) .stats__intro:where(.stats:not(.stats--layout-split) *) > * {
			grid-column: var(--stats-step) / -1;
		}
	}
	@media (min-width: 1024px) {
		.stats__intro:where(.stats:not(.stats--layout-split) *) {
			--stats-step: calc(round(down, var(--stats-tracks) / 2, 1) + 1);
		}
		.stats__heading:where(.stats__intro:where(.stats:not(.stats--layout-split) *) > *) {
			grid-column: 1 / min(calc(var(--stats-step) + 2), calc(var(--stats-tracks) + 1));
		}
		.stats__heading:where(.stats--opening-inset .stats__intro:where(.stats:not(.stats--layout-split) *) > *) {
			grid-column: var(--stats-step) / -1;
		}
	}
</style>

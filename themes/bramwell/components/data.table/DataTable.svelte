<script>
	/**
	 * Data table: a ruled table on the rail. The heading group sits in the start rail and the table hangs from an ink
	 * rule in the wide column: a hairline under every row, figures set tabular, the first column naming each row and
	 * staying pinned at the start while the other columns scroll past on a narrow screen.
	 *
	 * The runtime Table gives every column heading its scope, scrolls a wide table inside its own focusable region (named
	 * by the caption, else the heading) and prints every column.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		eyebrow = 'Engagements',
		heading = 'How engagements are structured',
		headingLevel = 'h2',
		lead = '',
		caption = 'Engagement options',
		table,
		rowHeaders = true,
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
	class={['data-table', 'so-section', `data-table--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['data-table__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['data-table__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="data-table__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['data-table__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['data-table__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['data-table__body', so_o?.body]}>
			<SoTable
				{table}
				{caption}
				label={has(heading) ? heading.trim() : ''}
				{rowHeaders}
				columnHeadClass={['data-table__column-head', so_o?.columnHead]}
				rowHeadClass={['data-table__row-head', so_o?.rowHead]}
				cellClass={['data-table__cell', so_o?.cell]}
			/>
		</div>
	</div>
</section>

<style>
	/* Each tone option paints its ground, from the core tokens and at no specificity, so a placement's own colours win. */
	:where(.data-table--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.data-table--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.data-table {
		--data-table-quiet: var(--so-color-muted);
		/* Inside a row or grid the section may shrink to its container: only the table's own region scrolls. */
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.data-table:where(.data-table--tone-inverse) {
		--data-table-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	/* The runtime Table paints pinned row headings on the tone's own ground in its own text colour, whichever theme's
	   stylesheet the site loads and whatever colours a placement gives the section. */
	.data-table {
		--so-table-pin-fill: var(--so-color-background);
		--so-table-pin-text: var(--so-color-text);
	}
	.data-table:where(.data-table--tone-muted) {
		--so-table-pin-fill: var(--so-color-surface-alt);
	}
	.data-table:where(.data-table--tone-inverse) {
		--so-table-pin-fill: var(--so-color-inverse);
		--so-table-pin-text: var(--so-color-on-inverse);
	}

	/* The Container part. Its split is how many of twelve columns the heading rail takes beside the table, from desktop
	   up; stacked, the heading sits above it. */
	.data-table__inner {
		--data-table-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		min-width: 0;
		margin-inline: auto;
	}
	.data-table__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.data-table__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	/* The gold mark: a small square before the eyebrow, decoration only. */
	.data-table__eyebrow::before {
		content: '';
		display: inline-block;
		width: 0.55em;
		height: 0.55em;
		margin-inline-end: var(--so-space-xs);
		background: var(--so-color-accent);
	}
	:where(.data-table--tone-inverse) .data-table__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}
	.data-table__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.data-table__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--data-table-quiet);
	}

	/* The table hangs from an ink rule; its cells are looser than the runtime's default and its figures line up. */
	.data-table__body {
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-md);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		font-variant-numeric: tabular-nums;
	}
	/* On a phone the cells sit closer, so more of a short table fits before it has to scroll. */
	@media (max-width: 639.98px) {
		.data-table__body {
			--so-table-cell-padding-inline: var(--so-space-xs);
		}
	}
	/* The runtime sets a heavier rule under the column names, a minimum column width and a row-heading weight of its own,
	   each at the weight of two classes; the table's parts are the way to restyle them, so each rule here is one class
	   heavier than the runtime's. */
	/* design-lint-allow selector-weight: outweighs the runtime Table's hairline, set a shade lighter to match the theme's rules */
	.data-table__body :global(.so-table__cell) {
		border-block-end-color: color-mix(in srgb, currentColor 16%, transparent);
	}
	/* design-lint-allow selector-weight: outweighs the runtime Table's own column-heading rule, which sets a 2px rule */
	.data-table__body :global(.data-table__column-head) {
		border-block-end: 1px solid currentColor;
		color: var(--data-table-quiet);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
	}
	/* design-lint-allow selector-weight: outweighs the runtime Table's own minimum column width (on every cell, headings too), so three columns fit a phone */
	.data-table__body :global(:is(.data-table__cell, .data-table__column-head, .data-table__row-head)) {
		min-width: 6.5em;
	}
	/* design-lint-allow selector-weight: the same minimum, narrower on a phone so a three-column table fits without scrolling */
	@media (max-width: 639.98px) {
		.data-table__body :global(:is(.data-table__cell, .data-table__column-head, .data-table__row-head)) {
			min-width: 5.5em;
		}
	}
	/* design-lint-allow selector-weight: outweighs the runtime Table's own row-heading rule */
	.data-table__body :global(.data-table__row-head) {
		font-weight: var(--so-text-h3-weight);
	}

	@media (min-width: 1024px) {
		.data-table__inner {
			flex-direction: row;
			align-items: flex-start;
			column-gap: var(--so-space-2xl);
		}
		.data-table__intro {
			flex: var(--data-table-split) 1 0;
		}
		.data-table__body {
			flex: calc(12 - var(--data-table-split)) 1 0;
		}
		.data-table__body:where(:only-child) {
			flex-basis: 100%;
		}
	}
</style>

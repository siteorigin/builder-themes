<script>
	/**
	 * Table: a ruled table drawn by the site's runtime Table, with an optional caption and the first column naming each
	 * row. An ink rule under the column headings, a hairline under each row, no fills; Inter throughout, figures in
	 * tabular numerals. Compact tightens the rows. A block: it goes inside a column, a grid cell or a component's slot.
	 *
	 * The table, its column headings, its row headings and its other cells are parts of their own: their classes go to
	 * the runtime Table, which gives each to its elements.
	 */
	import SoTable from '../runtime/Table.svelte';

	let {
		caption = '',
		table,
		rowHeaders = false,
		variant_density = 'default',
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<div class={['table-block', `table-block--density-${variant_density}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<SoTable {table} {caption} {rowHeaders} class="table-block__scroll" tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
</div>

<style>
	:where(.table-block) {
		--table-block-rule: color-mix(in srgb, currentColor 18%, transparent);
		--table-block-edge: currentColor;
		--table-block-quiet: color-mix(in srgb, currentColor 72%, transparent);
	}
	.table-block {
		min-width: 0;
	}

	/* The table: an ink rule under its column headings, a hairline under each row, figures in tabular numerals. */
	:where(.table-block) :global(.table-block__scroll) {
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-body-tracking);
		font-variant-numeric: tabular-nums;
	}
	:where(.table-block--density-compact) :global(.table-block__scroll) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
		font-size: var(--so-text-small-size);
	}
	/*
	 * The runtime Table's own rules weigh two classes (its stylesheet is scoped), so these name the region's class and
	 * the cell's element too. None of them sets padding, the only control the cell parts offer.
	 */
	/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
	:where(.table-block) :global(.so-table__scroll caption.so-table__caption) {
		color: var(--table-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
	:where(.table-block) :global(.so-table__scroll :is(td, th).so-table__cell) {
		border-block-end: 1px solid var(--table-block-rule);
		border-inline-end-color: var(--table-block-rule);
	}
	/* design-lint-allow selector-weight: the runtime Table's scoped rules weigh two classes; its cells are restyled at one step more */
	:where(.table-block) :global(.so-table__scroll th.so-table__column-head) {
		border-block-end: 1px solid var(--table-block-edge);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		vertical-align: bottom;
	}
</style>

<script>
	/**
	 * A readable table: a table property drawn by the site's runtime Table, with an optional caption and the first column
	 * naming each row, and nothing around it for the column, slot or design it is placed in. Comfortable cells and a
	 * quiet header, hairline rules between rows; Compact tightens the cells for a table inside a narrow column.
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
	<SoTable {table} {caption} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
</div>

<style>
	/* Inside a row, a grid cell or a design's flex column the block may shrink to its place: only the table's own region
	   scrolls, never the page. */
	.table-block {
		min-width: 0;
		max-width: 100%;
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-md);
		color: var(--so-color-text);
	}
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	:where(.table-block) :global(.so-table__column-head) {
		color: var(--so-color-muted);
		font-weight: var(--so-text-eyebrow-weight);
		border-block-end: 1px solid color-mix(in srgb, currentColor 40%, transparent);
	}
	:where(.table-block) :global(.so-table__row-head) {
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* A link inside a cell: its hit area reaches 44px without changing how the text sets. */
	:where(.table-block) :global(.so-table__cell a) {
		padding: var(--so-space-sm);
		margin: calc(var(--so-space-sm) * -1);
	}
</style>

<script>
	/**
	 * Table, Bramwell: a ruled ledger. The runtime Table already draws the ink rule under the column headings and a
	 * hairline under every row; this sets the headings in small tracked capitals, every figure tabular, and the cell
	 * padding from the space tokens, with no fills and no zebra. An optional caption names it; the first column may name
	 * each row.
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
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
		min-width: 0;
		max-width: 100%;
		font-variant-numeric: tabular-nums;
	}
	/* Compact: tighter cells for a dense schedule or a price list. */
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	/* Column headings read as the ledger's labels: the runtime's own rule and weight stay, the type is the eyebrow's. */
	:where(.table-block) :global(.so-table__column-head) {
		color: var(--so-color-muted);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
</style>

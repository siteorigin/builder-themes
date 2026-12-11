<script>
	/**
	 * Table block, Octavo: a typeset table with no heading or section of its own.
	 * The one strong move: sans figures in tabular widths, one heavy rule under the header row and a hairline between
	 * rows, scrolling inside itself when it is wider than its column. Its Compact option tightens the cells.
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
	/* Set in the metadata family at a reading size; the runtime Table draws the rules and reads its padding from here. */
	.table-block {
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: calc(var(--so-text-body-size) * 0.85);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
	}
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
		font-size: var(--so-text-small-size);
	}
</style>

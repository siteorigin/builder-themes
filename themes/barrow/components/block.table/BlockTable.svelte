<script>
	/**
	 * Table: a table property drawn by the site's runtime Table, with nothing around it: no heading, band or padding of
	 * its own, so the column, slot or design it is placed in sets those. Each column's name heads its cells, the first
	 * column can name each row, and a table wider than its place scrolls sideways inside its own focusable region,
	 * named by the caption when there is one. Compact tightens the cells for a narrow column or a long list.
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

<div class={['table-block', `table-block--density-${variant_density}`, !table?.rows?.length && 'table-block--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<SoTable {table} {caption} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
</div>

<style>
	/* Inside a row, a grid cell or a design's flex column the block may shrink to its place: only the table's own region
	   scrolls, never the page. */
	.table-block {
		min-width: 0;
		max-width: 100%;
	}
	:global(:where(html:not([data-so-editing]))) .table-block:where(.table-block--empty) {
		display: none;
	}
	/* Compact: tighter cells, the type and the rules between rows as they were. */
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	/* On a phone the cells draw closer and the words smaller, so a sheet of a few columns is read without scrolling. */
	@media screen and (max-width: 767.98px) {
		.table-block {
			--so-table-cell-padding-block: var(--so-space-xs);
			--so-table-cell-padding-inline: var(--so-space-2xs);
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
		.table-block :global(:is(th, td):where(table:not(:has(th:nth-child(5))) *)) {
			width: auto;
			min-width: 0;
			overflow-wrap: break-word;
		}
	}
</style>

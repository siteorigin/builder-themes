<script>
	/**
	 * Table: a table property drawn by the site's runtime Table, with nothing around it: no heading, band or padding of
	 * its own, so the column, slot or design it is placed in sets those. Each column's name heads its cells, the first
	 * column can name each row, and a table wider than its place scrolls sideways inside its own focusable region,
	 * named by the caption when there is one. Compact tightens the cells for a narrow column or a long list.
	 *
	 * The table, its column headings, its row headings and its other cells are parts of their own: their classes go to
	 * the runtime Table, which gives each to its elements. Rondo sets the column headings in the marker face over the
	 * runtime's heavy ink rule, and the first column's row headings in display type, with hairlines between rows.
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
	}
	:where(.table-block) :global(th[scope='col']) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.table-block) :global(th[scope='row']) {
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* Compact: tighter cells, the type and the rules between rows as they were. */
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
</style>

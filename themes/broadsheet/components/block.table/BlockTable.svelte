<script>
	/**
	 * Table, plain: a table property drawn by the site's runtime Table, with an optional caption and the first column
	 * naming each row, and nothing around it for the column, slot or design it is placed in. It keeps the contract and
	 * carries no design: redesign it in the theme's own language.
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

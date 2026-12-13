<script>
	/**
	 * Table: a table property drawn by the site's runtime Table, with nothing around it: no heading, band or padding of
	 * its own, so the column, slot or design it is placed in sets those. Each column's name heads its cells, the first
	 * column can name each row, and a table wider than its place scrolls sideways inside its own focusable region,
	 * named by the caption when there is one. Compact tightens the cells for a narrow column or a long list.
	 *
	 * The table, its column headings, its row headings and its other cells are parts of their own: their classes go to
	 * the runtime Table, which gives each to its elements. Rondo sets the column headings in the label face over the
	 * runtime's heavy ink rule, and the first column's row headings in display type, with hairlines between rows.
	 */
	import SoTable from '../runtime/Table.svelte';

	let {
		caption = '',
		table,
		rowHeaders = false,
		striped = false,
		so_editing,
		variant_narrow = 'default',
		variant_density = 'default',
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = (v) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
	/**
	 * Each column's name, for the cells to carry once the rows are stacked and the header row is out of sight:
	 * the runtime Table draws the cells, so the names reach them as custom properties its styles write out before each.
	 */
	const labels = $derived(
		variant_narrow === 'stack' ? (Array.isArray(table?.columns) ? table.columns : []).map((c, i) => `--table-label-${i + 1}: ${JSON.stringify(text(c?.label))}`).join('; ') : undefined
	);
	const populated = $derived(so_editing === true || (table?.rows?.length > 0 && table?.columns?.length > 0));
</script>

<div
	hidden={!populated}
	style={labels}
	class={[
		'table-block',
		`table-block--density-${variant_density}`,
		'table-block--narrow-' + variant_narrow,
		striped && 'table-block--striped',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if populated}
		<SoTable {table} {caption} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead}
			rowHeadClass={so_o?.rowHead} groupHeadClass={so_o?.groupHead} cellClass={so_o?.cell} />
	{/if}
</div>

<style>
	/* Inside a row, a grid cell or a design's flex column the block may shrink to its place: only the table's own region
	   scrolls, never the page. */
	.table-block {
		font-variant-numeric: tabular-nums;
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

	/* Group headings use the label face on one square patch of accent. The runtime
	   keeps the text in view over the columns as they scroll under it. */
	.table-block :global(th:where([scope='rowgroup']) > span) {
		padding: var(--so-space-xs) var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	.table-block:where(.table-block--striped) :global(tbody tr:where(:nth-child(even of :has(td)))) {
		background: color-mix(in srgb, currentColor 6%, transparent);
	}

	/* One row under another, in a narrow column: the header row leaves the page but not the reading order, and each cell after the
	   first says its column's name above it. */
	@media screen {
		.table-block:where(.table-block--narrow-stack) {
			container-name: rondo-table;
			container-type: inline-size;
		}
	}
	@container rondo-table (max-width: 36rem) {
		.table-block:where(.table-block--narrow-stack) :global(:is(table, tbody, tr, caption, td, tbody th)) {
			display: block;
			width: auto;
			min-width: 0;
			max-width: none;
			text-align: start;
			/* A stacked cell has the whole line: its words go down whole, and only one longer than the line breaks. */
			hyphens: manual;
			overflow-wrap: anywhere;
		}
		.table-block:where(.table-block--narrow-stack) :global(thead) {
			display: block;
			position: absolute;
			inset-inline-start: 0;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			/* Its sticky headings would otherwise still count towards the page's width. */
			contain: strict;
		}
		.table-block:where(.table-block--narrow-stack) :global(tbody tr) {
			padding-block: var(--so-table-cell-padding-block, var(--so-space-md));
			border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		}

		.table-block:where(.table-block--narrow-stack) :global(tbody :where(.so-table__cell)) {
			position: static;
			padding: 0;
			border: 0;
			background: none;
			box-shadow: none;
		}

		.table-block:where(.table-block--narrow-stack) :global(tbody :where(.so-table__cell:not(:first-child))) {
			margin-block-start: var(--so-space-sm);
		}
		/* The shadow a pinned column casts over what scrolls under it: nothing scrolls here. */

		.table-block:where(.table-block--narrow-stack) :global(tbody :where(.so-table__cell:first-child)::after) {
			content: none;
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell:not(:first-child))::before) {
			content: var(--table-label, '');
			content: var(--table-label, '') / '';
			display: block;
			font-family: var(--so-text-eyebrow-family);
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
			font-weight: var(--so-text-eyebrow-weight);
			letter-spacing: var(--so-text-eyebrow-tracking);
			unicode-bidi: isolate;
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(2)) {
			--table-label: var(--table-label-2, '');
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(3)) {
			--table-label: var(--table-label-3, '');
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(4)) {
			--table-label: var(--table-label-4, '');
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(5)) {
			--table-label: var(--table-label-5, '');
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(6)) {
			--table-label: var(--table-label-6, '');
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(7)) {
			--table-label: var(--table-label-7, '');
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(8)) {
			--table-label: var(--table-label-8, '');
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(9)) {
			--table-label: var(--table-label-9, '');
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(10)) {
			--table-label: var(--table-label-10, '');
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(11)) {
			--table-label: var(--table-label-11, '');
		}
		:where(.table-block--narrow-stack) :global(:where(tbody .so-table__cell):nth-child(12)) {
			--table-label: var(--table-label-12, '');
		}
	}
</style>

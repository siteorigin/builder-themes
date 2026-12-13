<script>
	/**
	 * A readable table: a table property drawn by the site's runtime Table, with an optional caption and the first column
	 * naming each row, and nothing around it for the column, slot or design it is placed in. Comfortable cells and a
	 * quiet header, hairline rules between rows; Compact tightens the cells for a table inside a narrow column.
	 *
	 * The surrounding section supplies the text colour and the fill behind pinned row names.
	 */
	import { has } from '../runtime/util.js';
	import SoTable from '../runtime/Table.svelte';

	let {
		caption = '',
		table,
		rowHeaders = true,
		variant_density = 'default',
		variant_rows = 'default',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// Leave an empty grid in Edit only, even when its groups have names.
	const populated = $derived(table?.rows?.some((row) => !row.groupColumnId && table.columns?.some((column) =>
		row.cells?.[column.id]?.some((span) => has(span.text))
	)));

	// Tab can leave a partly visible link clipped at the edge of the scroll region.
	// Let the table's scroll padding reserve space for the pinned column.
	function revealLink(event) {
		const link = event.target;
		if (!link.matches('a:focus-visible')) return;
		requestAnimationFrame(() => {
			if (link.matches(':focus')) link.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'instant' });
		});
	}
</script>

{#if populated || so_editing}
<div class={['table-block', `table-block--density-${variant_density}`, `table-block--rows-${variant_rows}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<SoTable {table} {caption} onfocusin={revealLink} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} />
</div>
{/if}

<style>
	/* The runtime owns column widths, sticky headings, touch targets and print. A
	   standalone link fills its cell. Links in sentences stay within their lines. */
	.table-block {
		min-width: 0;
		max-width: 100%;
		--so-table-cell-padding-block: var(--so-space-md);
		--so-table-cell-padding-inline: var(--so-space-md);
	}
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	.table-block :global(th:where(.so-table__column-head)) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 40%, transparent);
	}
	.table-block :global(:where(.so-table__cell)) {
		font-variant-numeric: tabular-nums;
	}
	/* The caption belongs to the region. Let it wrap at the edge of the column
	   and keep it there as day or fee columns pass beneath. */
	.table-block :global(:where(.so-table__scroll:has(.so-table__caption))) {
		container-type: inline-size;
	}
	:where(.table-block) :global(.so-table__caption) {
		position: sticky;
		inset-inline-start: 0;
		width: 100cqi;
		max-width: 100cqi;
		overflow-wrap: anywhere;
	}
	.table-block :global(a:where(.so-table__cell-link)) {
		display: inline-block;
		align-content: center;
		min-inline-size: 44px;
		min-block-size: 44px;
		max-width: 100%;
	}
	.table-block :global(:where(.so-table__scroll:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, currentColor);
		outline-offset: -2px;
		border-radius: var(--so-radius-sm);
	}
	.table-block :global(a:where(.so-table__cell-link:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	:where(.table-block--rows-banded) :global(:where(tbody tr:nth-child(even):not(.so-table__group-row))) :global(.so-table__cell) {
		box-shadow: inset 0 0 0 100vmax color-mix(in srgb, currentColor 4%, transparent);
	}
	@media print {
		:where(.table-block) :global(.so-table__caption) {
			position: static;
			width: auto;
			max-width: none;
		}
	}
</style>

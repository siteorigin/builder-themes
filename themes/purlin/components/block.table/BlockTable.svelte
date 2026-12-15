<script>
	/** A job sheet with scoped headings, a pinned first column when it names the rows, and a scrollable region for wide tables. */
	import SoTable from '../runtime/Table.svelte';

	let {
		caption = '',
		table,
		so_editing,
		fitSmall = true,
		printGroups = true,
		rowHeaders = false,
		variant_density = 'default',
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const columns = $derived(table?.columns?.length ?? 0);

	// A phone can scroll a long row. Paper needs shorter tables and a copy of the row names on each.
	const paper = $derived.by(() => {
		if (!printGroups || columns <= 6 || !table?.rows?.length) return [];
		const pinned = rowHeaders ? table.columns.slice(0, 1) : [];
		const values = table.columns.slice(pinned.length);
		const width = 6 - pinned.length;
		const count = Math.ceil(values.length / width);
		return Array.from({ length: count }, (_, i) => {
			const from = Math.round(i * values.length / count);
			const to = Math.round((i + 1) * values.length / count);
			const fields = [...pinned, ...values.slice(from, to)];
			const rows = table.rows.map((row) => {
				// A group heading may come from a column on another sheet. Carry its words across.
				const key = row.groupColumnId;
				if (!key || !row.cells?.[key] || fields.some((field) => field.id === key)) return row;
				return { ...row, groupColumnId: fields[0].id, cells: { ...row.cells, [fields[0].id]: row.cells[key] } };
			});
			return { columns: fields, rows };
		});
	});
</script>

{#if (columns && table?.rows?.length) || so_editing}
<div class={['table-block', fitSmall && columns <= 3 && 'table-block--fits', `table-block--density-${variant_density}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<SoTable class={paper.length ? 'table-block__screen' : ''} {table} {caption} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} groupHeadClass={so_o?.columnHead} cellClass={so_o?.cell} />
	{#if paper.length}
		<div class="table-block__paper">
			{#each paper as sheet, index (index)}
				<SoTable table={sheet} caption={caption ? `${caption} (${index + 1}/${paper.length})` : `${index + 1}/${paper.length}`} {rowHeaders} tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} groupHeadClass={so_o?.columnHead} cellClass={so_o?.cell} />
			{/each}
		</div>
	{/if}
</div>
{/if}

<style>
	/*
	 * Purlin's table: the runtime's ruled table (a heavy rule under the column heads, a hairline between rows, figures
	 * on tabular digits), with the headings and caption set in Archivo. Only the table's own region scrolls.
	 * Compact tightens the cells.
	 */
	.table-block { min-width: 0; max-width: 100%; container: table-block / inline-size; overflow-wrap: anywhere; }
	:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	:where(.table-block) :global(.so-table__caption) { font-family: var(--so-text-h3-family); font-size: var(--so-text-lead-size); letter-spacing: var(--so-text-h3-tracking); }
	:where(.table-block) :global(.so-table__column-head),
	:where(.table-block) :global(.so-table__row-head) { font-family: var(--so-text-h3-family); letter-spacing: var(--so-text-h3-tracking); }
	@media screen {
		/* Keep the caption in view while the job columns scroll under the row headings. */
		:where(.table-block) :global(.so-table__caption) { position: sticky; inset-inline-start: 0; max-inline-size: 100cqi; overflow-wrap: anywhere; }
		:where(.table-block) :global(.so-table__scroll--pinned) { scroll-padding-inline-start: min(8em, 40%); }
		:where(.table-block) :global(.so-table__cell a) {
			display: inline-block;
			max-inline-size: 100%;
			min-inline-size: min(44px, 100%);
			min-block-size: 44px;
			align-content: center;
			overflow-wrap: anywhere;
		}
		@container table-block (max-width: 38rem) {
			:where(.table-block--fits) :global(.so-table__cell) { min-width: 0 !important; overflow-wrap: anywhere; }
			:where(.table-block--fits) :global(.so-table__table) { width: 100%; table-layout: fixed; }
		}
	}
	:where(.table-block) :global(.so-table__group-head) { font-family: var(--so-text-h3-family); font-weight: var(--so-text-h3-weight); }
	.table-block__paper { display: none; }
	@media print {
		:where(.table-block) :global(.table-block__screen) { display: none; }
		.table-block__paper { display: block; }
		:where(.table-block__paper) :global(.so-table__scroll) { break-inside: avoid; margin-block-end: var(--so-space-lg); }
		:where(.table-block) :global(.so-table__table:where(:has(th:nth-child(10)))) { table-layout: fixed; }
		:where(.table-block) :global(:where(.so-table__table:has(th:nth-child(5))) .so-table__cell) { font-size: var(--so-text-small-size); padding-inline: var(--so-space-2xs); }
		:where(.table-block) :global(:where(.so-table__table:has(th:nth-child(10))) .so-table__cell) { font-size: 0.8em; padding-inline: 0.125em; }
		:where(.table-block) :global(.so-table__cell) { white-space: normal; overflow-wrap: anywhere; }
	}
</style>
